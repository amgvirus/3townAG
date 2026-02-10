// Admin Dashboard JavaScript

// Global state
let adminUsers = [];
let currentAdminUser = null;
let currentSection = 'dashboard';

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Supabase first
    supabaseClient = await initSupabase();
    console.log('Supabase client ready:', supabaseClient !== null);
    
    // Check if in demo mode or check authentication
    const isDemo = localStorage.getItem('demo_mode') === 'true';
    const adminUser = localStorage.getItem('admin_user');
    
    if (!isDemo && !adminUser) {
        // Check Supabase authentication
        const isAuth = await isAuthenticated();
        if (!isAuth) {
            window.location.href = 'admin-login.html';
            return;
        }
    }
    
    // Get current user
    currentAdminUser = await getCurrentUser();
    if (currentAdminUser) {
        document.getElementById('user-name').textContent = 
            currentAdminUser.email || 'Pastor Emmanuel';
    }
    
    // Setup sidebar navigation
    setupNavigation();
    
    // Setup all features
    setupSermonForm();
    setupPostForm();
    setupLiveFeature();
    setupSettingsForm();
    setupLogout();
    
    // Load initial data
    loadDashboardStats();
    loadSermons();
    loadPosts();
    
    // Load settings
    loadSettings();
});

// ===== NAVIGATION =====
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');
    const toggleBtn = document.getElementById('toggle-sidebar');
    const sidebar = document.querySelector('.sidebar');
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            const sectionId = link.getAttribute('data-section');
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show/hide sections
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');
            
            currentSection = sectionId;
            
            // Close sidebar on mobile
            if (toggleBtn && sidebar) {
                sidebar.classList.remove('open');
            }
        });
    });
    
    // Toggle sidebar on mobile
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
}

// ===== DASHBOARD =====
async function loadDashboardStats() {
    try {
        // Fetch all data for stats
        const { data: sermons } = await fetchSermons('all', 1000);
        const { data: posts } = await fetchPosts(1000);
        
        // Update stats
        const videoCount = sermons.filter(s => s.type === 'video').length;
        const audioCount = sermons.filter(s => s.type === 'audio').length;
        
        document.getElementById('stat-video-count').textContent = videoCount;
        document.getElementById('stat-audio-count').textContent = audioCount;
        document.getElementById('stat-posts-count').textContent = posts.length || 0;
        
        // Load recent activity
        loadRecentActivity(sermons, posts);
    } catch (error) {
        console.error('Error loading dashboard stats:', error);
    }
}

function loadRecentActivity(sermons, posts) {
    const activityList = document.getElementById('activity-list');
    if (!activityList) return;
    
    const activities = [];
    
    sermons.forEach(sermon => {
        activities.push({
            type: 'sermon',
            title: sermon.title,
            date: sermon.created_at
        });
    });
    
    posts.forEach(post => {
        activities.push({
            type: 'post',
            title: post.title,
            date: post.created_at
        });
    });
    
    // Sort by date descending
    activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Show last 5 activities
    activityList.innerHTML = '';
    activities.slice(0, 5).forEach(activity => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.innerHTML = `
            <strong>${activity.type === 'sermon' ? '🎬' : '📝'} ${activity.title}</strong>
            <div class="activity-time">${timeAgo(activity.date)}</div>
        `;
        activityList.appendChild(item);
    });
    
    if (activities.length === 0) {
        activityList.innerHTML = '<p class="empty-message">No recent activity</p>';
    }
}

