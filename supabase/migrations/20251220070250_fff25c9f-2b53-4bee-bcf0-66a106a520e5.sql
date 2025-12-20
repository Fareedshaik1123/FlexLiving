-- Add google_place_id column to properties table for Google Reviews integration
ALTER TABLE public.properties 
ADD COLUMN google_place_id TEXT;