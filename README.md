# 3Town Assemblies of God Ministry Website

A modern, mobile-responsive website for Pastor Emmanuel Wealth's ministry with an easy-to-use admin dashboard for managing sermons, posts, and live streaming.

## 📋 Project Overview

This website includes:
- **Public Website** - Homepage with sermons, live streaming, and contact information
- **Admin Dashboard** - Simple interface for managing content (sermons, posts, live streams)
- **Sermon Management** - Upload and manage video and audio sermons
- **Posts & Updates** - Create updates with images
- **Live Streaming** - Schedule and broadcast live services
- **Responsive Design** - Works perfectly on mobile, tablet, and desktop

## 🚀 Features

### For Visitors
- Browse and watch/listen to sermons
- Join live services
- Learn about the pastor and ministry
- Contact form for inquiries
- Mobile-friendly interface

### For Admin (Pastor/Content Manager)
- Upload video and audio sermons
- Create posts/updates with images
- Start live streams with simple controls
- Dashboard with statistics
- Simple, non-technical interface

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Supabase (PostgreSQL Database + Storage)
- **Authentication**: Supabase Auth
- **Hosting**: Can be hosted on Netlify, Vercel, GitHub Pages, or any static hosting

## 📂 Project Structure

```
pewm/
├── index.html                 # Homepage
├── sermons.html              # Sermons page
├── live.html                 # Live streaming page
├── admin-login.html          # Admin login
├── admin-dashboard.html      # Admin panel
├── css/
│   ├── style.css            # Main styles (public pages)
│   └── admin.css            # Admin dashboard styles
├── js/
│   ├── config.js            # Supabase configuration
│   ├── main.js              # Homepage script
│   ├── sermons.js           # Sermons page script
│   ├── live.js              # Live streaming script
│   ├── admin-login.js       # Login script
│   └── admin-dashboard.js   # Dashboard script
├── assets/                   # (Create for images/files)
└── README.md                # This file
```

## 🔧 Setup Instructions

### Step 1: Create Supabase Project

1. Go to https://app.supabase.com
2. Click "Create new project"
3. Fill in details:
   - Project name: `3town-agf`
   - Password: Create a strong password
   - Region: Choose closest to your location
4. Wait for project to initialize

### Step 2: Set Up Database Tables

After your project is created, go to the SQL Editor and run these queries:

**Create Sermons Table:**
```sql
CREATE TABLE sermons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  speaker text DEFAULT 'Pastor Emmanuel Wealth',
  type text NOT NULL CHECK (type IN ('video', 'audio')),
  file_url text NOT NULL,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX idx_sermons_type ON sermons(type);
CREATE INDEX idx_sermons_date ON sermons(created_at DESC);
```

**Create Posts Table:**
```sql
CREATE TABLE posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  image_url text,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE INDEX idx_posts_date ON posts(created_at DESC);
```

**Create Live Streams Table:**
```sql
CREATE TABLE live_streams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'ended')),
  stream_url text,
  started_at timestamp,
  ended_at timestamp,
  created_at timestamp DEFAULT now()
);

CREATE INDEX idx_livestreams_status ON live_streams(status);
```

### Step 3: Set Up Storage Buckets

In Supabase Console, go to **Storage** and create these public buckets:

1. **sermons-video** (for video files)
2. **sermons-audio** (for audio files)
3. **posts-images** (for post images)

For each bucket:
- Click "Create bucket"
- Set as **Public** bucket
- Upload policies: Allow authenticated users to upload/delete

### Step 4: Set Up Authentication

1. Go to **Authentication** → **Providers**
2. Enable **Email** provider
3. Go to **Settings** → Disable "Email Confirmations" (for testing)
4. Go to **Policies** and enable Row Level Security (RLS)

### Step 5: Update Configuration

1. Open `js/config.js`
2. Replace these values with your Supabase credentials:

```javascript
const SUPABASE_URL = 'YOUR_PROJECT_URL';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
```

**How to get these values:**
- Go to Supabase Console
- Click **Settings** → **API**
- Copy the **Project URL** (for `SUPABASE_URL`)
- Copy the **anon public** key (for `SUPABASE_ANON_KEY`)

### Step 6: Create Admin Account

1. Go to your site's **admin-login.html**
2. Or use Supabase Console: **Authentication** → **Users** → **Add User**
3. Email: `pastor@3townagf.com`
4. Password: `Test1234!` (change after first login)

### Step 7: Load Supabase Library