// ===== SERMON MANAGEMENT =====
function setupSermonForm() {
    const addBtn = document.getElementById('btn-add-sermon');
    const form = document.getElementById('sermon-form');
    const cancelBtn = document.getElementById('cancel-sermon');
    const fileInput = document.getElementById('sermon-file');
    
    if (!addBtn) return;
    
    // Show form
    addBtn.addEventListener('click', () => {
        form.style.display = 'block';
        addBtn.style.display = 'none';
        document.getElementById('sermons-list').style.display = 'none';
    });
    
    // Cancel form
    cancelBtn.addEventListener('click', () => {
        form.reset();
        form.style.display = 'none';
        addBtn.style.display = 'inline-block';
        document.getElementById('sermons-list').style.display = 'block';
    });
    
    // Drag and drop
    const fileBox = form.querySelector('.file-upload-box');
    if (fileBox) {
        fileBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileBox.style.borderColor = 'var(--primary-color)';
        });
        
        fileBox.addEventListener('dragleave', () => {
            fileBox.style.borderColor = 'var(--border-color)';
        });
        
        fileBox.addEventListener('drop', (e) => {
            e.preventDefault();
            fileBox.style.borderColor = 'var(--border-color)';
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                updateFileName(fileInput);
            }
        });
        
        fileBox.addEventListener('click', () => fileInput.click());
    }
    
    fileInput.addEventListener('change', updateFileName);
    
    // Submit form
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('sermon-title').value.trim();
        const description = document.getElementById('sermon-description').value.trim();
        const date = document.getElementById('sermon-date').value;
        const speaker = document.getElementById('sermon-speaker').value.trim() || 'Pastor Emmanuel Wealth';
        const category = document.getElementById('sermon-category').value;
        const file = fileInput.files[0];
        
        if (!title || !category || !file) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        if (file.size > 100 * 1024 * 1024) { // 100MB limit
            showToast('File size exceeds 100MB limit', 'error');
            return;
        }
        
        // Upload file
        const fileName = `${Date.now()}_${file.name}`;
        const bucket = category === 'video' ? 'sermons-video' : 'sermons-audio';
        
        showToast('Uploading file...', 'info');
        const { data: uploadData, error: uploadError } = await uploadFile(bucket, file, fileName);
        
        if (uploadError) {
            showToast('Error uploading file: ' + uploadError, 'error');
            return;
        }
        
        // Get public URL
        const { publicUrl, error: urlError } = await getPublicUrl(bucket, fileName);
        
        if (urlError) {
            showToast('Error getting file URL: ' + urlError, 'error');
            return;
        }
        
        // Create sermon record
        const { data: sermon, error: dbError } = await addSermon({
            title,
            description,
            speaker,
            type: category,
            file_url: publicUrl,
            created_at: new Date().toISOString()
        });
        
        if (dbError) {
            showToast('Error saving sermon: ' + dbError, 'error');
            return;
        }
        
        showToast('Sermon uploaded successfully! 🎉', 'success');
        form.reset();
        form.style.display = 'none';
        addBtn.style.display = 'inline-block';
        document.getElementById('sermons-list').style.display = 'block';
        loadSermons();
    });
}

function updateFileName(input) {
    const box = input.closest('.file-upload-box');
    if (!box) return;
    
    const fileName = input.files[0]?.name || '';
    const info = box.querySelector('.file-upload-info p');
    if (info) {
        info.textContent = fileName || 'Click to upload or drag and drop';
    }
}

async function loadSermons() {
    const list = document.getElementById('sermons-list');
    if (!list) return;
    
    try {
        const { data, error } = await fetchSermons('all', 1000);
        
        if (error) {
            list.innerHTML = '<p class="empty-message">Error loading sermons</p>';
            return;
        }
        
        list.innerHTML = '';
        
        if (data.length === 0) {
            list.innerHTML = '<p class="empty-message">No sermons yet. Start by uploading your first sermon!</p>';
            return;
        }
        
        data.forEach(sermon => {
            const item = document.createElement('div');
            item.className = 'sermon-item';
            item.innerHTML = `
                <div class="item-thumbnail">
                    ${sermon.type === 'video' ? '<i class="fas fa-video"></i>' : '<i class="fas fa-microphone"></i>'}
                </div>
                <div class="item-details">
                    <h3>${sermon.title}</h3>
                    <p>${sermon.description || 'No description'}</p>
                    <div class="item-meta">
                        <span>📅 ${formatDate(sermon.created_at)}</span>
                        <span>🎤 ${sermon.speaker}</span>
                        <span>${sermon.type === 'video' ? '🎬 Video' : '🎧 Audio'}</span>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="viewSermon('${sermon.id}')">View</button>
                    <button class="btn btn-danger btn-sm" onclick="deleteSermonItem('${sermon.id}')">Delete</button>
                </div>
            `;
            list.appendChild(item);
        });
    } catch (error) {
        console.error('Error loading sermons:', error);
        list.innerHTML = '<p class="empty-message">Error loading sermons</p>';
    }
}

