import { useState, useEffect, useCallback } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ReviewCard } from "@/components/dashboard/ReviewCard";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { ReviewFiltersBar } from "@/components/dashboard/ReviewFiltersBar";
import { AnalyticsPanel } from "@/components/dashboard/AnalyticsPanel";
import { GoogleReviewsPanel } from "@/components/dashboard/GoogleReviewsPanel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  fetchReviews, 
  fetchProperties, 
  updateReviewApproval,
  syncHostawayReviews,
  updatePropertyPlaceId,
  type ReviewFilters,
  type Review,
  type Property
} from "@/lib/reviewsApi";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ChevronLeft, ChevronRight, LayoutGrid, List, RefreshCw } from "lucide-react";
import { Helmet } from "react-helmet-async";

export default function Dashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [filters, setFilters] = useState<ReviewFilters>({});
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");
  const { toast } = useToast();

  const limit = 10;

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const appliedFilters: ReviewFilters = {
        ...filters,
        page,
        limit,
      };
      
      if (selectedPropertyId) {
        appliedFilters.propertyId = selectedPropertyId;
      }
      
      const response = await fetchReviews(appliedFilters);
      setReviews(response.result || []);
      setTotalReviews(response.meta?.total || 0);

      // Fetch all reviews for analytics
      const allResponse = await fetchReviews({ limit: 1000 });
      setAllReviews(allResponse.result || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
      toast({
        title: "Error loading reviews",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [filters, page, selectedPropertyId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    fetchProperties().then(setProperties);
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const result = await syncHostawayReviews();
      toast({
        title: "Sync Complete",
        description: result.message || "Reviews synced from Hostaway API",
      });
      // Reload data after sync
      await loadData();
    } catch (error) {
      console.error('Error syncing reviews:', error);
      toast({
        title: "Sync Failed",
        description: "Could not sync reviews from Hostaway.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  };

  const handleApprovalChange = async (reviewId: number, isApproved: boolean) => {
    try {
      await updateReviewApproval(reviewId, isApproved);
      setReviews(prev => 
        prev.map(r => r.id === reviewId ? { ...r, is_approved_for_website: isApproved } : r)
      );
      setAllReviews(prev =>
        prev.map(r => r.id === reviewId ? { ...r, is_approved_for_website: isApproved } : r)
      );
      toast({
        title: isApproved ? "Review approved" : "Review unapproved",
        description: isApproved 
          ? "This review will now appear on the public website." 
          : "This review has been removed from the public website.",
      });
    } catch (error) {
      toast({
        title: "Error updating review",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePropertySelect = (propertyId: number | null) => {
    setSelectedPropertyId(propertyId);
    setFilters(prev => ({ ...prev, propertyId: propertyId || undefined }));
    setPage(1);
  };

  const handleUpdatePlaceId = async (propertyId: number, placeId: string) => {
    await updatePropertyPlaceId(propertyId, placeId);
    // Refresh properties to get updated google_place_id
    const updatedProperties = await fetchProperties();
    setProperties(updatedProperties);
  };

  const totalPages = Math.ceil(totalReviews / limit);

  // Calculate property-specific stats
  const getPropertyStats = (propertyName: string) => {
    const propReviews = allReviews.filter(r => r.listing_name === propertyName);
    return {
      reviewCount: propReviews.length,
      approvedCount: propReviews.filter(r => r.is_approved_for_website).length,
    };
  };

  // Map reviews to expected format for components
  const mappedReviews = reviews.map(r => ({
    ...r,
    publicReview: r.public_review,
    guestName: r.guest_name,
    listingName: r.listing_name,
    submittedAt: r.submitted_at,
    isApprovedForWebsite: r.is_approved_for_website,
    reviewCategory: r.review_categories || [],
    listingId: r.property_id || 0,
  }));

  const mappedAllReviews = allReviews.map(r => ({
    ...r,
    publicReview: r.public_review,
    guestName: r.guest_name,
    listingName: r.listing_name,
    submittedAt: r.submitted_at,
    isApprovedForWebsite: r.is_approved_for_website,
    reviewCategory: r.review_categories || [],
    listingId: r.property_id || 0,
  }));

  return (
    <>
      <Helmet>
        <title>Reviews Dashboard | The Flex</title>
        <meta name="description" content="Manage and analyze guest reviews for Flex Living properties." />
      </Helmet>
      
      <div className="min-h-screen bg-background">
        <DashboardHeader />
        
        <main className="container py-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground mb-2">
                Reviews Dashboard
              </h1>
              <p className="text-muted-foreground">
                Manage guest reviews and select which ones appear on your public website.
              </p>
            </div>
            <Button 
              onClick={handleSync} 
              disabled={syncing}
              variant="outline"
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync from Hostaway'}
            </Button>
          </div>


          <Tabs defaultValue="reviews" className="space-y-6">
            <TabsList className="bg-muted">
              <TabsTrigger value="reviews">Hostaway Reviews</TabsTrigger>
              <TabsTrigger value="google">Google Reviews</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>

            <TabsContent value="reviews" className="space-y-6">
              {/* Properties Grid */}
              <div>
                <h2 className="text-lg font-display font-semibold mb-4">Properties</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {properties.map((property) => {
                    const stats = getPropertyStats(property.name);
                    return (
                      <PropertyCard
                        key={property.id}
                        property={{
                          ...property,
                          image: property.image_url || "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
                          averageRating: 4.5,
                          totalReviews: stats.reviewCount,
                        }}
                        isSelected={selectedPropertyId === property.id}
                        onSelect={handlePropertySelect}
                        reviewCount={stats.reviewCount}
                        approvedCount={stats.approvedCount}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Filters */}
              <ReviewFiltersBar
                filters={filters}
                onFiltersChange={(newFilters) => {
                  setFilters(newFilters);
                  setPage(1);
                }}
                properties={properties.map(p => ({ ...p, image: p.image_url || '', averageRating: 4.5, totalReviews: 0 }))}
              />

              {/* Reviews Header */}
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Showing {reviews.length} of {totalReviews} reviews
                  {selectedPropertyId && (
                    <span className="ml-1">
                      for {properties.find(p => p.id === selectedPropertyId)?.name}
                    </span>
                  )}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant={viewMode === "list" ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "secondary" : "ghost"}
                    size="icon"
                    onClick={() => setViewMode("grid")}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Reviews List */}
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground mb-4">No reviews found. Click "Sync from Hostaway" to fetch reviews.</p>
                  <Button onClick={handleSync} disabled={syncing}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
                    Sync Reviews
                  </Button>
                </div>
              ) : (
                <div className={viewMode === "grid" 
                  ? "grid md:grid-cols-2 gap-4" 
                  : "space-y-4"
                }>
                  {mappedReviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review as any}
                      onApprovalChange={handleApprovalChange}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 pt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="google">
              <GoogleReviewsPanel 
                properties={properties.map(p => ({ 
                  id: p.id, 
                  name: p.name, 
                  location: p.location, 
                  google_place_id: p.google_place_id 
                }))}
                onUpdatePlaceId={handleUpdatePlaceId}
              />
            </TabsContent>

            <TabsContent value="analytics">
              <AnalyticsPanel 
                reviews={mappedAllReviews as any} 
                properties={properties.map(p => ({ ...p, image: p.image_url || '', averageRating: 4.5, totalReviews: 0 }))}
                selectedPropertyId={selectedPropertyId || undefined}
              />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
}
