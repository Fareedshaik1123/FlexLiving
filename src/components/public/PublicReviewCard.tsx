import { StarRating } from "@/components/ui/star-rating";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Quote, User } from "lucide-react";

export interface DisplayReview {
  id: number;
  rating: number | null;
  publicReview: string;
  guestName: string;
  submittedAt: string;
  channel: string;
  reviewCategory: Array<{ category: string; rating: number }>;
}

interface PublicReviewCardProps {
  review: DisplayReview;
}

export function PublicReviewCard({ review }: PublicReviewCardProps) {
  const channelLabels: Record<string, string> = {
    airbnb: "Airbnb",
    booking: "Booking.com",
    vrbo: "VRBO",
    direct: "Direct Booking",
  };

  return (
    <div className="bg-card rounded-xl p-6 shadow-card border border-border/50 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center">
            <User className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <h4 className="font-semibold text-foreground">{review.guestName}</h4>
            <p className="text-sm text-muted-foreground">
              {format(new Date(review.submittedAt), "MMMM yyyy")}
            </p>
          </div>
        </div>
        {review.rating && (
          <StarRating rating={review.rating} size="md" />
        )}
      </div>

      {/* Quote */}
      <div className="relative">
        <Quote className="absolute -top-1 -left-1 h-6 w-6 text-accent/30" />
        <p className="text-foreground leading-relaxed pl-6">
          {review.publicReview}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
        <span className="text-sm text-muted-foreground">
          via {channelLabels[review.channel]}
        </span>
        {review.reviewCategory && review.reviewCategory.length > 0 && (
          <div className="flex gap-2">
            {review.reviewCategory.slice(0, 3).map((cat) => (
              <Badge key={cat.category} variant="secondary" className="text-xs">
                {cat.category.replace('_', ' ')} {cat.rating}/10
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
