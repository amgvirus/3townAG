// Live Stream Page JavaScript

let isLive = false;
let chatMessages = [];

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Supabase
    supabaseClient = await initSupabase();
    
    initMobileMenu();
    setupChatInput();
    updateNextServiceTime();
    checkLiveStatus();
    
    // Check live status every 10 seconds
    setInterval(checkLiveStatus, 10000);
});

// Initialize mobile menu
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!hamburger) return;
    
    hamburger.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
    
    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
        });
    });
}

// Check if currently live
async function checkLiveStatus() {
    try {
        // In a real application, you would fetch this from your database
        // const { data } = await supabaseClient.from('live_streams')
        //     .select('*')
        //     .eq('status', 'active')
        //     .single();
        
        // For now, we'll use a demo state
        // isLive = !!data;
        
        updateLiveDisplay();
    } catch (error) {
        console.error('Error checking live status:', error);
    }
}

// Update live display
function updateLiveDisplay() {
    const statusDiv = document.getElementById('live-status');
    const indicator = document.querySelector('.status-indicator');
    const chatInput = document.getElementById('chat-input');
    const chatBtn = document.getElementById('chat-send-btn');
    
    if (!statusDiv) return;
    
    if (isLive) {
        // Show live stream placeholder
        statusDiv.innerHTML = `
            <div style="width: 100%; height: 100%; background: linear-gradient(135deg, #333 0%, #555 100%); 
                        display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.2rem;">
                <div style="text-align: center;">
                    <div style="margin-bottom: 20px;">
                        <i class="fas fa-video" style="font-size: 3rem; color: #e74c3c;"></i>
                    </div>
                    <h2>LIVE NOW</h2>
                    <p>Join us for this week's service</p>
                    <div style="margin-top: 20px;">
                        <span style="color: #e74c3c; font-weight: bold; font-size: 0.9rem;">● STREAMING LIVE</span>
                    </div>
                </div>
            </div>
        `;
        
        if (indicator) {
            indicator.classList.add('live');
        }
        
        if (chatInput) {
            chatInput.disabled = false;
            chatInput.placeholder = 'Type a message...';
        }
        if (chatBtn) chatBtn.disabled = false;
        
        addSystemMessage('Service is now live! Feel free to chat.');
    } else {
        statusDiv.innerHTML = `
            <div class="offline-message">
                <i class="fas fa-wifi-slash"></i>
                <h2>Service Not Live</h2>
                <p id="next-service-time">Next service: Sunday, 8:00 AM</p>
            </div>
        `;
        
        if (indicator) {
            indicator.classList.remove('live');
        }
        
        if (chatInput) {
            chatInput.disabled = true;
            chatInput.placeholder = 'Chat is only available during live service...';
        }
        if (chatBtn) chatBtn.disabled = true;
    }
}

// Update next service time
function updateNextServiceTime() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    let nextService = new Date(now);
    
    // Schedule: Sunday 8 AM, Wednesday 6 PM
    if (dayOfWeek < 0 || (dayOfWeek === 0 && now.getHours() >= 12)) {
        // Next Sunday
        nextService.setDate(now.getDate() + ((0 + 7 - dayOfWeek) % 7) + 1);
        nextService.setHours(8, 0, 0);
    } else if (dayOfWeek === 0 && now.getHours() < 8) {
        // Sunday before 8 AM
        nextService.setHours(8, 0, 0);
    } else if (dayOfWeek < 3) {
        // Before Wednesday
        nextService.setDate(now.getDate() + (3 - dayOfWeek));
        nextService.setHours(18, 0, 0);
    } else if (dayOfWeek === 3 && now.getHours() < 18) {
        // Wednesday before 6 PM
        nextService.setHours(18, 0, 0);
    } else {
        // After Wednesday or Friday - next Sunday
        nextService.setDate(now.getDate() + ((0 + 7 - dayOfWeek) % 7));
        nextService.setHours(8, 0, 0);
    }
    
    const timeStr = nextService.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const el = document.getElementById('next-service-time');
    if (el) {
        el.textContent = `Next service: ${timeStr}`;
    }
}

// Setup chat input
function setupChatInput() {
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    
    if (!chatInput || !sendBtn) return;
    
    // Send message on button click
    sendBtn.addEventListener('click', () => {
        const message = chatInput.value.trim();
        if (message && isLive) {
            addChatMessage('You', message);
            chatInput.value = '';
            
            // Simulate admin message
            setTimeout(() => {
                if (Math.random() > 0.7) {
                    addChatMessage('Pastor', 'Amen! God bless you!');
                }
            }, 2000 + Math.random() * 3000);
        }
    });
    
    // Send message on Enter key
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendBtn.click();
        }
    });
}

// Add chat message
function addChatMessage(name, message) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message';
    messageDiv.innerHTML = `<strong>${name}:</strong> ${message}`;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add system message
function addSystemMessage(message) {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message system-message';
    messageDiv.textContent = message;
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Countdown timer for next service
function startServiceCountdown() {
    setInterval(() => {
        const now = new Date();
        const nextService = getNextServiceTime();
        const diff = nextService - now;
        
        if (diff > 0) {
            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            
            if (hours === 0 && minutes < 10) {
                // About to start
                showToast(`Service starts in ${minutes} minutes!`, 'info');
            }
        }
    }, 60000); // Check every minute
}

// Get next service time
function getNextServiceTime() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    let nextService = new Date(now);
    
    if (dayOfWeek < 0 || (dayOfWeek === 0 && now.getHours() >= 12)) {
        nextService.setDate(now.getDate() + ((0 + 7 - dayOfWeek) % 7) + 1);
        nextService.setHours(8, 0, 0);
    } else if (dayOfWeek === 0 && now.getHours() < 8) {
        nextService.setHours(8, 0, 0);
    } else if (dayOfWeek < 3) {
        nextService.setDate(now.getDate() + (3 - dayOfWeek));
        nextService.setHours(18, 0, 0);
    } else if (dayOfWeek === 3 && now.getHours() < 18) {
        nextService.setHours(18, 0, 0);
    } else {
        nextService.setDate(now.getDate() + ((0 + 7 - dayOfWeek) % 7));
        nextService.setHours(8, 0, 0);
    }
    
    return nextService;
}

// Initial setup
startServiceCountdown();
