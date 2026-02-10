// Supabase Configuration
// Replace with your actual Supabase credentials from https://app.supabase.com
const SUPABASE_URL = 'https://spvwfsxgzsvfbkkcdlrk.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_u2MCGPex5kao_ASIwjsxfA_pheqdDC_';

// Initialize Supabase
let supabaseClient = null;

// Function to initialize Supabase
async function initSupabase() {
    // Check if supabase is already loaded
    if (typeof supabase !== 'undefined') {
        try {
            supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            console.log('✅ Supabase client initialized successfully');
            return supabaseClient;
        } catch (err) {
            console.error('❌ Error initializing Supabase:', err);
            return createSupabaseClient();
        }
    } else {
        console.warn('⚠️ Supabase library not loaded. Using fallback...');
        return createSupabaseClient();
    }
}

// Function to create Supabase client (fallback)
function createSupabaseClient() {
    // This is a simplified version. In production, you should load Supabase from CDN
    console.warn('Using mock Supabase client. Replace with real credentials.');
    return {
        auth: {
            signInWithPassword: async (credentials) => {
                // This is a mock. Replace with actual Supabase auth
                return { data: { user: null }, error: new Error('Not configured') };
            },
            signOut: async () => {
                return { error: null };
            },
            getSession: async () => {
                return { data: { session: null }, error: null };
            },
            onAuthStateChange: (callback) => {
                return { data: { subscription: null } };
            }
        },
        from: (table) => ({
            select: async () => ({ data: [], error: null }),
            insert: async (data) => ({ data, error: null }),
            update: async (data) => ({ data, error: null }),
            delete: async () => ({ error: null })
        }),
        storage: {
            from: (bucket) => ({
                upload: async (path, file) => ({ data: { path }, error: null }),
                getPublicUrl: (path) => ({ data: { publicUrl: '' }, error: null })
            })
        }
    };
}

// Initialize Supabase when page loads
document.addEventListener('DOMContentLoaded', async () => {
    supabaseClient = await initSupabase();
});

// Utility Functions

// Check if user is authenticated
async function isAuthenticated() {
    if (!supabaseClient) return false;
    const { data: { session } } = await supabaseClient.auth.getSession();
    return !!session;
}

// Get current user
async function getCurrentUser() {
    if (!supabaseClient) return null;
    const { data: { session } } = await supabaseClient.auth.getSession();
    return session?.user;
}

// Logout user
async function logoutUser() {
    if (!supabaseClient) return;
    const { error } = await supabaseClient.auth.signOut();
    if (error) {
        console.error('Logout error:', error);
        return false;
    }
    return true;
}

// Fetch sermons from database
async function fetchSermons(filter = 'all', limit = 12, page = 1) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        return getDemoSermons(filter, limit, page);
    }
    
    if (!supabaseClient) return { data: [], error: 'Not configured' };
    
    try {
        let query = supabaseClient.from('sermons').select('*');
        
        if (filter !== 'all') {
            query = query.eq('type', filter);
        }
        
        const offset = (page - 1) * limit;
        const { data, error } = await query
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);
        
        if (error) throw error;
        return { data: data || [], error: null };
    } catch (error) {
        console.error('Error fetching sermons:', error);
        return { data: [], error: error.message };
    }
}

// Fetch posts from database
async function fetchPosts(limit = 10, page = 1) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        return getDemoPosts(limit, page);
    }
    
    if (!supabaseClient) return { data: [], error: 'Not configured' };
    
    try {
        const offset = (page - 1) * limit;
        const { data, error } = await supabaseClient
            .from('posts')
            .select('*')
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);
        
        if (error) throw error;
        return { data: data || [], error: null };
    } catch (error) {
        console.error('Error fetching posts:', error);
        return { data: [], error: error.message };
    }
}

// Upload file to Supabase storage
async function uploadFile(bucket, file, path) {
    if (!supabaseClient) return { data: null, error: 'Not configured' };
    
    try {
        const { data, error } = await supabaseClient.storage
            .from(bucket)
            .upload(path, file);
        
        if (error) throw error;
        return { data, error: null };
    } catch (error) {
        console.error('Error uploading file:', error);
        return { data: null, error: error.message };
    }
}

// Get public URL for uploaded file
async function getPublicUrl(bucket, path) {
    if (!supabaseClient) return { publicUrl: '', error: 'Not configured' };
    
    try {
        const { data, error } = supabaseClient.storage
            .from(bucket)
            .getPublicUrl(path);
        
        if (error) throw error;
        return { publicUrl: data.publicUrl, error: null };
    } catch (error) {
        console.error('Error getting public URL:', error);
        return { publicUrl: '', error: error.message };
    }
}

// Insert sermon record
async function addSermon(sermon) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        // Store in localStorage
        const newSermon = {
            ...sermon,
            id: Date.now().toString()
        };
        let sermons = JSON.parse(localStorage.getItem('demo_sermons') || '[]');
        sermons.push(newSermon);
        localStorage.setItem('demo_sermons', JSON.stringify(sermons));
        return { data: newSermon, error: null };
    }
    
    if (!supabaseClient) return { data: null, error: 'Not configured' };
    
    try {
        const { data, error } = await supabaseClient
            .from('sermons')
            .insert([sermon])
            .select();
        
        if (error) throw error;
        return { data: data?.[0], error: null };
    } catch (error) {
        console.error('Error adding sermon:', error);
        return { data: null, error: error.message };
    }
}