Add this to the `<head>` section of each HTML file (before config.js):

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
```

The `config.js` file will automatically initialize the Supabase client.

### Step 8: Test the Website

1. Open `index.html` in your browser
2. Test public pages: Home, Sermons, Live
3. Go to `admin-login.html` and login with your credentials
4. Test uploading a sermon or creating a post

## 📱 Mobile Responsiveness

The website is fully responsive and works on:
- Desktop (1920px and above)
- Tablets (768px - 1024px)
- Mobile phones (320px - 768px)

All admin features are mobile-friendly with touch-optimized buttons and inputs.

## 🎨 Customization

### Change Church Information
Edit these values in `index.html` and `admin-dashboard.html`:
- Church name: "3Town Assemblies of God"
- Pastor name: "Pastor Emmanuel Wealth"
- Contact info, location, service times

### Change Colors
Edit the CSS variables in `css/style.css` (lines 8-22):
```css
--primary-color: #d4a574;      /* Gold accent color */
--secondary-color: #1e3a5f;    /* Dark blue */
/* etc. */
```

### Add Pastor Image
Replace `images/pastor.jpg` in the About section with your actual image.

## 🚀 Deployment

### Option 1: Netlify (Recommended)
1. Push your files to GitHub
2. Go to netlify.com
3. Connect your GitHub repo
4. Deploy (automatic on git push)

### Option 2: Vercel
1. Push to GitHub
2. Go to vercel.com
3. Import project
4. Deploy

### Option 3: Manual
- Upload files to any web hosting (GoDaddy, Bluehost, etc.)
- Make sure to keep the `js/config.js` file updated

## 📝 Admin Usage Guide

### Uploading Sermons
1. Go to Admin → Sermons
2. Click "Add New Sermon"
3. Fill in title, date, speaker
4. Select type (Video or Audio)
5. Upload file (drag & drop or click)
6. Click Save

### Creating Posts
1. Go to Admin → Posts
2. Click "Create Post"
3. Write title and content
4. Optionally add an image
5. Click Publish

### Going Live
1. Go to Admin → Go Live
2. Enter stream title
3. Click "Go Live"
4. Share the live page link with church members
5. Click "End Stream" when done

### Managing Settings
1. Go to Admin → Settings
2. Update church information
3. Configure streaming platform details
4. Click Save Settings

## 🔐 Security Notes

⚠️ **Important Security Practices:**

1. **Change Default Credentials** - Change the default admin password immediately
2. **Enable Email Verification** - In production, enable email confirmation in Supabase
3. **Row Level Security** - Enable RLS policies in Supabase to restrict data access
4. **Use HTTPS** - Always use HTTPS in production
5. **Backup Data** - Regularly backup your Supabase database
6. **Update Keys** - Never commit your actual Supabase keys to public repositories

## 📞 Support & Troubleshooting

### Sermons Not Appearing
- Check that files are uploaded to the correct storage bucket
- Verify the bucket is set to "Public"
- Check browser console for errors (F12)

### Login Not Working
- Ensure admin account exists in Supabase
- Clear browser cache and try again
- Check that `config.js` has correct Supabase credentials

### Live Stream Not Working
- Check that the stream URL is valid
- Ensure you're using a compatible streaming platform
- Test with another device/internet connection

### Files Not Uploading
- Check file size (videos max 100MB, images max 10MB)
- Verify storage bucket exists and is public
- Check browser storage quota

## 📚 Resources

- Supabase Docs: https://supabase.com/docs
- JavaScript MDN: https://developer.mozilla.org/en-US/docs/Web/JavaScript
- HTML5 Guide: https://developer.mozilla.org/en-US/docs/Web/Guide/HTML/HTML5
- CSS3 Guide: https://developer.mozilla.org/en-US/docs/Web/CSS

## 🎯 Future Enhancements

Potential features to add:
- [ ] Member login and personal dashboards
- [ ] Tithe/donation system integration
- [ ] Event calendar
- [ ] Prayer request system
- [ ] Sermon transcript search
- [ ] Sermon series management
- [ ] Multiple speaker support
- [ ] Email notifications
- [ ] Comments and discussions
- [ ] Push notifications

## 📄 License

This project is created for 3Town Assemblies of God ministry. Feel free to customize and use for your church.

## ✨ Credits

Created with ❤️ for Pastor Emmanuel Wealth and 3Town Assemblies of God (Rich Temple)

---

**Last Updated:** February 10, 2026
**Version:** 1.0.0
