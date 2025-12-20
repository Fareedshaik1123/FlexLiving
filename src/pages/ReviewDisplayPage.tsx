import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { PublicReviewCard, DisplayReview } from "@/components/public/PublicReviewCard";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchApprovedReviews, fetchProperties, type Property } from "@/lib/reviewsApi";
import { Helmet } from "react-helmet-async";
import { 
  MapPin, 
  Star,
  MessageSquare,
  Filter,
  Building2,
  TrendingUp,
  Quote
} from "lucide-react";

export default function ReviewDisplayPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reviews, setReviews] = useState<DisplayReview[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    searchParams.get('property') || 'all'
  );

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [propertiesData, reviewsData] = await Promise.all([
          fetchProperties(),
          fetchApprovedReviews(selectedPropertyId !== 'all' ? Number(selectedPropertyId) : undefined)
        ]);
        
        setProperties(propertiesData);
        
        const mappedReviews: DisplayReview[] = reviewsData.map(r => ({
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
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [selectedPropertyId]);

  const handlePropertyChange = (value: string) => {
    setSelectedPropertyId(value);
    if (value === 'all') {
      searchParams.delete('property');
    } else {
      searchParams.set('property', value);
    }
    setSearchParams(searchParams);
  };

  // Calculate stats
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : '0.0';

  const channelCounts = reviews.reduce((acc, r) => {
    acc[r.channel] = (acc[r.channel] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const selectedProperty = selectedPropertyId !== 'all' 
    ? properties.find(p => p.id === Number(selectedPropertyId))
    : null;

  return (
    <>
      <Helmet>
        <title>Guest Reviews | The Flex</title>
        <meta name="description" content="Read authentic guest reviews from our satisfied guests across all Flex Living properties." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <DashboardHeader />

        {/* Hero Section */}
        <section className="relative bg-primary py-20 overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.4"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
            }} />
          </div>
          
          <div className="container relative">
            <div className="flex items-center gap-3 mb-4">
              <Quote className="h-10 w-10 text-accent" />
              <h1 className="text-4xl md:text-5xl font-display font-bold text-primary-foreground">
                Guest Reviews
              </h1>
            </div>
            <p className="text-xl text-primary-foreground/80 max-w-2xl">
              Authentic experiences shared by our valued guests across all Flex Living properties.
            </p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="container -mt-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-card border shadow-card">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Star className="h-6 w-6 text-accent fill-accent" />
                  <span className="text-3xl font-display font-bold">{averageRating}</span>
                </div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border shadow-card">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <MessageSquare className="h-6 w-6 text-accent" />
                  <span className="text-3xl font-display font-bold">{reviews.length}</span>
                </div>
                <p className="text-sm text-muted-foreground">Approved Reviews</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border shadow-card">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Building2 className="h-6 w-6 text-accent" />
                  <span className="text-3xl font-display font-bold">{properties.length}</span>
                </div>
                <p className="text-sm text-muted-foreground">Properties</p>
              </CardContent>
            </Card>
            
            <Card className="bg-card border shadow-card">
              <CardContent className="p-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <TrendingUp className="h-6 w-6 text-accent" />
                  <span className="text-3xl font-display font-bold">
                    {reviews.filter(r => r.rating && r.rating >= 4).length}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">5-Star Reviews</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Filters & Content */}
        <section className="container py-12">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              {selectedProperty ? (
                <div className="flex items-center gap-2 text-muted-foreground mb-1">
                  <MapPin className="h-4 w-4" />
                  <span>{selectedProperty.location}</span>
                </div>
              ) : null}
              <h2 className="text-2xl font-display font-semibold">
                {selectedProperty ? `Reviews for ${selectedProperty.name}` : 'All Property Reviews'}
              </h2>
            </div>
            
            <div className="flex items-center gap-3">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedPropertyId} onValueChange={handlePropertyChange}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Filter by property" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Properties</SelectItem>
                  {properties.map(property => (
                    <SelectItem key={property.id} value={String(property.id)}>
                      {property.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Channel Badges */}
          {Object.keys(channelCounts).length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {Object.entries(channelCounts).map(([channel, count]) => (
                <Badge key={channel} variant="secondary" className="text-sm">
                  {channel.charAt(0).toUpperCase() + channel.slice(1)}: {count}
                </Badge>
              ))}
            </div>
          )}

          {/* Reviews Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="animate-pulse text-muted-foreground">Loading reviews...</div>
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-secondary/30 rounded-xl p-12 text-center">
              <MessageSquare className="h-16 w-16 text-muted-foreground/50 mx-auto mb-6" />
              <h3 className="font-display font-semibold text-xl mb-3">No Approved Reviews Yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Reviews will appear here once they are approved in the manager dashboard.
              </p>
              <Link to="/dashboard">
                <Button variant="outline">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {reviews.map((review) => (
                <PublicReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </section>

        {/* CTA Section */}
        <section className="bg-secondary/50 py-16">
          <div className="container text-center">
            <h2 className="text-3xl font-display font-bold mb-4">
              Ready to Experience The Flex?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Join thousands of satisfied guests and book your next stay with us.
            </p>
            <Link to="/properties">
              <Button variant="flex-accent" size="xl">
                Browse Properties
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