async function deleteSermonItem(id) {
    if (confirm('Are you sure you want to delete this sermon?')) {
        const success = await deleteSermon(id);
        if (success) {
            showToast('Sermon deleted successfully', 'success');
            loadSermons();
        } else {
            showToast('Error deleting sermon', 'error');
        }
    }
}

function viewSermon(id) {
    showToast('Opening sermon...', 'info');
    // In a real app, you would open a modal or player
}

// ===== POST MANAGEMENT =====
function setupPostForm() {
    const addBtn = document.getElementById('btn-add-post');
    const form = document.getElementById('post-form');
    const cancelBtn = document.getElementById('cancel-post');
    const imageInput = document.getElementById('post-image');
    
    if (!addBtn) return;
    
    // Show form
    addBtn.addEventListener('click', () => {
        form.style.display = 'block';
        addBtn.style.display = 'none';
        document.getElementById('posts-list').style.display = 'none';
    });
    
    // Cancel form
    cancelBtn.addEventListener('click', () => {
        form.reset();
        form.style.display = 'none';
        addBtn.style.display = 'inline-block';
        document.getElementById('posts-list').style.display = 'block';
    });
    
    // Drag and drop for image
    const imageBox = form.querySelector('.file-upload-box');
    if (imageBox) {
        imageBox.addEventListener('dragover', (e) => {
            e.preventDefault();
            imageBox.style.borderColor = 'var(--primary-color)';
        });
        
        imageBox.addEventListener('dragleave', () => {
            imageBox.style.borderColor = 'var(--border-color)';
        });
        
        imageBox.addEventListener('drop', (e) => {
            e.preventDefault();
            imageBox.style.borderColor = 'var(--border-color)';
            if (e.dataTransfer.files.length) {
                imageInput.files = e.dataTransfer.files;
                updateFileName(imageInput);
            }
        });
        
        imageBox.addEventListener('click', () => imageInput.click());
    }
    
    imageInput.addEventListener('change', updateFileName);
    
    // Submit form
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('post-title').value.trim();
        const content = document.getElementById('post-content').value.trim();
        const imageFile = imageInput.files[0];
        
        if (!title || !content) {
            showToast('Please fill in all required fields', 'error');
            return;
        }
        
        let imageUrl = '';
        
        // Upload image if provided
        if (imageFile) {
            if (imageFile.size > 10 * 1024 * 1024) { // 10MB limit
                showToast('Image size exceeds 10MB limit', 'error');
                return;
            }
            
            const fileName = `${Date.now()}_${imageFile.name}`;
            const { data, error } = await uploadFile('posts-images', imageFile, fileName);
            
            if (error) {
                showToast('Error uploading image: ' + error, 'error');
                return;
            }
            
            const { publicUrl, error: urlError } = await getPublicUrl('posts-images', fileName);
            if (urlError) {
                showToast('Error getting image URL: ' + urlError, 'error');
                return;
            }
            
            imageUrl = publicUrl;
        }
        
        // Create post record
        const { data: post, error: dbError } = await addPost({
            title,
            content,
            image_url: imageUrl,
            created_at: new Date().toISOString()
        });
        
        if (dbError) {
            showToast('Error publishing post: ' + dbError, 'error');
            return;
        }
        
        showToast('Post published successfully! 🎉', 'success');
        form.reset();
        form.style.display = 'none';
        addBtn.style.display = 'inline-block';
        document.getElementById('posts-list').style.display = 'block';
        loadPosts();
    });
}

async function loadPosts() {
    const list = document.getElementById('posts-list');
    if (!list) return;
    
    try {
        const { data, error } = await fetchPosts(1000);
        
        if (error) {
            list.innerHTML = '<p class="empty-message">Error loading posts</p>';
            return;
        }
        
        list.innerHTML = '';
        
        if (data.length === 0) {
            list.innerHTML = '<p class="empty-message">No posts yet. Create your first update!</p>';
            return;
        }
        
        data.forEach(post => {
            const item = document.createElement('div');
            item.className = 'post-item';
            item.innerHTML = `
                <div class="item-thumbnail">${post.image_url ? `<img src="${post.image_url}" alt="${post.title}">` : '<i class="fas fa-images"></i>'}</div>
                <div class="item-details">
                    <h3>${post.title}</h3>
                    <p>${post.content.substring(0, 100)}...</p>
                    <div class="item-meta">
                        <span>📅 ${formatDate(post.created_at)}</span>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-secondary btn-sm" onclick="editPost('${post.id}')">Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="deletePostItem('${post.id}')">Delete</button>
                </div>
            `;
            list.appendChild(item);
        });
    } catch (error) {
        console.error('Error loading posts:', error);
        list.innerHTML = '<p class="empty-message">Error loading posts</p>';
    }
}

