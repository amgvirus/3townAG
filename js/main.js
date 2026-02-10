// Main Page JavaScript

// Initialize mobile menu
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!hamburger) return;
    
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
    
    // Close menu when link is clicked
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

// Load featured sermons on homepage
async function loadFeaturedSermons() {
    const container = document.getElementById('featured-sermons');
    if (!container) return;
    
    try {
        const { data, error } = await fetchSermons('all', 6);
        
        if (error) {
            container.innerHTML = '<p class="loading-message">Unable to load sermons</p>';
            return;
        }
        
        if (data.length === 0) {
            container.innerHTML = '<p class="loading-message">No sermons available yet</p>';
            updateStats(0);
            return;
        }
        
        container.innerHTML = '';
        data.forEach(sermon => {
            const card = createSermonCard(sermon);
            container.appendChild(card);
        });
        
        // Update stats
        updateStats(data.length);
    } catch (error) {
        console.error('Error loading featured sermons:', error);
        container.innerHTML = '<p class="loading-message">Error loading sermons</p>';
    }
}

// Create sermon card element
function createSermonCard(sermon) {
    const card = document.createElement('div');
    card.className = 'sermon-card';
    
    const date = new Date(sermon.created_at);
    const dateStr = formatDate(sermon.created_at);
    
    card.innerHTML = `
        <div class="sermon-thumbnail">
            ${sermon.type === 'video' ? 
                '<i class="fas fa-play"></i>' : 
                '<i class="fas fa-headphones"></i>'}
        </div>
        <div class="sermon-content">
            <h3 class="sermon-title">${sermon.title}</h3>
            <div class="sermon-meta">
                <span><i class="fas fa-calendar"></i> ${dateStr}</span>
                <span><i class="fas fa-user"></i> ${sermon.speaker || 'Pastor'}</span>
            </div>
            <p class="sermon-description">${sermon.description || 'Click to listen or watch'}</p>
            <span class="sermon-type">${sermon.type === 'video' ? '🎬 Video' : '🎧 Audio'}</span>
        </div>
    `;
    
    card.addEventListener('click', () => openSermonModal(sermon));
    
    return card;
}

// Open sermon modal
function openSermonModal(sermon) {
    const modal = document.getElementById('sermon-modal');
    if (!modal) {
        alert('Sermon: ' + sermon.title + '\n\n' + sermon.description);
        return;
    }
    
    const playerDiv = document.getElementById('sermon-player');
    playerDiv.innerHTML = '';
    
    if (sermon.type === 'video') {
        playerDiv.innerHTML = `<video controls style="width: 100%; border-radius: 8px;">
            <source src="${sermon.file_url}" type="video/mp4">
            Your browser does not support the video tag.
        </video>`;
    } else {
        playerDiv.innerHTML = `<audio controls style="width: 100%; margin-bottom: 20px;">
            <source src="${sermon.file_url}" type="audio/mpeg">
            Your browser does not support the audio element.
        </audio>`;
    }
    
    document.getElementById('modal-title').textContent = sermon.title;
    document.getElementById('modal-date').innerHTML = `
        <i class="fas fa-calendar"></i> ${formatDate(sermon.created_at)} | 
        <i class="fas fa-user"></i> ${sermon.speaker || 'Pastor'}
    `;
    document.getElementById('modal-description').textContent = sermon.description || 'No description';
    
    modal.classList.add('show');
}

// Close modal
function closeModal() {
    const modal = document.getElementById('sermon-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Update statistics
async function updateStats(sermonCount) {
    const statElement = document.getElementById('stat-sermons');
    if (statElement) {
        statElement.textContent = sermonCount;
    }
}

// Handle contact form submission
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = form.querySelector('input[type="text"]').value;
        const email = form.querySelector('input[type="email"]').value;
        const message = form.querySelector('textarea').value;
        
        // In a real application, you would send this to your backend
        console.log('Contact form submitted:', { name, email, message });
        
        // Show success message
        showToast('Message sent! We will get back to you soon.', 'success');
        form.reset();
    });
}

// Smooth scroll for navigation
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Add scroll animation for elements
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.sermon-card, .stat-box, .info-box').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.5s, transform 0.5s';
        observer.observe(el);
    });
}

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Supabase
    supabaseClient = await initSupabase();
    
    initMobileMenu();
    loadFeaturedSermons();
    initContactForm();
    initSmoothScroll();
    initScrollAnimations();
    
    // Set current year in footer
    const year = new Date().getFullYear();
    document.querySelectorAll('.footer-bottom p').forEach(el => {
        if (el.textContent.includes('2026')) {
            el.textContent = el.textContent.replace('2026', year);
        }
    });
});

// Modal close handlers
const modal = document.getElementById('sermon-modal');
if (modal) {
    const closeBtn = modal.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
}
