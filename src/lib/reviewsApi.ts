import { supabase } from "@/integrations/supabase/client";

export interface ReviewCategory {
  category: string;
  rating: number;
}

export interface Review {
  id: number;
  hostaway_id?: number;
  property_id?: number;
  type: string;
  status: string;
  rating: number | null;
  public_review: string;
  private_review?: string;
  review_categories?: ReviewCategory[];
  submitted_at: string;
  guest_name: string;
  listing_name: string;
  channel: string;
  is_approved_for_website: boolean;
}

export interface Property {
  id: number;
  name: string;
  location: string;
  image_url?: string;
  google_place_id?: string | null;
}

export interface ReviewFilters {
  propertyId?: number;
  channel?: string;
  rating?: number;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  isApproved?: boolean;
  searchQuery?: string;
  page?: number;
  limit?: number;
}

export interface HostawayReviewsResponse {
  status: 'success' | 'error';
  result: Review[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}

// Sync reviews from Hostaway API
export async function syncHostawayReviews(): Promise<{ success: boolean; message: string }> {
  const { data, error } = await supabase.functions.invoke('hostaway-reviews', {
    body: { action: 'sync' },
  });

  if (error) {
    console.error('Error syncing reviews:', error);
    throw error;
  }

  return data;
}

// Fetch reviews with filters
export async function fetchReviews(filters?: ReviewFilters): Promise<HostawayReviewsResponse> {
  const { data, error } = await supabase.functions.invoke('hostaway-reviews', {
    body: { 
      action: 'get',
      filters: {
        ...filters,
        page: filters?.page || 1,
        limit: filters?.limit || 20,
      }
    },
  });

  if (error) {
    console.error('Error fetching reviews:', error);
    throw error;
  }

  return data;
}

// Update review approval status
export async function updateReviewApproval(reviewId: number, isApproved: boolean): Promise<{ success: boolean }> {
  const { data, error } = await supabase.functions.invoke('hostaway-reviews', {
    body: { 
      action: 'updateApproval',
      reviewId,
      isApproved,
    },
  });

  if (error) {
    console.error('Error updating approval:', error);
    throw error;
  }

  return data;
}

// Fetch approved reviews for public display
export async function fetchApprovedReviews(propertyId?: number): Promise<Review[]> {
  const { data, error } = await supabase.functions.invoke('hostaway-reviews', {
    body: { 
      action: 'getApproved',
      filters: propertyId ? { propertyId } : undefined,
    },
  });

  if (error) {
    console.error('Error fetching approved reviews:', error);
    throw error;
  }

  return data.result || [];
}

// Fetch properties from database or use mock data
export async function fetchProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .order('name');

  if (error) {
    console.error('Error fetching properties:', error);
    // Return mock properties as fallback
    return [
      { id: 1, name: "29 Shoreditch Heights", location: "London, UK", image_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800" },
      { id: 2, name: "15 Marais Studio", location: "Paris, France", image_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800" },
      { id: 3, name: "8 Alfama Terrace", location: "Lisbon, Portugal", image_url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800" },
      { id: 4, name: "42 Bab El Oued", location: "Algiers, Algeria", image_url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800" },
    ];
  }

  // If no properties in DB, return mock data
  if (!data || data.length === 0) {
    return [
      { id: 1, name: "29 Shoreditch Heights", location: "London, UK", image_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800" },
      { id: 2, name: "15 Marais Studio", location: "Paris, France", image_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800" },
      { id: 3, name: "8 Alfama Terrace", location: "Lisbon, Portugal", image_url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800" },
      { id: 4, name: "42 Bab El Oued", location: "Algiers, Algeria", image_url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800" },
    ];
  }

  return data;
}

// Update property with Google Place ID
export async function updatePropertyPlaceId(propertyId: number, placeId: string): Promise<void> {
  const { error } = await supabase
    .from('properties')
    .update({ google_place_id: placeId })
    .eq('id', propertyId);

  if (error) {
    console.error('Error updating property place ID:', error);
    throw error;
  }
}

// Google Reviews exploration note
export const googleReviewsNote = `
## Google Reviews Integration Findings

### Places API (New)
- The Google Places API can fetch reviews for businesses with a Google Business Profile
- Requires: Google Cloud Project with Places API enabled
- Cost: $17 per 1,000 requests for Place Details
- Limitations:
  - Only returns up to 5 most recent reviews
  - Reviews are user-generated and cannot be modified
  - Requires the place_id for each property

### Implementation Feasibility
- **Feasible**: Yes, basic integration is possible
- **Requirements**:
  1. Google Cloud API key with Places API enabled
  2. Place IDs for each Flex Living property
  3. Edge function to proxy requests (hide API key)

### Recommended Approach
1. Store Google Place IDs for each property in the database
2. Create an edge function that fetches reviews from Google
3. Cache results to reduce API costs (reviews don't change frequently)
4. Display Google reviews in a separate section from Hostaway reviews

### Not Implemented Because
- Requires Google Cloud API setup and billing
- Need actual Place IDs for Flex Living properties
- Would need production API key (not sandbox)
`;
