# Kane Kashite - Trip Expense Management PWA

A Progressive Web App for managing trip expenses, tracking who borrowed or lent money during trips.

## Tech Stack

- **Nuxt 3** - Vue.js framework
- **Tailwind CSS** - Styling
- **Headless UI** - UI components
- **Supabase** - Database and backend
- **Pinia** - State management
- **PWA** - Progressive Web App capabilities

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Fill in your Supabase credentials:
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_ANON_KEY` - Your Supabase anonymous key

3. Set up the database:
   - Go to your Supabase project dashboard
   - Navigate to SQL Editor
   - Run the SQL script from `supabase-schema.sql` to create all required tables

4. Run the development server:
```bash
npm run dev
```

## Database Schema

The app requires the following Supabase tables:

- `users` - User information (name-based auth)
- `trips` - Trip/transaction records
- `trip_tags` - Tags associated with trips
- `trip_users` - Many-to-many relationship between trips and users with amounts
- `payments` - Payment history for trips

See `supabase-schema.sql` for the complete schema with indexes and triggers.

## Features

- **Name-based Authentication** - Simple login using just a name, stored in localStorage
- **Trip Management** - Create trips with title, description, tags, dates, and involved users
- **Balance Tracking** - See how much you've borrowed or lent across all trips
- **Active Transactions** - View trips with upcoming due dates
- **Payment History** - Track all payments made for each trip
- **User Search** - Search and add users to trips with pagination
- **Trip Details** - View full trip information, edit (if leader), or make payments

## Deployment to Netlify

1. **Prepare your repository:**
   - Push your code to GitHub/GitLab/Bitbucket
   - Make sure `.env` is in `.gitignore` (it should be)

2. **Set up Netlify:**
   - Go to [Netlify](https://www.netlify.com/)
   - Click "Add new site" → "Import an existing project"
   - Connect your repository

3. **Configure build settings:**
   - Build command: `npm run generate`
   - Publish directory: `.output/public`
   - These are already configured in `netlify.toml`

4. **Set environment variables:**
   - In Netlify dashboard, go to Site settings → Environment variables
   - Add:
     - `SUPABASE_URL` - Your Supabase project URL
     - `SUPABASE_ANON_KEY` - Your Supabase anonymous key

5. **Deploy:**
   - Netlify will automatically build and deploy your site
   - Your PWA will be available at your Netlify URL

## PWA Icons

To add PWA icons, create the following files in the `public` directory:
- `pwa-192x192.png` (192x192 pixels)
- `pwa-512x512.png` (512x512 pixels)

Then update `nuxt.config.ts` to include them in the PWA manifest.

