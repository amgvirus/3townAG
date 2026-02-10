// Admin Login Page JavaScript

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Wait for Supabase to initialize
    supabaseClient = await initSupabase();
    console.log('Supabase client ready:', supabaseClient !== null);
    
    setupLoginForm();
    checkIfAlreadyLoggedIn();
});

// Check if user is already logged in
async function checkIfAlreadyLoggedIn() {
    const isAuth = await isAuthenticated();
    if (isAuth) {
        window.location.href = 'admin-dashboard.html';
    }
}

// Setup login form
function setupLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const messageDiv = document.getElementById('login-message');
        
        // Validation
        if (!email || !password) {
            showLoginError('Please fill in all fields');
            return;
        }
        
        if (!validateEmail(email)) {
            showLoginError('Please enter a valid email');
            return;
        }
        
        // Disable submit button
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
        
        try {
            // Check if using demo mode (for testing without Supabase)
            if (email === 'demo' && password === 'demo') {
                // Demo login successful
                localStorage.setItem('admin_user', JSON.stringify({
                    id: 'demo-user',
                    email: 'demo@3townagf.com',
                    name: 'Pastor Emmanuel'
                }));
                localStorage.setItem('demo_mode', 'true');
                
                messageDiv.textContent = 'Demo login successful! Redirecting...';
                messageDiv.className = 'message success';
                messageDiv.style.display = 'block';
                
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 1000);
                return;
            }
            
            // Check if Supabase is configured
            if (!supabaseClient || SUPABASE_URL.includes('YOUR_')) {
                showLoginError('ℹ️ Demo Mode: Use "demo" / "demo" to test. Or configure Supabase in js/config.js');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Sign In';
                return;
            }
            
            // Attempt login with Supabase
            const { data, error } = await supabaseClient.auth.signInWithPassword({
                email: email,
                password: password
            });
            
            if (error) {
                showLoginError(error.message || 'Login failed. Please check your credentials.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Sign In';
                return;
            }
            
            if (data.session) {
                // Store user info in localStorage
                localStorage.setItem('admin_user', JSON.stringify(data.user));
                
                // Show success message
                messageDiv.textContent = 'Login successful! Redirecting...';
                messageDiv.className = 'message success';
                messageDiv.style.display = 'block';
                
                // Redirect after 1 second
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 1000);
            }
        } catch (error) {
            console.error('Login error:', error);
            showLoginError('An error occurred. Please try again.');
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In';
        }
    });
}

// Show login error
function showLoginError(message) {
    const messageDiv = document.getElementById('login-message');
    if (!messageDiv) return;
    
    messageDiv.textContent = message;
    messageDiv.className = 'message error';
    messageDiv.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

// Validate email format
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Demo credentials for testing
// Email: pastor@3townagf.com
// Password: Test1234!

// For demo purposes, you can add a test login:
// Replace the supabaseClient.auth.signInWithPassword call with mock logic
// or use the demo credentials above after creating an admin account in Supabase
