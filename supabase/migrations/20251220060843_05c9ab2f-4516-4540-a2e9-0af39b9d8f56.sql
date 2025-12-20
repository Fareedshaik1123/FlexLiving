-- Create table to store properties
CREATE TABLE public.properties (
  id SERIAL PRIMARY KEY,
  hostaway_id INTEGER UNIQUE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table to store reviews from Hostaway
CREATE TABLE public.reviews (
  id SERIAL PRIMARY KEY,
  hostaway_id INTEGER UNIQUE,
  property_id INTEGER REFERENCES public.properties(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'guest-to-host',
  status TEXT NOT NULL DEFAULT 'published',
  rating INTEGER,
  public_review TEXT NOT NULL,
  private_review TEXT,
  guest_name TEXT NOT NULL,
  listing_name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'direct',
  submitted_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_approved_for_website BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create table to store review categories
CREATE TABLE public.review_categories (
  id SERIAL PRIMARY KEY,
  review_id INTEGER REFERENCES public.reviews(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  rating INTEGER NOT NULL,
  UNIQUE(review_id, category)
);

-- Enable RLS on all tables
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_categories ENABLE ROW LEVEL SECURITY;

-- Properties are publicly readable (for the public website)
CREATE POLICY "Properties are publicly readable"
ON public.properties
FOR SELECT
TO anon, authenticated
USING (true);

-- Reviews are publicly readable (for approved reviews on website)
CREATE POLICY "Reviews are publicly readable"
ON public.reviews
FOR SELECT
TO anon, authenticated
USING (true);

-- Review categories are publicly readable
CREATE POLICY "Review categories are publicly readable"
ON public.review_categories
FOR SELECT
TO anon, authenticated
USING (true);

-- Only authenticated users can update reviews (for approval workflow)
CREATE POLICY "Authenticated users can update reviews"
ON public.reviews
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Only authenticated users can insert reviews (for sync)
CREATE POLICY "Authenticated users can insert reviews"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Only authenticated users can insert properties
CREATE POLICY "Authenticated users can insert properties"
ON public.properties
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Only authenticated users can update properties
CREATE POLICY "Authenticated users can update properties"
ON public.properties
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- Only authenticated users can insert review categories
CREATE POLICY "Authenticated users can insert review categories"
ON public.review_categories
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for better query performance
CREATE INDEX idx_reviews_property_id ON public.reviews(property_id);
CREATE INDEX idx_reviews_is_approved ON public.reviews(is_approved_for_website);
CREATE INDEX idx_reviews_submitted_at ON public.reviews(submitted_at DESC);
CREATE INDEX idx_review_categories_review_id ON public.review_categories(review_id);