// Insert post record
async function addPost(post) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        // Store in localStorage
        const newPost = {
            ...post,
            id: Date.now().toString()
        };
        let posts = JSON.parse(localStorage.getItem('demo_posts') || '[]');
        posts.push(newPost);
        localStorage.setItem('demo_posts', JSON.stringify(posts));
        return { data: newPost, error: null };
    }
    
    if (!supabaseClient) return { data: null, error: 'Not configured' };
    
    try {
        const { data, error } = await supabaseClient
            .from('posts')
            .insert([post])
            .select();
        
        if (error) throw error;
        return { data: data?.[0], error: null };
    } catch (error) {
        console.error('Error adding post:', error);
        return { data: null, error: error.message };
    }
}

// Delete sermon
async function deleteSermon(id) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        // In demo mode, we don't actually delete anything
        // Just return success (demo sermons are hardcoded)
        return true;
    }
    
    if (!supabaseClient) return false;
    
    try {
        const { error } = await supabaseClient
            .from('sermons')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Error deleting sermon:', error);
        return false;
    }
}

// Delete post
async function deletePost(id) {
    // Check if in demo mode
    if (localStorage.getItem('demo_mode') === 'true') {
        // Delete from localStorage
        try {
            let posts = JSON.parse(localStorage.getItem('demo_posts') || '[]');
            posts = posts.filter(p => p.id !== id);
            localStorage.setItem('demo_posts', JSON.stringify(posts));
            return true;
        } catch (error) {
            console.error('Error deleting post from localStorage:', error);
            return false;
        }
    }
    
    if (!supabaseClient) return false;
    
    try {
        const { error } = await supabaseClient
            .from('posts')
            .delete()
            .eq('id', id);
        
        if (error) throw error;
        return true;
    } catch (error) {
        console.error('Error deleting post:', error);
        return false;
    }
}

// Toast notification helper
function showToast(message, type = 'info', duration = 3000) {
    const toast = document.getElementById('toast-message');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast-message show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

// Format date helper
function formatDate(date) {
    const d = new Date(date);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
}

// Format time ago helper
function timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
    if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
    if (seconds < 2592000) return Math.floor(seconds / 86400) + 'd ago';
    
    return formatDate(date);
}

// ===== DEMO MODE DATA =====
// Demo sermons for testing without Supabase
function getDemoSermons(filter = 'all', limit = 12, page = 1) {
    const demoSermons = [
        {
            id: '1',
            title: 'The Power of Faith',
            description: 'An inspiring message about having faith in God\'s promises',
            speaker: 'Pastor Emmanuel Wealth',
            type: 'video',
            file_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/BigBuckBunny.mp4',
            created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '2',
            title: 'God\'s Blessings in Your Life',
            description: 'Discover the unlimited blessings God has for you',
            speaker: 'Pastor Emmanuel Wealth',
            type: 'audio',
            file_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
            created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '3',
            title: 'Living in Victory',
            description: 'How to live victoriously in all circumstances',
            speaker: 'Pastor Emmanuel Wealth',
            type: 'video',
            file_url: 'https://commondatastorage.googleapis.com/gtv-videos-library/sample/ElephantsDream.mp4',
            created_at: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '4',
            title: 'Prayer and Intercession',
            description: 'The power of prayer in your daily life',
            speaker: 'Pastor Emmanuel Wealth',
            type: 'audio',
            file_url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
            created_at: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    let filtered = demoSermons;
    if (filter !== 'all') {
        filtered = demoSermons.filter(s => s.type === filter);
    }
    
    return { data: filtered, error: null };
}

// Demo posts for testing without Supabase
function getDemoPosts(limit = 10, page = 1) {
    const demoPosts = [
        {
            id: '1',
            title: 'Sunday Service Update',
            content: 'We had a blessed Sunday service with over 500 members in attendance. Praise God for His faithfulness!',
            image_url: 'https://images.unsplash.com/photo-1503066211613-c17ebc9daef0?w=500',
            created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: '2',
            title: 'Youth Outreach Program',
            content: 'Join us this Friday for our youth outreach program. We will be doing community service and sharing the gospel.',
            image_url: 'https://images.unsplash.com/photo-1559027615-cd166f9e1695?w=500',
            created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // Get user-created posts from localStorage
    try {
        const savedPosts = JSON.parse(localStorage.getItem('demo_posts') || '[]');
        const allPosts = [...demoPosts, ...savedPosts];
        
        // Sort by date (newest first)
        allPosts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        
        // Apply pagination
        const offset = (page - 1) * limit;
        const paginatedPosts = allPosts.slice(offset, offset + limit);
        
        return { data: paginatedPosts, error: null };
    } catch (error) {
        console.error('Error getting demo posts:', error);
        return { data: demoPosts, error: null };
    }
}

