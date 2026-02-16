# Supabase Setup Instructions for VibeLab

Follow these steps to set up authentication and database functionality for VibeLab.

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Click "New Project"
3. Fill in the details:
   - **Project name**: VibeLab (or any name you prefer)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Choose the closest to your users
4. Click "Create new project" and wait ~2 minutes for setup

## 2. Get Your API Credentials

1. In your Supabase project dashboard, click **Settings** (gear icon in sidebar)
2. Click **API** in the settings menu
3. You'll see two values under "Project API keys":
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public key**: A long string starting with `eyJ...`

## 3. Add Credentials to Your Project

1. In your project root, create a file called `.env.local`
2. Add the following (replace with your actual values):

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

3. **Important**: `.env.local` is already in `.gitignore` and won't be committed to git

## 4. Set Up Database Schema

1. In Supabase dashboard, click **SQL Editor** in the sidebar  
2. Click "New Query"
3. Copy and paste this SQL code:

\`\`\`sql
-- Create profiles table for user metadata
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create products table
CREATE TABLE products (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL CHECK (char_length(title) <= 50),
  description TEXT NOT NULL CHECK (char_length(description) <= 300),
  link TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Profiles: Anyone can view, users can update their own
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Products: Anyone can view, authenticated users can create
CREATE POLICY "Products are viewable by everyone"
  ON products FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create products"
  ON products FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own products"
  ON products FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own products"
  ON products FOR DELETE USING (auth.uid() = user_id);

-- Create a function to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
\`\`\`

4. Click **Run** (or press Cmd/Ctrl + Enter)
5. You should see "Success. No rows returned"

## 5. Set Up Storage (Optional - for image uploads)

1. In Supabase dashboard, click **Storage** in sidebar
2. Click "Create a new bucket"
3. Name it `product-images`
4. Make it **Public** bucket
5. Click **Create bucket**

### Set Storage Policies:

1. Click the `product-images` bucket
2. Click **Policies** tab
3. Click "New Policy"
4. Select "For full customization, create a policy from scratch"
5. Add this policy for uploads:

```sql
CREATE POLICY "Authenticated users can upload images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images');
```

6. Add another policy for public reads:

```sql
CREATE POLICY "Public images are viewable by everyone"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'product-images');
```

## 6. Restart Your Dev Server

After creating `.env.local`, restart the development server:

```bash
# Stop the server (Ctrl + C)
npm run dev
```

## 7. Test Authentication

1. Open http://localhost:5173
2. You should see the site load without errors
3. Try creating an account with the "Share Project" button (once auth is integrated)

## Troubleshooting

**"Invalid API Key" error:**
- Check that you copied the **anon** key (not the service_role key)
- Ensure no extra spaces in `.env.local`
- Restart dev server

**Database errors:**
- Verify all SQL ran successfully in SQL Editor
- Check Supabase project isn't paused (free tier auto-pauses after inactivity)

**Can't sign up:**
- Check Supabase **Authentication** > **Providers** has Email enabled
- Check **Authentication** > **Email Templates** for confirmation settings
