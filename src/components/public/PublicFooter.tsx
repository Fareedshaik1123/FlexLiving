import { Link } from "react-router-dom";

export function PublicFooter() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container py-16">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-accent flex items-center justify-center">
                <span className="font-display font-bold text-accent-foreground text-xl">F</span>
              </div>
              <span className="font-display text-xl font-semibold">The Flex</span>
            </Link>
            <p className="text-sm text-primary-foreground/70 leading-relaxed">
              Beautifully designed apartments in top locations. Stay for days, weeks, or months.
            </p>
          </div>

          {/* Locations */}
          <div>
            <h3 className="font-display font-semibold mb-4">Locations</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><Link to="/properties" className="hover:text-primary-foreground transition-colors">London, UK</Link></li>
              <li><Link to="/properties" className="hover:text-primary-foreground transition-colors">Paris, France</Link></li>
              <li><Link to="/properties" className="hover:text-primary-foreground transition-colors">Lisbon, Portugal</Link></li>
              <li><Link to="/properties" className="hover:text-primary-foreground transition-colors">Algiers, Algeria</Link></li>
            </ul>
          </div>

          {/* For Landlords */}
          <div>
            <h3 className="font-display font-semibold mb-4">For Landlords</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><a href="#" className="hover:text-primary-foreground transition-colors">Partner With Us</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">Property Management</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">List Your Property</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              <li><a href="#" className="hover:text-primary-foreground transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-primary-foreground transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-primary-foreground/60">
            © {new Date().getFullYear()} The Flex. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-primary-foreground/60">
            <a href="#" className="hover:text-primary-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-primary-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-primary-foreground transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
