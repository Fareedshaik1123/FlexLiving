import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { PublicReviewCard, DisplayReview } from "@/components/public/PublicReviewCard";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { fetchApprovedReviews } from "@/lib/reviewsApi";
import { Helmet } from "react-helmet-async";
import { 
  MapPin, 
  Wifi, 
  Car, 
  Utensils, 
  Tv, 
  Wind, 
  Users, 
  BedDouble,
  Bath,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Star,
  MessageSquare
} from "lucide-react";

// Mock properties for fallback
const mockProperties = [
  { id: 1, name: "29 Shoreditch Heights", location: "London, UK", image_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800", averageRating: 4.8, totalReviews: 47 },
  { id: 2, name: "15 Marais Studio", location: "Paris, France", image_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800", averageRating: 4.6, totalReviews: 32 },
  { id: 3, name: "8 Alfama Terrace", location: "Lisbon, Portugal", image_url: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800", averageRating: 4.9, totalReviews: 28 },
  { id: 4, name: "42 Bab El Oued", location: "Algiers, Algeria", image_url: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800", averageRating: 4.7, totalReviews: 19 },
];


export default function PropertyDetails() {
  const { propertyId } = useParams();
  const [property, setProperty] = useState<typeof mockProperties[0] | null>(null);
  const [reviews, setReviews] = useState<DisplayReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const propertyImages = [
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&auto=format&fit=crop",
  ];

  const amenities = [
    { icon: Wifi, label: "High-Speed WiFi" },
    { icon: Tv, label: "Smart TV" },
    { icon: Utensils, label: "Fully Equipped Kitchen" },
    { icon: Wind, label: "Air Conditioning" },
    { icon: Car, label: "Parking Available" },
    { icon: BedDouble, label: "Premium Bedding" },
  ];

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const id = Number(propertyId);
      const foundProperty = mockProperties.find(p => p.id === id);
      setProperty(foundProperty || null);
      
      if (foundProperty) {
        try {
          const approvedReviews = await fetchApprovedReviews(id);
          // Map to display format
          const mappedReviews: DisplayReview[] = approvedReviews.map(r => ({
            id: r.id,
            rating: r.rating,
            publicReview: r.public_review,
            guestName: r.guest_name,
            submittedAt: r.submitted_at,
            channel: r.channel,
            reviewCategory: r.review_categories || [],
          }));
          setReviews(mappedReviews);
        } catch (error) {
          console.error('Error fetching reviews:', error);
          setReviews([]);
        }
      }
      setLoading(false);
    };

    loadData();
  }, [propertyId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen bg-background">
        <PublicHeader />
        <main className="container py-16 text-center">
          <h1 className="text-2xl font-display font-bold mb-4">Property Not Found</h1>
          <p className="text-muted-foreground mb-8">The property you're looking for doesn't exist.</p>
          <Link to="/properties">
            <Button variant="flex">Browse All Properties</Button>
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{property.name} | The Flex</title>
        <meta name="description" content={`Book your stay at ${property.name} in ${property.location}. Rated ${property.averageRating}/5 by guests.`} />
      </Helmet>

      <div className="min-h-screen bg-background">
        <PublicHeader variant="light" />

        <main>
          {/* Image Gallery */}
          <section className="relative h-[60vh] bg-muted overflow-hidden">
            <img
              src={propertyImages[currentImageIndex]}
              alt={property.name}
              className="w-full h-full object-cover transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/40 to-transparent" />
            
            {/* Navigation Arrows */}
            <button
              onClick={() => setCurrentImageIndex(i => i === 0 ? propertyImages.length - 1 : i - 1)}
              className="absolute left-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-background/90 flex items-center justify-center hover:bg-background transition-colors"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              onClick={() => setCurrentImageIndex(i => (i + 1) % propertyImages.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 h-12 w-12 rounded-full bg-background/90 flex items-center justify-center hover:bg-background transition-colors"
            >
              <ChevronRight className="h-6 w-6" />
            </button>

            {/* Image Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {propertyImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImageIndex(i)}
                  className={`h-2 w-2 rounded-full transition-all ${
                    i === currentImageIndex ? 'bg-background w-6' : 'bg-background/50'
                  }`}
                />
              ))}
            </div>
          </section>

          {/* Property Info */}
          <section className="container py-12">
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {/* Header */}
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground mb-2">
                    <MapPin className="h-4 w-4" />
                    <span>{property.location}</span>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground mb-4">
                    {property.name}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <StarRating rating={property.averageRating} size="lg" showValue />
                    </div>
                    <span className="text-muted-foreground">•</span>
                    <span className="text-muted-foreground">{property.totalReviews} reviews</span>
                    <span className="text-muted-foreground">•</span>
                    <div className="flex gap-2">
                      <Badge variant="secondary"><Users className="h-3 w-3 mr-1" /> 4 Guests</Badge>
                      <Badge variant="secondary"><BedDouble className="h-3 w-3 mr-1" /> 2 Beds</Badge>
                      <Badge variant="secondary"><Bath className="h-3 w-3 mr-1" /> 1 Bath</Badge>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h2 className="text-xl font-display font-semibold mb-4">About This Property</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Experience luxury living in the heart of {property.location}. This beautifully designed apartment offers 
                    a perfect blend of comfort and style, featuring modern amenities and stunning views. Whether you're 
                    visiting for business or leisure, this space provides everything you need for a memorable stay.
                  </p>
                  <p className="text-muted-foreground leading-relaxed mt-4">
                    Located in one of the city's most desirable neighborhoods, you'll be steps away from world-class 
                    restaurants, cultural attractions, and excellent transport links. The apartment has been thoughtfully 
                    furnished with premium materials and contemporary design elements.
                  </p>
                </div>

                {/* Amenities */}
                <div>
                  <h2 className="text-xl font-display font-semibold mb-4">Amenities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {amenities.map((amenity) => (
                      <div key={amenity.label} className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                        <amenity.icon className="h-5 w-5 text-accent" />
                        <span className="text-sm font-medium">{amenity.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guest Reviews Section */}
                {reviews.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <h2 className="text-xl font-display font-semibold">Guest Reviews</h2>
                        <Badge variant="success">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          {property.averageRating.toFixed(1)}
                        </Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        <MessageSquare className="h-4 w-4 inline mr-1" />
                        {reviews.length} approved reviews
                      </span>
                    </div>
                    
                    <div className="space-y-4">
                      {reviews.slice(0, 5).map((review) => (
                        <PublicReviewCard key={review.id} review={review} />
                      ))}
                    </div>

                    {reviews.length > 5 && (
                      <div className="text-center mt-6">
                        <Button variant="outline">
                          View All {reviews.length} Reviews
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {reviews.length === 0 && (
                  <div className="bg-secondary/30 rounded-xl p-8 text-center">
                    <MessageSquare className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
                    <h3 className="font-display font-semibold text-lg mb-2">No Reviews Yet</h3>
                    <p className="text-muted-foreground">
                      Be the first to experience this amazing property!
                    </p>
                  </div>
                )}
              </div>

              {/* Booking Card */}
              <div className="lg:col-span-1">
                <div className="bg-card rounded-xl border shadow-card p-6 sticky top-24">
                  <div className="flex items-baseline gap-2 mb-6">
                    <span className="text-3xl font-display font-bold">£150</span>
                    <span className="text-muted-foreground">/ night</span>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="border rounded-lg p-3">
                        <label className="text-xs text-muted-foreground uppercase tracking-wide">Check-in</label>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Select date</span>
                        </div>
                      </div>
                      <div className="border rounded-lg p-3">
                        <label className="text-xs text-muted-foreground uppercase tracking-wide">Check-out</label>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Select date</span>
                        </div>
                      </div>
                    </div>
                    <div className="border rounded-lg p-3">
                      <label className="text-xs text-muted-foreground uppercase tracking-wide">Guests</label>
                      <div className="flex items-center gap-2 mt-1">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium">1 Guest</span>
                      </div>
                    </div>
                  </div>

                  <Button variant="flex-accent" size="xl" className="w-full">
                    Check Availability
                  </Button>

                  <p className="text-center text-sm text-muted-foreground mt-4">
                    You won't be charged yet
                  </p>

                  <div className="border-t mt-6 pt-6 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">£150 x 7 nights</span>
                      <span>£1,050</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cleaning fee</span>
                      <span>£75</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service fee</span>
                      <span>£95</span>
                    </div>
                    <div className="flex justify-between font-semibold pt-3 border-t">
                      <span>Total</span>
                      <span>£1,220</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
