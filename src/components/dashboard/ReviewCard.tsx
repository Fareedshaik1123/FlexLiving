import { Review } from "@/lib/mockReviews";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { StarRating, RatingBadge } from "@/components/ui/star-rating";
import { cn } from "@/lib/utils";
import { Calendar, User, Building, MessageSquare } from "lucide-react";
import { format } from "date-fns";

interface ReviewCardProps {
  review: Review;
  onApprovalChange: (reviewId: number, isApproved: boolean) => void;
  isSelectable?: boolean;
  selected?: boolean;
  onSelect?: (reviewId: number) => void;
}

export function ReviewCard({ 
  review, 
  onApprovalChange, 
  isSelectable = false,
  selected = false,
  onSelect
}: ReviewCardProps) {
  const channelVariants: Record<string, "airbnb" | "booking" | "vrbo" | "direct"> = {
    airbnb: "airbnb",
    booking: "booking",
    vrbo: "vrbo",
    direct: "direct",
  };

  return (
    <Card className={cn(
      "transition-all duration-200 hover:shadow-card-hover animate-fade-in",
      selected && "ring-2 ring-accent",
      review.isApprovedForWebsite && "border-l-4 border-l-success"
    )}>
      <CardContent className="p-5">
        <div className="flex items-start gap-4">
          {isSelectable && (
            <Checkbox
              checked={selected}
              onCheckedChange={() => onSelect?.(review.id)}
              className="mt-1"
            />
          )}
          
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                {review.rating && <RatingBadge rating={review.rating} />}
                <div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="font-semibold text-foreground">{review.guestName}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Building className="h-3.5 w-3.5" />
                    <span>{review.listingName}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant={channelVariants[review.channel]}>
                  {review.channel.charAt(0).toUpperCase() + review.channel.slice(1)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {review.type === 'guest-to-host' ? 'Guest Review' : 'Host Review'}
                </Badge>
                {review.isApprovedForWebsite && (
                  <Badge variant="success">Approved</Badge>
                )}
              </div>
            </div>

            {/* Review Content */}
            <div className="bg-secondary/50 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-foreground leading-relaxed">{review.publicReview}</p>
              </div>
            </div>

            {/* Category Ratings */}
            {review.reviewCategory.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4">
                {review.reviewCategory.map((cat) => (
                  <div 
                    key={cat.category} 
                    className="flex items-center justify-between bg-muted/50 rounded-md px-3 py-1.5"
                  >
                    <span className="text-xs text-muted-foreground capitalize">
                      {cat.category.replace('_', ' ')}
                    </span>
                    <span className={cn(
                      "text-xs font-semibold",
                      cat.rating >= 8 ? "text-success" : 
                      cat.rating >= 6 ? "text-warning" : 
                      "text-destructive"
                    )}>
                      {cat.rating}/10
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>{format(new Date(review.submittedAt), "MMM d, yyyy")}</span>
              </div>
              
              <Button
                variant={review.isApprovedForWebsite ? "outline" : "success"}
                size="sm"
                onClick={() => onApprovalChange(review.id, !review.isApprovedForWebsite)}
              >
                {review.isApprovedForWebsite ? "Remove from Website" : "Approve for Website"}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
