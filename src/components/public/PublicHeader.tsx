import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const navigation = [
  { name: "Home", href: "/" },
];

interface PublicHeaderProps {
  variant?: "light" | "dark";
}

export function PublicHeader({ variant = "dark" }: PublicHeaderProps) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDark = variant === "dark";

  return (
    <header className={cn(
      "sticky top-0 z-50 transition-colors",
      isDark ? "bg-primary text-primary-foreground" : "bg-background/95 backdrop-blur text-foreground border-b"
    )}>
      {/* Top Banner */}
      {isDark && (
        <div className="border-b border-primary-foreground/10">
          <div className="container flex items-center justify-center h-10 text-sm">
            <span className="text-primary-foreground/90">
              Flex Living is now The Flex!
            </span>
          </div>
        </div>
      )}

      {/* Main Header */}
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-3">
          <div className={cn(
            "h-9 w-9 rounded-lg flex items-center justify-center",
            isDark ? "bg-accent" : "bg-primary"
          )}>
            <span className={cn(
              "font-display font-bold text-lg",
              isDark ? "text-accent-foreground" : "text-primary-foreground"
            )}>F</span>
          </div>
          <span className="font-display text-xl font-semibold">
            The Flex
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "text-sm font-medium transition-colors hover:opacity-80",
                location.pathname === item.href && "font-semibold"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* CTA Button */}
        <div className="hidden md:flex items-center gap-4">
          <Link to="/dashboard">
            <Button variant={isDark ? "flex-outline" : "outline"} size="sm" className={cn(
              isDark && "border-primary-foreground/50 text-primary-foreground hover:bg-primary-foreground/10"
            )}>
              Manager Login
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className={cn(
          "md:hidden py-4 px-4 space-y-1 animate-fade-in",
          isDark ? "border-t border-primary-foreground/10" : "border-t"
        )}>
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-3 rounded-lg text-sm font-medium transition-colors hover:bg-accent/10"
            >
              {item.name}
            </Link>
          ))}
          <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
            <Button variant="outline" className="w-full mt-4">
              Manager Login
            </Button>
          </Link>
        </nav>
      )}
    </header>
  );
}
