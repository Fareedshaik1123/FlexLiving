import { Review, Property } from "@/lib/mockReviews";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StarRating } from "@/components/ui/star-rating";
import { cn } from "@/lib/utils";
import { 
  TrendingUp, 
  TrendingDown, 
  MessageSquare, 
  CheckCircle2, 
  Star,
  BarChart3 
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

interface AnalyticsPanelProps {
  reviews: Review[];
  properties: Property[];
  selectedPropertyId?: number;
}

export function AnalyticsPanel({ reviews, properties, selectedPropertyId }: AnalyticsPanelProps) {
  // Filter reviews if property is selected
  const filteredReviews = selectedPropertyId 
    ? reviews.filter(r => r.listingId === selectedPropertyId)
    : reviews;

  // Calculate stats
  const totalReviews = filteredReviews.length;
  const approvedCount = filteredReviews.filter(r => r.isApprovedForWebsite).length;
  const averageRating = filteredReviews.length > 0
    ? filteredReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / filteredReviews.filter(r => r.rating).length
    : 0;

  // Rating distribution
  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating: `${rating}★`,
    count: filteredReviews.filter(r => r.rating === rating).length,
  }));

  // Channel distribution
  const channelData = ['airbnb', 'booking', 'vrbo', 'direct'].map(channel => ({
    name: channel.charAt(0).toUpperCase() + channel.slice(1),
    value: filteredReviews.filter(r => r.channel === channel).length,
  })).filter(c => c.value > 0);

  const CHANNEL_COLORS = {
    Airbnb: '#FF5A5F',
    Booking: '#003580',
    Vrbo: '#3B5998',
    Direct: 'hsl(145, 63%, 42%)',
  };

  // Monthly trends (last 6 months)
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const date = subMonths(new Date(), 5 - i);
    const start = startOfMonth(date);
    const end = endOfMonth(date);
    const monthReviews = filteredReviews.filter(r => {
      const reviewDate = new Date(r.submittedAt);
      return reviewDate >= start && reviewDate <= end;
    });
    const avgRating = monthReviews.length > 0
      ? monthReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / monthReviews.filter(r => r.rating).length
      : 0;
    
    return {
      month: format(date, 'MMM'),
      reviews: monthReviews.length,
      rating: Number(avgRating.toFixed(2)),
    };
  });

  // Category averages
  const categoryAverages: Record<string, { total: number; count: number }> = {};
  filteredReviews.forEach(review => {
    review.reviewCategory.forEach(cat => {
      if (!categoryAverages[cat.category]) {
        categoryAverages[cat.category] = { total: 0, count: 0 };
      }
      categoryAverages[cat.category].total += cat.rating;
      categoryAverages[cat.category].count++;
    });
  });

  const categoryData = Object.entries(categoryAverages).map(([category, data]) => ({
    category: category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    average: Number((data.total / data.count).toFixed(1)),
  })).sort((a, b) => b.average - a.average);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Reviews</p>
                <p className="text-2xl font-bold font-display">{totalReviews}</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average Rating</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold font-display">{averageRating.toFixed(1)}</p>
                  <StarRating rating={averageRating} size="sm" />
                </div>
              </div>
              <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center">
                <Star className="h-5 w-5 text-warning" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold font-display">{approvedCount}</p>
                <p className="text-xs text-muted-foreground">
                  {totalReviews > 0 ? ((approvedCount / totalReviews) * 100).toFixed(0) : 0}% of total
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Properties</p>
                <p className="text-2xl font-bold font-display">
                  {selectedPropertyId ? 1 : properties.length}
                </p>
              </div>
              <div className="h-10 w-10 rounded-full bg-info/10 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-info" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Rating Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-display">Rating Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ratingDistribution} layout="vertical">
                <XAxis type="number" />
                <YAxis type="category" dataKey="rating" width={40} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="hsl(var(--primary))" 
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Channel Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-display">Channel Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {channelData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={CHANNEL_COLORS[entry.name as keyof typeof CHANNEL_COLORS] || 'hsl(var(--muted))'} 
                    />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-display">Monthly Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" domain={[0, 5]} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
              />
              <Bar 
                yAxisId="left" 
                dataKey="reviews" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]}
                name="Reviews"
              />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="rating" 
                stroke="hsl(var(--warning))" 
                strokeWidth={2}
                name="Avg Rating"
                dot={{ fill: 'hsl(var(--warning))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Category Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-display">Category Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {categoryData.map((cat) => (
              <div key={cat.category} className="flex items-center gap-4">
                <span className="w-28 text-sm text-muted-foreground">{cat.category}</span>
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full rounded-full transition-all duration-500",
                      cat.average >= 8 ? "bg-success" :
                      cat.average >= 6 ? "bg-warning" :
                      "bg-destructive"
                    )}
                    style={{ width: `${(cat.average / 10) * 100}%` }}
                  />
                </div>
                <span className="w-12 text-sm font-medium text-right">{cat.average}/10</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
