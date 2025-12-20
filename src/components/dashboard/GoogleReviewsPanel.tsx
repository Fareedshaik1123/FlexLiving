import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { Loader2, Search, MapPin, ExternalLink, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface GoogleReview {
  id: string;
  source: string;
  author_name: string;
  author_url?: string;
  profile_photo_url?: string;
  rating: number;
  relative_time: string;
  text: string;
  time: number;
  submitted_at: string;
}

interface PlaceData {
  place_name: string;
  formatted_address?: string;
  overall_rating?: number;
  total_reviews?: number;
  reviews: GoogleReview[];
}

interface Property {
  id: number;
  name: string;
  location: string;
  google_place_id?: string | null;
}

interface GoogleReviewsPanelProps {
  properties: Property[];
  onUpdatePlaceId: (propertyId: number, placeId: string) => Promise<void>;
}

export function GoogleReviewsPanel({ properties, onUpdatePlaceId }: GoogleReviewsPanelProps) {
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [placeData, setPlaceData] = useState<PlaceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const { toast } = useToast();

  const fetchGoogleReviews = async (placeId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('google-reviews', {
        body: { placeId, action: 'getReviews' }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      setPlaceData(data);
    } catch (error) {
      console.error('Error fetching Google reviews:', error);
      toast({
        title: "Error fetching reviews",
        description: error instanceof Error ? error.message : "Could not fetch Google reviews",
        variant: "destructive",
      });
      setPlaceData(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePropertySelect = (property: Property) => {
    setSelectedProperty(property);
    setPlaceData(null);
    setSearchQuery(property.name + " " + property.location);
    
    if (property.google_place_id) {
      fetchGoogleReviews(property.google_place_id);
    }
  };

  const handleSearchPlace = async () => {
    if (!searchQuery.trim() || !selectedProperty) return;
    
    setSearching(true);
    try {
      // Use the Places API to search for the place
      const { data, error } = await supabase.functions.invoke('google-reviews', {
        body: { query: searchQuery, action: 'searchPlace' }
      });

      if (error) throw error;

      if (data.candidates && data.candidates.length > 0) {
        const placeId = data.candidates[0].place_id;
        await onUpdatePlaceId(selectedProperty.id, placeId);
        await fetchGoogleReviews(placeId);
        toast({
          title: "Place connected",
          description: `Connected to ${data.candidates[0].name}`,
        });
      } else {
        toast({
          title: "No places found",
          description: "Try a different search query",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error searching place:', error);
      toast({
        title: "Search failed",
        description: error instanceof Error ? error.message : "Could not search for place",
        variant: "destructive",
      });
    } finally {
      setSearching(false);
    }
  };

  const propertiesWithPlaceId = properties.filter(p => p.google_place_id);
  const propertiesWithoutPlaceId = properties.filter(p => !p.google_place_id);

  return (
    <div className="space-y-6">
      {/* Property Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Select Property
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {properties.map((property) => (
              <Button
                key={property.id}
                variant={selectedProperty?.id === property.id ? "default" : "outline"}
                className="justify-start h-auto py-3 px-4"
                onClick={() => handlePropertySelect(property)}
              >
                <div className="text-left">
                  <div className="font-medium text-sm">{property.name}</div>
                  <div className="text-xs opacity-70">{property.location}</div>
                  {property.google_place_id && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      Google Connected
                    </Badge>
                  )}
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Search / Connect Place */}
      {selectedProperty && !selectedProperty.google_place_id && (
        <Card className="border-amber-200 bg-amber-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-800">
              <AlertCircle className="h-5 w-5" />
              Connect Google Place
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-amber-700 mb-4">
              This property isn't connected to a Google Place yet. Search to connect it and view Google reviews.
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Search for business name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearchPlace()}
              />
              <Button onClick={handleSearchPlace} disabled={searching}>
                {searching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Reviews Display */}
      {placeData && !loading && (
        <div className="space-y-6">
          {/* Place Overview */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold">{placeData.place_name}</h3>
                  {placeData.formatted_address && (
                    <p className="text-muted-foreground text-sm mt-1">{placeData.formatted_address}</p>
                  )}
                </div>
                <div className="text-right">
                  {placeData.overall_rating && (
                    <div className="flex items-center gap-2">
                      <StarRating rating={placeData.overall_rating} size="md" />
                      <span className="font-semibold">{placeData.overall_rating.toFixed(1)}</span>
                    </div>
                  )}
                  {placeData.total_reviews && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {placeData.total_reviews.toLocaleString()} total reviews
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reviews List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">
              Recent Reviews ({placeData.reviews.length})
            </h3>
            {placeData.reviews.length === 0 ? (
              <Card>
                <CardContent className="py-8 text-center text-muted-foreground">
                  No reviews found for this place.
                </CardContent>
              </Card>
            ) : (
              placeData.reviews.map((review) => (
                <Card key={review.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      {review.profile_photo_url && (
                        <img
                          src={review.profile_photo_url}
                          alt={review.author_name}
                          className="h-10 w-10 rounded-full"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{review.author_name}</span>
                              {review.author_url && (
                                <a 
                                  href={review.author_url} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <StarRating rating={review.rating} size="sm" />
                              <span className="text-xs text-muted-foreground">
                                {review.relative_time}
                              </span>
                            </div>
                          </div>
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            Google
                          </Badge>
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                          {review.text}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Google Places API returns up to 5 most relevant reviews per place.
          </p>
        </div>
      )}

      {/* Empty State */}
      {!selectedProperty && (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Select a property above to view its Google Reviews</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
