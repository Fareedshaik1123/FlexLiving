import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { StarRating } from "@/components/ui/star-rating";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { mockProperties, Property } from "@/lib/mockReviews";
import { Helmet } from "react-helmet-async";
import { MapPin, BedDouble, Users, ArrowRight } from "lucide-react";

export default function PropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);

  useEffect(() => {
    setProperties(mockProperties);
  }, []);

  return (
    <>
      <Helmet>
        <title>Properties | The Flex - Furnished Apartments</title>
        <meta name="description" content="Browse our collection of beautifully designed furnished apartments in London, Paris, Lisbon, and Algiers." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <DashboardHeader />

        <main>
          {/* Hero */}
          <section className="bg-secondary py-16">
            <div className="container">
              <div className="max-w-2xl">
                <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4">
                  Our Properties
                </h1>
                <p className="text-lg text-muted-foreground">
                  Discover beautifully designed apartments in prime locations. Each property is 
                  fully furnished and ready for your arrival.
                </p>
              </div>
            </div>
          </section>

          {/* Properties Grid */}
          <section className="container py-12">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {properties.map((property, index) => (
                <Link 
                  key={property.id} 
                  to={`/property/${property.id}`}
                  className="group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <Card className="overflow-hidden transition-all duration-300 hover:shadow-elevated animate-slide-up">
                    <div className="relative h-64 overflow-hidden">
                      <img
                        src={property.image}
                        alt={property.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-primary/50 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4">
                        <div className="flex items-center gap-2 text-white/90 text-sm mb-1">
                          <MapPin className="h-4 w-4" />
                          {property.location}
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-display text-xl font-semibold text-foreground mb-2 group-hover:text-accent transition-colors">
                        {property.name}
                      </h3>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" /> 4 guests
                          </span>
                          <span className="flex items-center gap-1">
                            <BedDouble className="h-4 w-4" /> 2 beds
                          </span>
                        </div>
                        <StarRating rating={property.averageRating} size="sm" showValue />
                      </div>
                      <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <div>
                          <span className="text-lg font-semibold">From £120</span>
                          <span className="text-muted-foreground text-sm"> / night</span>
                        </div>
                        <span className="text-accent flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all">
                          View Details <ArrowRight className="h-4 w-4" />
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
