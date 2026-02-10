# Hero Background Image Guide

## Current Background Image
The hero section is now using a beautiful worship/church background image from Unsplash.

## How to Change the Background Image

### Option 1: Use a Different Free Image (Easiest)
Edit `css/style.css` and look for the `.hero` rule (around line 222). Change the image URL:

```css
.hero {
    background: linear-gradient(135deg, rgba(30, 58, 95, 0.75) 0%, rgba(42, 90, 143, 0.75) 100%),
                url('YOUR_IMAGE_URL_HERE') center/cover no-repeat;
    /* rest of styles... */
}
```

### Recommended Free Image Sources:
- **Unsplash**: https://unsplash.com (search "church", "worship", "congregation")
- **Pexels**: https://pexels.com (search "church" or "people worshiping")
- **Pixabay**: https://pixabay.com (search "worship" or "church")

### Popular Church/Worship Images:
1. **Worship Service**: https://images.unsplash.com/photo-1529737331897-d3c0f4e62f23?w=1200&h=600&fit=crop
2. **Congregation**: https://images.unsplash.com/photo-1506435773649-6f3db1b912de?w=1200&h=600&fit=crop
3. **Praise & Worship**: https://images.unsplash.com/photo-1511379938547-c1f69b13d835?w=1200&h=600&fit=crop
4. **Hands Raised**: https://images.unsplash.com/photo-1490149494822-8dd511c5a7b6?w=1200&h=600&fit=crop
5. **Church Interior**: https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=600&fit=crop

### Option 2: Upload Your Own Image
1. Save your image to the `images/` folder
2. Name it something like `hero-bg.jpg`
3. Update the CSS:
```css
background: linear-gradient(135deg, rgba(30, 58, 95, 0.75) 0%, rgba(42, 90, 143, 0.75) 100%),
            url('../images/hero-bg.jpg') center/cover no-repeat;
```

### Option 3: Use a Local Image Path
If hosting locally with your own images:
```css
background: linear-gradient(135deg, rgba(30, 58, 95, 0.75) 0%, rgba(42, 90, 143, 0.75) 100%),
            url('./images/your-image.jpg') center/cover no-repeat;
```

## Understanding the CSS:
- **`linear-gradient(...)`** - Creates a dark overlay so text is readable
- **`rgba(30, 58, 95, 0.75)`** - Dark blue color with 75% opacity
- **`url(...)`** - The background image
- **`center/cover`** - Centers the image and covers the entire area
- **`no-repeat`** - Prevents image tiling

## Tips for Best Results:
✅ Use images with high resolution (at least 1200x600px)
✅ Prefer images with darker areas (easier to read white text)
✅ Church/worship themed images work best
✅ Avoid busy patterns that distract from text
✅ Test on mobile devices - images should still look good

## Testing
After changing the image URL:
1. Save the CSS file
2. Refresh your browser (Ctrl+Shift+R for hard refresh)
3. Check on mobile devices too!

---

**Current Image**: Unsplash - Worship Hands (High quality, perfect for ministry)
