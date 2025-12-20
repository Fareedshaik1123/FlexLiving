export interface ReviewCategory {
  category: string;
  rating: number;
}

export interface Review {
  id: number;
  type: 'guest-to-host' | 'host-to-guest';
  status: 'published' | 'pending' | 'draft';
  rating: number | null;
  publicReview: string;
  privateReview?: string;
  reviewCategory: ReviewCategory[];
  submittedAt: string;
  guestName: string;
  listingName: string;
  listingId: number;
  channel: 'airbnb' | 'booking' | 'vrbo' | 'direct';
  isApprovedForWebsite: boolean;
}

export interface Property {
  id: number;
  name: string;
  location: string;
  image: string;
  averageRating: number;
  totalReviews: number;
}

// Mock properties data
export const mockProperties: Property[] = [
  {
    id: 1,
    name: "29 Shoreditch Heights",
    location: "London, UK",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop",
    averageRating: 4.8,
    totalReviews: 47,
  },
  {
    id: 2,
    name: "15 Marais Studio",
    location: "Paris, France",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop",
    averageRating: 4.6,
    totalReviews: 32,
  },
  {
    id: 3,
    name: "8 Alfama Terrace",
    location: "Lisbon, Portugal",
    image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&auto=format&fit=crop",
    averageRating: 4.9,
    totalReviews: 28,
  },
  {
    id: 4,
    name: "42 Bab El Oued",
    location: "Algiers, Algeria",
    image: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800&auto=format&fit=crop",
    averageRating: 4.7,
    totalReviews: 19,
  },
];

// Generate realistic mock reviews
const guestNames = [
  "Shane Finkelstein", "Emma Thompson", "Michael Chen", "Sophie Laurent",
  "James Wilson", "Maria Garcia", "David Kim", "Anna Müller",
  "Robert Brown", "Lisa Anderson", "Thomas Wright", "Sarah Martinez",
  "John Davis", "Jennifer Lee", "William Taylor", "Emily Johnson",
  "Christopher Moore", "Amanda White", "Daniel Harris", "Rachel Clark"
];

const positiveReviews = [
  "Absolutely stunning apartment! The location was perfect and the amenities were top-notch. Would definitely stay again.",
  "What a wonderful experience! The apartment was exactly as pictured and the host was incredibly responsive.",
  "Perfect stay for our city break. Clean, modern, and in a great location. Highly recommend!",
  "Exceeded all expectations. The apartment was beautifully decorated and had everything we needed.",
  "Fantastic property! Great views, comfortable beds, and a fully equipped kitchen. Five stars!",
  "We had an amazing time. The apartment was spotless and the check-in process was seamless.",
  "Wonderful host and beautiful apartment. The neighborhood was vibrant with great restaurants nearby.",
  "Outstanding experience from start to finish. The attention to detail was impressive.",
  "This apartment was a gem! Stylish, clean, and perfectly located for exploring the city.",
  "Loved every minute of our stay. The apartment felt like home and the location couldn't be better.",
];

const mixedReviews = [
  "Good apartment overall, though the WiFi was a bit slow at times. Location was excellent.",
  "Nice stay. The apartment was smaller than expected but well-equipped and clean.",
  "Decent experience. Some noise from the street at night but otherwise comfortable.",
  "Generally good but had some minor issues with the heating. Host resolved it quickly.",
  "Okay apartment. Location was great but the beds could be more comfortable.",
];

const negativeReviews = [
  "The apartment wasn't as clean as we expected. Had to request additional cleaning.",
  "Disappointing stay. Several amenities mentioned weren't available.",
];

const channels: Review['channel'][] = ['airbnb', 'booking', 'vrbo', 'direct'];

function randomDate(start: Date, end: Date): string {
  const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  return date.toISOString().replace('T', ' ').slice(0, 19);
}

function generateReviewCategories(overallRating: number): ReviewCategory[] {
  const variance = () => Math.max(1, Math.min(10, overallRating * 2 + Math.floor(Math.random() * 3) - 1));
  return [
    { category: "cleanliness", rating: variance() },
    { category: "communication", rating: variance() },
    { category: "location", rating: variance() },
    { category: "accuracy", rating: variance() },
    { category: "value", rating: variance() },
    { category: "check_in", rating: variance() },
  ];
}

export function generateMockReviews(): Review[] {
  const reviews: Review[] = [];
  let id = 1;

  mockProperties.forEach((property) => {
    const reviewCount = property.totalReviews;
    
    for (let i = 0; i < reviewCount; i++) {
      const isPositive = Math.random() > 0.15;
      const isMixed = !isPositive && Math.random() > 0.3;
      
      let reviewText: string;
      let rating: number;
      
      if (isPositive) {
        reviewText = positiveReviews[Math.floor(Math.random() * positiveReviews.length)];
        rating = Math.floor(Math.random() * 2) + 4; // 4-5
      } else if (isMixed) {
        reviewText = mixedReviews[Math.floor(Math.random() * mixedReviews.length)];
        rating = 3;
      } else {
        reviewText = negativeReviews[Math.floor(Math.random() * negativeReviews.length)];
        rating = Math.floor(Math.random() * 2) + 1; // 1-2
      }

      reviews.push({
        id: id++,
        type: 'guest-to-host',
        status: 'published',
        rating,
        publicReview: reviewText,
        reviewCategory: generateReviewCategories(rating),
        submittedAt: randomDate(new Date('2023-01-01'), new Date()),
        guestName: guestNames[Math.floor(Math.random() * guestNames.length)],
        listingName: property.name,
        listingId: property.id,
        channel: channels[Math.floor(Math.random() * channels.length)],
        isApprovedForWebsite: Math.random() > 0.6, // 40% pre-approved
      });
    }
  });

  return reviews.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
}

export const mockReviews = generateMockReviews();
