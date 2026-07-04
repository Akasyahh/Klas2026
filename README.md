# Padlet-style Student Wall

A simple student wall for Vercel + Supabase.

## Setup

1. Create a Supabase project.
2. Run the SQL in `supabase-schema.sql`.
3. Create a Supabase Storage bucket named `student-photos`.
4. Set bucket to public.
5. Copy `.env.example` to `.env`.
6. Add your Supabase URL and anon key.
7. Run:

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Upload this folder to GitHub.
2. Import the GitHub repo in Vercel.
3. Add environment variables:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_ANON_KEY
4. Click Deploy.
