# Hero Background Image & Video Guide

## New Feature: Video + Image Carousel
The hero section now supports a rotating carousel of videos and images that switch every 7 seconds!

## How to Add Your Video and Images

### Step 1: Add Your Files
1. **Video**: Place your video file in the `videos/` folder
   - Example filename: `your-video.mp4`
   - Supported formats: MP4, WebM, Ogg
   - Recommended duration: 3-10 seconds (loops continuously)
   - Recommended size: 1920x1080px

2. **Images**: Place your images in the `images/` folder
   - Example filenames: `hero1.jpg`, `hero2.jpg`, `hero3.jpg`
   - Supported formats: JPG, PNG, WebP
   - Recommended size: 1920x1080px

### Step 2: Update the Carousel List
Edit `js/hero-carousel.js` and find this section (around line 11):

```javascript
const heroMedia = [
    { type: 'video', src: 'videos/your-video.mp4' },
    { type: 'image', src: 'images/hero1.jpg' },
    { type: 'image', src: 'images/hero2.jpg' },
    { type: 'image', src: 'images/hero3.jpg' }
];
```

**Replace with your actual filenames:**
```javascript
const heroMedia = [
    { type: 'video', src: 'videos/worship-video.mp4' },
    { type: 'image', src: 'images/worship.jpg' },
    { type: 'image', src: 'images/congregation.jpg' },
    { type: 'image', src: 'images/prayer.jpg' }
];
```

### Step 3: Update HTML Image Tags (Optional)
If you want specific initial images, edit `index.html` hero section (around line 41):

```html
<img class="hero-img hero-img-active" src="images/hero1.jpg" alt="Background 1">
<img class="hero-img" src="images/hero2.jpg" alt="Background 2">
<img class="hero-img" src="images/hero3.jpg" alt="Background 3">
```

## Customize Rotation Speed
To change the rotation interval from 7 seconds to something else:

1. Open `js/hero-carousel.js`
2. Find line 7: `const ROTATION_INTERVAL = 7000;` (7000 milliseconds = 7 seconds)
3. Change to your desired interval:
   - 5 seconds: `5000`
   - 10 seconds: `10000`
   - 15 seconds: `15000`

## Adding or Removing Media
To add more items to the carousel, add more entries to the `heroMedia` array:

```javascript
const heroMedia = [
    { type: 'video', src: 'videos/worship-video.mp4' },
    { type: 'image', src: 'images/worship.jpg' },
    { type: 'image', src: 'images/congregation.jpg' },
    { type: 'image', src: 'images/prayer.jpg' },
    { type: 'image', src: 'images/baptism.jpg' },     // New image
    { type: 'video', src: 'videos/testimony.mp4' }    // New video
];
```

## Tips for Best Results
✅ Use high-quality video/images (1920x1080px minimum)
✅ Keep video file sizes small (under 5MB) for fast loading
✅ Use videos with worship, congregation, or sermon content
✅ Ensure text remains readable with the dark overlay
✅ Test on mobile devices - videos should still display properly
✅ Use consistent aspect ratios (16:9 is recommended)

## How It Works
The carousel automatically rotates through your media list every 7 seconds with smooth fade transitions. If a video fails to play, it automatically falls back to images.

## Current Setup Files
- **HTML**: `index.html` (lines 35-51)
- **CSS**: `css/style.css` (lines 222-310)
- **JavaScript**: `js/hero-carousel.js` (handles rotation logic)

## Troubleshooting

**Video not playing?**
- Ensure video format is supported (MP4 works best)
- Check file path is correct in hero-carousel.js
- Check browser console (F12) for error messages

**Images not showing?**
- Verify image file names match exactly in the array
- Check images exist in the `images/` folder
- Clear browser cache (Ctrl+Shift+R)

**Carousel not rotating?**
- Check browser console for JavaScript errors
- Verify hero-carousel.js is loaded in index.html
- Make sure files are in correct folders

---

**Last Updated**: February 2026

