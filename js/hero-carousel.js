/**
 * Hero Section Background Carousel
 * Rotates between video and images every 7 seconds
 */

let currentMediaIndex = 0;
const ROTATION_INTERVAL = 7000; // 7 seconds

// Media sources: add your video and images here
const heroMedia = [
    { type: 'video', src: 'videos/your-video.mp4' },
    { type: 'image', src: 'images/hero1.jpg' },
    { type: 'image', src: 'images/hero2.jpg' },
    { type: 'image', src: 'images/hero3.jpg' }
];

function initHeroCarousel() {
    const heroVideo = document.getElementById('hero-video');
    const heroImages = document.querySelectorAll('.hero-img');
    
    if (!heroVideo || heroImages.length === 0) return;

    // Start carousel rotation
    setInterval(() => {
        rotateMedia(heroVideo, heroImages);
    }, ROTATION_INTERVAL);
}

function rotateMedia(videoElement, imageElements) {
    // Move to next media
    currentMediaIndex = (currentMediaIndex + 1) % heroMedia.length;
    
    const nextMedia = heroMedia[currentMediaIndex];
    
    if (nextMedia.type === 'video') {
        showVideo(videoElement, imageElements, nextMedia.src);
    } else {
        showImage(videoElement, imageElements, currentMediaIndex);
    }
}

function showVideo(videoElement, imageElements, videoSrc) {
    // Hide all images
    imageElements.forEach(img => {
        img.classList.remove('hero-img-active');
    });
    
    // Update video source if different
    const source = videoElement.querySelector('source');
    if (source.src !== videoSrc) {
        source.src = videoSrc;
        videoElement.load();
    }
    
    // Show video with fade in
    videoElement.classList.add('active');
    videoElement.play().catch(err => {
        console.log('Video play failed, falling back to image:', err);
        rotateMedia(videoElement, imageElements);
    });
}

function showImage(videoElement, imageElements, imageIndex) {
    // Hide video
    videoElement.classList.remove('active');
    videoElement.pause();
    
    // Show the current image with fade in
    imageElements.forEach((img, index) => {
        if (index === imageIndex - 1) { // -1 because first element is video
            img.classList.add('hero-img-active');
        } else {
            img.classList.remove('hero-img-active');
        }
    });
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initHeroCarousel);
