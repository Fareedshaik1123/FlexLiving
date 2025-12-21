import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const HOSTAWAY_API_KEY = Deno.env.get('HOSTAWAY_API_KEY');
const HOSTAWAY_ACCOUNT_ID = Deno.env.get('HOSTAWAY_ACCOUNT_ID');
const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

interface HostawayReview {
  id: number;
  type: string;
  status: string;
  rating: number | null;
  publicReview: string;
  privateReview?: string;
  reviewCategory: Array<{ category: string; rating: number }>;
  submittedAt: string;
  guestName: string;
  listingName: string;
  listingId?: number;
  channelId?: number;
}

// Map Hostaway channel IDs to channel names
const channelMap: Record<number, string> = {
  2000: 'airbnb',
  2001: 'booking',
  2002: 'vrbo',
  2003: 'direct',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, reviewId, isApproved, filters } = await req.json();
    
    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    console.log(`Hostaway API action: ${action}`);

    if (action === 'sync') {
      // Fetch reviews from Hostaway API
      console.log('Fetching reviews from Hostaway API...');
      
      const hostawayResponse = await fetch(
        `https://api.hostaway.com/v1/reviews?accountId=${HOSTAWAY_ACCOUNT_ID}`,
        {
          headers: {
            'Authorization': `Bearer ${HOSTAWAY_API_KEY}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!hostawayResponse.ok) {
        const errorText = await hostawayResponse.text();
        console.error('Hostaway API error:', errorText);
        
        // If the API returns no data (sandbox), use mock data
        console.log('Using mock data as fallback...');
        return await syncMockData(supabase);
      }

      const hostawayData = await hostawayResponse.json();
      console.log(`Received ${hostawayData.result?.length || 0} reviews from Hostaway`);

      if (!hostawayData.result || hostawayData.result.length === 0) {
        // No reviews from API, use mock data
        console.log('No reviews from Hostaway API, using mock data...');
        return await syncMockData(supabase);
      }

      // Process and upsert reviews
      for (const review of hostawayData.result as HostawayReview[]) {
        // Skip host-to-guest reviews (we only want guest reviews)
        if (review.type === 'host-to-guest') continue;

        const channel = review.channelId ? (channelMap[review.channelId] || 'direct') : 'direct';
      
      // Find or create a property so we can set property_id on the review
let propertyId: number | null = null;

if (review.listingId) {
  const { data: existingProp } = await supabase
    .from('properties')
    .select('id')
    .eq('hostaway_id', review.listingId)
    .maybeSingle();

  if (existingProp?.id) {
    propertyId = existingProp.id;
  } else {
    const { data: createdProp } = await supabase
      .from('properties')
      .insert({
        hostaway_id: review.listingId,
        name: review.listingName,
        location: 'Unknown', // required column
      })
      .select('id')
      .single();

    propertyId = createdProp?.id ?? null;
  }
} else {
  // fallback if listingId is missing
  const { data: existingProp } = await supabase
    .from('properties')
    .select('id')
    .eq('name', review.listingName)
    .maybeSingle();

  if (existingProp?.id) {
    propertyId = existingProp.id;
  } else {
    const { data: createdProp } = await supabase
      .from('properties')
      .insert({
        name: review.listingName,
        location: 'Unknown',
      })
      .select('id')
      .single();

    propertyId = createdProp?.id ?? null;
  }
}



        // Upsert the review
        const { data: upsertedReview, error: reviewError } = await supabase
          .from('reviews')
          .upsert({
            hostaway_id: review.id,
            type: review.type,
            status: review.status,
            rating: review.rating,
            property_id: propertyId,
            public_review: review.publicReview,
            private_review: review.privateReview,
            guest_name: review.guestName,
            listing_name: review.listingName,
            channel,
            submitted_at: review.submittedAt,
          }, { onConflict: 'hostaway_id' })
          .select()
          .single();

        if (reviewError) {
          console.error('Error upserting review:', reviewError);
          continue;
        }

        // Upsert review categories
        if (review.reviewCategory && upsertedReview) {
          for (const cat of review.reviewCategory) {
            await supabase
              .from('review_categories')
              .upsert({
                review_id: upsertedReview.id,
                category: cat.category,
                rating: cat.rating,
              }, { onConflict: 'review_id,category' });
          }
        }
      }

      return new Response(
        JSON.stringify({ success: true, message: 'Reviews synced successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'get') {
      // Build query based on filters
      let query = supabase
        .from('reviews')
        .select(`
          *,
          review_categories(*)
        `,
        { count: 'exact' }
        )
        .order('submitted_at', { ascending: false });

      const propertyIdFilter: number | undefined = filters?.propertyId;
let propertyNameForFallback: string | null = null;

if (propertyIdFilter) {
  const { data: prop } = await supabase
    .from('properties')
    .select('name')
    .eq('id', propertyIdFilter)
    .maybeSingle();

  propertyNameForFallback = prop?.name ?? null;
  query = query.eq('property_id', propertyIdFilter);
}
      if (filters?.channel) {
        query = query.eq('channel', filters.channel);
      }
      if (filters?.rating) {
        query = query.eq('rating', filters.rating);
      }
      if (filters?.isApproved !== undefined) {
        query = query.eq('is_approved_for_website', filters.isApproved);
      }
      if (filters?.dateFrom) {
        query = query.gte('submitted_at', filters.dateFrom);
      }
      if (filters?.dateTo) {
        query = query.lte('submitted_at', filters.dateTo);
      }
      if (filters?.searchQuery) {
        query = query.or(`public_review.ilike.%${filters.searchQuery}%,guest_name.ilike.%${filters.searchQuery}%,listing_name.ilike.%${filters.searchQuery}%`);
      }

      // Pagination
      const page = filters?.page || 1;
      const limit = filters?.limit || 20;
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      query = query.range(from, to);

      let { data: reviews, error, count } = await query;

      if (error) {
        console.error('Error fetching reviews:', error);
        throw error;
      }

      // Filter by category if specified (client-side filter since categories are in a related table)
      if (filters?.category && reviews) {
        reviews = reviews.filter((review: any) => 
          review.review_categories?.some((cat: any) => cat.category === filters.category)
        );
      }

      // Fallback: if a propertyId filter was requested but there are no matches,
// try matching by listing_name (useful for mock/sandbox data where
// property_id may not have been populated yet).
if (propertyIdFilter && (!reviews || reviews.length === 0) && propertyNameForFallback) {
  let fallbackQuery = supabase
    .from('reviews')
    .select(`*, review_categories(*)`, { count: 'exact' })
    .order('submitted_at', { ascending: false })
    .eq('listing_name', propertyNameForFallback);

  if (filters?.channel) fallbackQuery = fallbackQuery.eq('channel', filters.channel);
  if (filters?.rating) fallbackQuery = fallbackQuery.eq('rating', filters.rating);
  if (filters?.isApproved !== undefined) fallbackQuery = fallbackQuery.eq('is_approved_for_website', filters.isApproved);
  if (filters?.dateFrom) fallbackQuery = fallbackQuery.gte('submitted_at', filters.dateFrom);
  if (filters?.dateTo) fallbackQuery = fallbackQuery.lte('submitted_at', filters.dateTo);
  if (filters?.searchQuery) {
    fallbackQuery = fallbackQuery.or(
      `public_review.ilike.%${filters.searchQuery}%,guest_name.ilike.%${filters.searchQuery}%,listing_name.ilike.%${filters.searchQuery}%`
    );
  }

  // Pagination
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  fallbackQuery = fallbackQuery.range(from, to);

  const { data: fbReviews, error: fbError, count: fbCount } = await fallbackQuery;

  if (!fbError) {
    reviews = fbReviews;
    count = fbCount;

    // Apply category filter again for fallback results
    if (filters?.category && reviews) {
      reviews = reviews.filter((review: any) =>
        review.review_categories?.some((cat: any) => cat.category === filters.category)
      );
    }
  }
}


      return new Response(
        JSON.stringify({ 
          status: 'success',
          result: reviews,
          meta: { total: count ?? 0, page, limit }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'updateApproval') {
      const { error } = await supabase
        .from('reviews')
        .update({ is_approved_for_website: isApproved })
        .eq('id', reviewId);

      if (error) {
        console.error('Error updating approval:', error);
        throw error;
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'getApproved') {
      let query = supabase
        .from('reviews')
        .select(`*, review_categories(*)`)
        .eq('is_approved_for_website', true)
        .order('submitted_at', { ascending: false });

      const propertyIdFilter: number | undefined = filters?.propertyId;
let propertyNameForFallback: string | null = null;

if (propertyIdFilter) {
  const { data: prop } = await supabase
    .from('properties')
    .select('name')
    .eq('id', propertyIdFilter)
    .maybeSingle();

  propertyNameForFallback = prop?.name ?? null;
  query = query.eq('property_id', propertyIdFilter);
}

      const { data: reviews, error } = await query;

      if (error) {
        console.error('Error fetching approved reviews:', error);
        throw error;
      }

      if (propertyIdFilter && (!reviews || reviews.length === 0) && propertyNameForFallback) {
  const { data: fbReviews, error: fbError } = await supabase
    .from('reviews')
    .select(`*, review_categories(*)`)
    .eq('is_approved_for_website', true)
    .eq('listing_name', propertyNameForFallback)
    .order('submitted_at', { ascending: false });

  if (!fbError) {
    return new Response(
      JSON.stringify({ status: 'success', result: fbReviews }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}

      return new Response(
        JSON.stringify({ status: 'success', result: reviews }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Unknown action' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in hostaway-reviews function:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Helper function to sync mock data when Hostaway API returns no data
async function syncMockData(supabase: any) {
  console.log('Syncing mock review data...');
  
  const mockReviews = generateMockReviews();

  const listingLocationMap: Record<string, string> = {
  "29 Shoreditch Heights": "London, UK",
  "15 Marais Studio": "Paris, France",
  "8 Alfama Terrace": "Lisbon, Portugal",
  "42 Bab El Oued": "Algiers, Algeria",
};

  
  for (const review of mockReviews) {
        // Find or create a property so mock reviews can be filtered by property_id
    let propertyId: number | null = null;

    const { data: existingProp, error: propLookupError } = await supabase
      .from('properties')
      .select('id')
      .eq('name', review.listingName)
      .maybeSingle();

    if (!propLookupError && existingProp?.id) {
      propertyId = existingProp.id;
    } else {
      const { data: createdProp, error: createPropError } = await supabase
        .from('properties')
        .insert({
          name: review.listingName,
          location: listingLocationMap[review.listingName] || 'Unknown',
        })
        .select('id')
        .single();

      if (createPropError) {
        console.error('Error creating property for mock review:', createPropError);
      } else {
        propertyId = createdProp?.id ?? null;
      }
    }

    const { data: upsertedReview, error: reviewError } = await supabase
      .from('reviews')
      .upsert({
        hostaway_id: review.id,
        type: review.type,
        status: review.status,
        rating: review.rating,
        property_id: propertyId,
        public_review: review.publicReview,
        guest_name: review.guestName,
        listing_name: review.listingName,
        channel: review.channel,
        submitted_at: review.submittedAt,
        is_approved_for_website: review.isApprovedForWebsite,
      }, { onConflict: 'hostaway_id' })
      .select()
      .single();

    if (reviewError) {
      console.error('Error upserting mock review:', reviewError);
      continue;
    }

    // Insert review categories
    if (review.reviewCategory && upsertedReview) {
      for (const cat of review.reviewCategory) {
        await supabase
          .from('review_categories')
          .upsert({
            review_id: upsertedReview.id,
            category: cat.category,
            rating: cat.rating,
          }, { onConflict: 'review_id,category' });
      }
    }
  }

  return new Response(
    JSON.stringify({ success: true, message: 'Mock reviews synced successfully', count: mockReviews.length }),
    { headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' } }
  );
}

// Generate mock reviews for when Hostaway API is empty
function generateMockReviews() {
  const guestNames = [
    "Shane Finkelstein", "Emma Thompson", "Michael Chen", "Sophie Laurent",
    "James Wilson", "Maria Garcia", "David Kim", "Anna Müller",
    "Robert Brown", "Lisa Anderson", "Thomas Wright", "Sarah Martinez"
  ];

  const positiveReviews = [
    "Absolutely stunning apartment! The location was perfect and the amenities were top-notch. Would definitely stay again.",
    "What a wonderful experience! The apartment was exactly as pictured and the host was incredibly responsive.",
    "Perfect stay for our city break. Clean, modern, and in a great location. Highly recommend!",
    "Exceeded all expectations. The apartment was beautifully decorated and had everything we needed.",
    "Fantastic property! Great views, comfortable beds, and a fully equipped kitchen. Five stars!",
  ];

  const listings = [
    { name: "29 Shoreditch Heights", location: "London, UK" },
    { name: "15 Marais Studio", location: "Paris, France" },
    { name: "8 Alfama Terrace", location: "Lisbon, Portugal" },
    { name: "42 Bab El Oued", location: "Algiers, Algeria" },
  ];

  const channels = ['airbnb', 'booking', 'vrbo', 'direct'];
  const reviews = [];

  for (let i = 1; i <= 50; i++) {
    const listing = listings[Math.floor(Math.random() * listings.length)];
    const rating = Math.floor(Math.random() * 2) + 4; // 4-5 stars
    
    reviews.push({
      id: 7000 + i,
      type: 'guest-to-host',
      status: 'published',
      rating,
      publicReview: positiveReviews[Math.floor(Math.random() * positiveReviews.length)],
      guestName: guestNames[Math.floor(Math.random() * guestNames.length)],
      listingName: listing.name,
      channel: channels[Math.floor(Math.random() * channels.length)],
      submittedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      isApprovedForWebsite: Math.random() > 0.6,
      reviewCategory: [
        { category: 'cleanliness', rating: Math.floor(Math.random() * 3) + 8 },
        { category: 'communication', rating: Math.floor(Math.random() * 3) + 8 },
        { category: 'location', rating: Math.floor(Math.random() * 3) + 8 },
        { category: 'accuracy', rating: Math.floor(Math.random() * 3) + 8 },
        { category: 'value', rating: Math.floor(Math.random() * 3) + 7 },
      ],
    });
  }

  return reviews;
}
