# Deployment Guide

This guide covers deploying the Accountability Tracker to Vercel with Supabase.

## Prerequisites

- A Vercel account
- A Supabase account (free tier is fine)
- Node.js 18+ installed locally

## Step 1: Set Up Supabase Database

### Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "Start your project"
3. Create a new organization (if you don't have one)
4. Click "New project"
5. Fill in:
   - **Name**: accountability-tracker (or your preferred name)
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: Choose closest to your users
   - **Pricing Plan**: Free

6. Wait for the database to be created (~2 minutes)

### Run the Database Schema

1. In your Supabase project, go to the **SQL Editor**
2. Click "New query"
3. Copy the entire content from `supabase/schema.sql` in this repo
4. Paste it into the SQL editor
5. Click "Run" or press Cmd/Ctrl + Enter
6. You should see: "Success. No rows returned"

This creates:
- `users` table
- `activities` table
- Indexes for performance
- Row Level Security policies (note: we're using service role key to bypass RLS)

### Get Your Supabase Credentials

1. In your Supabase project, go to **Settings** → **API**
2. You'll need three values:

**Project URL:**
```
https://xxxxxxxxxxxxx.supabase.co
```

**anon/public key:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**service_role key (secret):**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

⚠️ **IMPORTANT:** Never commit the service_role key to git! This key bypasses all security rules.

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)

1. Go to [https://vercel.com](https://vercel.com)
2. Click "Add New" → "Project"
3. Import your Git repository
4. Configure the project:
   - **Framework Preset**: Next.js (auto-detected)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

5. Add Environment Variables (click "Environment Variables"):

```bash
# Required: Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Required: JWT Secret for authentication
JWT_SECRET=your-super-secret-random-string-at-least-32-characters-long
```

**Generate a secure JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

6. Click "Deploy"
7. Wait for deployment to complete (~2-3 minutes)

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel

# Add environment variables
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add JWT_SECRET

# Redeploy with environment variables
vercel --prod
```

## Step 3: Configure Vercel Integration (Optional)

Vercel has first-class support for Supabase:

1. In Vercel dashboard, go to your project
2. Navigate to **Settings** → **Integrations**
3. Search for "Supabase"
4. Click "Add Integration"
5. Select your Supabase organization
6. Authorize the integration
7. Select the project to connect

This automatically:
- Syncs environment variables
- Sets up preview branch databases
- Enables Supabase Studio in Vercel dashboard

## Environment Variables Reference

### Required Variables

| Variable | Description | Where to find |
|----------|-------------|---------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | Supabase → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key | Supabase → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (secret!) | Supabase → Settings → API → service_role |
| `JWT_SECRET` | Secret for JWT signing | Generate with crypto.randomBytes |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (production/development) | Auto-set by Vercel |

## Step 4: Verify Deployment

1. Visit your Vercel deployment URL
2. Click "Get Started" to create an account
3. Register with a username and password
4. Log an activity
5. Check your Supabase dashboard:
   - Go to **Table Editor**
   - You should see your user in `users` table
   - And activity in `activities` table

## Step 5: Custom Domain (Optional)

1. In Vercel dashboard, go to your project
2. Navigate to **Settings** → **Domains**
3. Add your custom domain
4. Follow DNS configuration instructions
5. Wait for SSL certificate to be provisioned

## Troubleshooting

### "Missing Supabase environment variables" error

Make sure all required environment variables are set in Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Database connection errors

1. Check your Supabase project is not paused (free tier pauses after 7 days inactivity)
2. Verify the database schema was run successfully
3. Check the service role key is correct

### Build fails

1. Make sure all dependencies are in `package.json`
2. Check build logs for specific errors
3. Try building locally first: `npm run build`

### Authentication not working

1. Verify `JWT_SECRET` is set
2. Make sure it's the same across all deployments
3. Check browser console for errors

## Local Development with Supabase

Create a `.env.local` file in your project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
JWT_SECRET=your-local-development-secret
```

Then run:
```bash
npm install
npm run dev
```

## Database Backups

Supabase automatically backs up your database:
- **Free tier**: Daily backups, 7-day retention
- **Pro tier**: Daily backups, 30-day retention, point-in-time recovery

To manually backup:
1. Go to Supabase dashboard → **Database** → **Backups**
2. Click "Manual backup"

## Monitoring

### Supabase Dashboard

Monitor your database:
- **Database** → **Usage**: Check storage and queries
- **Database** → **Logs**: View query logs
- **Auth** → **Users**: See registered users (if using Supabase Auth)

### Vercel Analytics

Enable analytics in Vercel:
1. Go to your project → **Analytics**
2. Enable Web Analytics
3. View real-time traffic and performance

## Security Best Practices

1. ✅ **Never commit secrets to git**
   - `.env.local` is in `.gitignore`
   - Use Vercel environment variables

2. ✅ **Rotate secrets regularly**
   - Change `JWT_SECRET` periodically
   - Update in Vercel environment variables

3. ✅ **Use HTTPS only**
   - Vercel provides free SSL
   - Custom domains get automatic SSL

4. ✅ **Monitor for suspicious activity**
   - Check Supabase logs regularly
   - Set up alerts in Vercel

5. ✅ **Keep dependencies updated**
   ```bash
   npm audit
   npm update
   ```

## Cost Estimates

### Supabase Free Tier
- ✅ 500 MB database storage
- ✅ 1 GB file storage
- ✅ 2 GB bandwidth
- ✅ 50,000 monthly active users
- ✅ Sufficient for personal use and small projects

### Vercel Free Tier
- ✅ 100 GB bandwidth
- ✅ Unlimited deployments
- ✅ Automatic HTTPS
- ✅ Sufficient for hobby projects

Both are perfect for getting started at $0/month!

## Next Steps

- [ ] Set up custom domain
- [ ] Enable Vercel Analytics
- [ ] Configure email notifications (future feature)
- [ ] Set up monitoring and alerts
- [ ] Add more users and activities!

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review Supabase docs: https://supabase.com/docs
3. Review Vercel docs: https://vercel.com/docs
4. Open an issue on GitHub