async function deletePostItem(id) {
    if (confirm('Are you sure you want to delete this post?')) {
        const success = await deletePost(id);
        if (success) {
            showToast('Post deleted successfully', 'success');
            loadPosts();
        } else {
            showToast('Error deleting post', 'error');
        }
    }
}

function editPost(id) {
    showToast('Edit feature coming soon', 'info');
}

// ===== LIVE FEATURE =====
function setupLiveFeature() {
    const startBtn = document.getElementById('btn-start-live');
    const stopBtn = document.getElementById('btn-stop-live');
    const liveIndicator = document.getElementById('live-indicator');
    
    if (!startBtn) return;
    
    startBtn.addEventListener('click', async () => {
        const title = document.getElementById('live-title').value.trim();
        
        if (!title) {
            showToast('Please enter a stream title', 'error');
            return;
        }
        
        startBtn.style.display = 'none';
        stopBtn.style.display = 'inline-flex';
        
        if (liveIndicator) {
            liveIndicator.classList.add('live');
            liveIndicator.innerHTML = '<span class="status-dot"></span><span class="status-text">LIVE</span>';
        }
        
        // Update live status in database
        showToast('✅ Going live! Your service is now streaming.', 'success');
        
        // Notify live page
        localStorage.setItem('live_status', JSON.stringify({
            isLive: true,
            title: title,
            startTime: Date.now()
        }));
    });
    
    stopBtn.addEventListener('click', () => {
        stopBtn.style.display = 'none';
        startBtn.style.display = 'inline-flex';
        
        if (liveIndicator) {
            liveIndicator.classList.remove('live');
            liveIndicator.innerHTML = '<span class="status-dot"></span><span class="status-text">Offline</span>';
        }
        
        showToast('✅ Stream ended. Thank you for joining!', 'success');
        
        // Update live status
        localStorage.removeItem('live_status');
    });
}

// ===== SETTINGS =====
function setupSettingsForm() {
    const form = document.getElementById('settings-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get all settings
        const settings = {
            churchName: document.getElementById('church-name').value,
            pastorName: document.getElementById('pastor-name').value,
            churchEmail: document.getElementById('church-email').value,
            churchPhone: document.getElementById('church-phone').value,
            streamPlatform: document.getElementById('stream-platform').value,
            streamKey: document.getElementById('stream-key').value,
            streamRtmp: document.getElementById('stream-rtmp').value
        };
        
        // Save to localStorage
        localStorage.setItem('church_settings', JSON.stringify(settings));
        
        showToast('Settings saved successfully!', 'success');
    });
}

function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('church_settings') || '{}');
    
    if (settings.churchName) {
        document.getElementById('church-name').value = settings.churchName;
    }
    if (settings.pastorName) {
        document.getElementById('pastor-name').value = settings.pastorName;
    }
    if (settings.churchEmail) {
        document.getElementById('church-email').value = settings.churchEmail;
    }
    if (settings.churchPhone) {
        document.getElementById('church-phone').value = settings.churchPhone;
    }
    if (settings.streamPlatform) {
        document.getElementById('stream-platform').value = settings.streamPlatform;
    }
}

// ===== LOGOUT =====
function setupLogout() {
    const logoutBtn = document.getElementById('logout-btn');
    if (!logoutBtn) return;
    
    logoutBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to logout?')) {
            if (localStorage.getItem('demo_mode') === 'true') {
                // Demo mode logout
                localStorage.removeItem('admin_user');
                localStorage.removeItem('demo_mode');
                window.location.href = 'admin-login.html';
            } else {
                const success = await logoutUser();
                if (success) {
                    localStorage.removeItem('admin_user');
                    window.location.href = 'admin-login.html';
                }
            }
        }
    });
}
