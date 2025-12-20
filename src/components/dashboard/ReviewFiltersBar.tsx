import { ReviewFilters } from "@/lib/reviewsApi";
import { Property } from "@/lib/mockReviews";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Search, X, Filter } from "lucide-react";
import { useState } from "react";

interface ReviewFiltersBarProps {
  filters: ReviewFilters;
  onFiltersChange: (filters: ReviewFilters) => void;
  properties: Property[];
}

export function ReviewFiltersBar({ 
  filters, 
  onFiltersChange, 
  properties 
}: ReviewFiltersBarProps) {
  const [searchValue, setSearchValue] = useState(filters.searchQuery || "");

  const handleSearch = () => {
    onFiltersChange({ ...filters, searchQuery: searchValue });
  };

  const handleClearFilters = () => {
    setSearchValue("");
    onFiltersChange({});
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== undefined && v !== "");

  return (
    <div className="bg-card rounded-lg border p-4 shadow-sm animate-fade-in">
      <div className="flex flex-col gap-4">
        {/* Search */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search reviews, guests, or properties..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-10"
            />
          </div>
          <Button onClick={handleSearch} variant="default">
            Search
          </Button>
        </div>

        {/* Filters Row */}
        <div className="flex flex-wrap gap-3">
          {/* Property Filter */}
          <Select
            value={filters.propertyId?.toString() || "all"}
            onValueChange={(value) => 
              onFiltersChange({ 
                ...filters, 
                propertyId: value === "all" ? undefined : Number(value) 
              })
            }
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Properties" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              {properties.map((property) => (
                <SelectItem key={property.id} value={property.id.toString()}>
                  {property.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Channel Filter */}
          <Select
            value={filters.channel || "all"}
            onValueChange={(value) => 
              onFiltersChange({ 
                ...filters, 
                channel: value === "all" ? undefined : value 
              })
            }
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="All Channels" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Channels</SelectItem>
              <SelectItem value="airbnb">Airbnb</SelectItem>
              <SelectItem value="booking">Booking.com</SelectItem>
              <SelectItem value="vrbo">VRBO</SelectItem>
              <SelectItem value="direct">Direct</SelectItem>
            </SelectContent>
          </Select>

          {/* Rating Filter */}
          <Select
            value={filters.rating?.toString() || "all"}
            onValueChange={(value) => 
              onFiltersChange({ 
                ...filters, 
                rating: value === "all" ? undefined : Number(value) 
              })
            }
          >
            <SelectTrigger className="w-[130px]">
              <SelectValue placeholder="All Ratings" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Ratings</SelectItem>
              <SelectItem value="5">5 Stars</SelectItem>
              <SelectItem value="4">4 Stars</SelectItem>
              <SelectItem value="3">3 Stars</SelectItem>
              <SelectItem value="2">2 Stars</SelectItem>
              <SelectItem value="1">1 Star</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select
            value={filters.category || "all"}
            onValueChange={(value) => 
              onFiltersChange({ 
                ...filters, 
                category: value === "all" ? undefined : value 
              })
            }
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="cleanliness">Cleanliness</SelectItem>
              <SelectItem value="communication">Communication</SelectItem>
              <SelectItem value="location">Location</SelectItem>
              <SelectItem value="accuracy">Accuracy</SelectItem>
              <SelectItem value="value">Value</SelectItem>
              <SelectItem value="check_in">Check-in</SelectItem>
            </SelectContent>
          </Select>

          {/* Approval Status */}
          <Select
            value={filters.isApproved === undefined ? "all" : filters.isApproved.toString()}
            onValueChange={(value) => 
              onFiltersChange({ 
                ...filters, 
                isApproved: value === "all" ? undefined : value === "true" 
              })
            }
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="true">Approved</SelectItem>
              <SelectItem value="false">Not Approved</SelectItem>
            </SelectContent>
          </Select>

          {/* Date From */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[140px] justify-start text-left font-normal",
                  !filters.dateFrom && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateFrom ? format(new Date(filters.dateFrom), "MMM d, yyyy") : "From"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                onSelect={(date) => 
                  onFiltersChange({ 
                    ...filters, 
                    dateFrom: date?.toISOString().split('T')[0] 
                  })
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Date To */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[140px] justify-start text-left font-normal",
                  !filters.dateTo && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {filters.dateTo ? format(new Date(filters.dateTo), "MMM d, yyyy") : "To"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                onSelect={(date) => 
                  onFiltersChange({ 
                    ...filters, 
                    dateTo: date?.toISOString().split('T')[0] 
                  })
                }
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button variant="ghost" onClick={handleClearFilters} className="text-muted-foreground">
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
