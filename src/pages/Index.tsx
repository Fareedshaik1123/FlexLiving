import { Link } from "react-router-dom";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Helmet } from "react-helmet-async";
import { 
  ArrowRight,
  BarChart3,
  MessageSquare,
  Star
} from "lucide-react";

export default function Index() {
  const features = [
    {
      icon: BarChart3,
      title: "Performance Analytics",
      description: "Track property performance, ratings, and guest satisfaction metrics at a glance.",
    },
    {
      icon: MessageSquare,
      title: "Review Management",
      description: "Manage guest reviews across all channels. Approve, filter, and respond efficiently.",
    },
    {
      icon: Star,
      title: "Insights & Trends",
      description: "Spot recurring issues and identify opportunities to improve guest experiences.",
    },
  ];

  return (
    <>
      <Helmet>
        <title>The Flex | Manager Dashboard</title>
        <meta name="description" content="Flex Living Manager Dashboard - Manage property reviews, track performance, and gain insights across all your properties." />
      </Helmet>

      <div className="min-h-screen bg-background">
        <PublicHeader />

        <main>
          {/* Hero Section */}
          <section className="relative min-h-[60vh] flex items-center bg-gradient-to-b from-primary to-primary/90 text-primary-foreground overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </div>

            <div className="container relative z-10 py-20">
              <div className="max-w-3xl mx-auto text-center">
                <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 animate-fade-in">
                  Welcome to the<br />
                  <span className="text-accent">Flex Living</span> Manager Dashboard
                </h1>
                <p className="text-xl text-primary-foreground/80 mb-12 max-w-2xl mx-auto animate-slide-up">
                  Manage your properties, track guest reviews, and gain valuable insights 
                  to deliver exceptional guest experiences.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center animate-scale-in">
                  <Link to="/dashboard">
                    <Button variant="flex-accent" size="xl">
                      Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 bg-background">
            <div className="container">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-center mb-4">
                Powerful Management Tools
              </h2>
              <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
                Everything you need to manage reviews and improve property performance.
              </p>
              
              <div className="grid md:grid-cols-3 gap-8">
                {features.map((feature, index) => (
                  <Card 
                    key={feature.title} 
                    className="border-0 bg-secondary/50 hover:bg-secondary transition-colors animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <CardContent className="p-8 text-center">
                      <div className="h-14 w-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-6">
                        <feature.icon className="h-7 w-7 text-accent" />
                      </div>
                      <h3 className="font-display text-xl font-semibold mb-3">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </section>

          {/* CTA Section */}
          <section className="py-20 bg-primary text-primary-foreground">
            <div className="container text-center">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Ready to Get Started?
              </h2>
              <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
                Access your dashboard to manage reviews and track property performance.
              </p>
              <Link to="/dashboard">
                <Button variant="flex-accent" size="xl">
                  Open Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </section>
        </main>

        <PublicFooter />
      </div>
    </>
  );
}
