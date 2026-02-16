-- Add new fields to projects table for enhanced submission features

ALTER TABLE projects 
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS story TEXT,
  ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS app_store_link TEXT,
  ADD COLUMN IF NOT EXISTS website_link TEXT;

-- Migrate existing image_url data to images array
UPDATE projects 
SET images = ARRAY[image_url]
WHERE image_url IS NOT NULL 
  AND image_url != '' 
  AND (images IS NULL OR array_length(images, 1) IS NULL);

-- Add index for published projects query performance
CREATE INDEX IF NOT EXISTS idx_projects_published ON projects(is_published, created_at DESC);

-- Update RLS policies to handle published/unpublished projects

-- Drop old select policy names if they exist
DROP POLICY IF EXISTS "Projects are viewable by everyone" ON projects;
DROP POLICY IF EXISTS "Published projects are viewable by everyone" ON projects;
DROP POLICY IF EXISTS "Users can view their own unpublished projects" ON projects;

-- New policy: Everyone can view published projects
CREATE POLICY "Published projects are viewable by everyone"
  ON projects FOR SELECT
  USING (is_published = true);

-- New policy: Users can view their own unpublished projects
CREATE POLICY "Users can view their own unpublished projects"
  ON projects FOR SELECT
  USING (auth.uid() = user_id);
