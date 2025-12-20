import { Property } from "@/lib/mockReviews";
import { Card, CardContent } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { cn } from "@/lib/utils";
import { Building, MessageSquare } from "lucide-react";

interface PropertyCardProps {
  property: Property;
  isSelected: boolean;
  onSelect: (propertyId: number | null) => void;
  reviewCount?: number;
  approvedCount?: number;
}

export function PropertyCard({ 
  property, 
  isSelected, 
  onSelect,
  reviewCount,
  approvedCount
}: PropertyCardProps) {
  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-card-hover overflow-hidden",
        isSelected && "ring-2 ring-accent shadow-card-hover"
      )}
      onClick={() => onSelect(isSelected ? null : property.id)}
    >
      <div className="relative h-32 overflow-hidden">
        <img 
          src={property.image} 
          alt={property.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 to-transparent" />
        <div className="absolute bottom-2 left-3 right-3">
          <h3 className="font-display text-sm font-semibold text-white truncate">
            {property.name}
          </h3>
          <p className="text-xs text-white/80">{property.location}</p>
        </div>
      </div>
      
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <StarRating rating={property.averageRating} size="sm" showValue />
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {reviewCount ?? property.totalReviews}
            </span>
            {approvedCount !== undefined && (
              <span className="text-success font-medium">
                {approvedCount} approved
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
