// Sermons Page JavaScript

let currentFilter = 'all';
let currentPage = 1;
const itemsPerPage = 12;
let allSermons = [];

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Supabase
    supabaseClient = await initSupabase();
    
    initMobileMenu();
    loadSermons();
    setupFilterButtons();
    setupSearchBox();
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

// Load all sermons
async function loadSermons() {
    const grid = document.getElementById('sermons-grid');
    if (!grid) return;
    
    try {
        const { data, error } = await fetchSermons('all', 1000);
        
        if (error) {
            grid.innerHTML = '<p class="loading-message">Unable to load sermons</p>';
            return;
        }
        
        allSermons = data;
        displaySermons();
    } catch (error) {
        console.error('Error loading sermons:', error);
        grid.innerHTML = '<p class="loading-message">Error loading sermons</p>';
    }
}

// Display sermons based on current filter and page
function displaySermons() {
    const grid = document.getElementById('sermons-grid');
    if (!grid) return;
    
    let filtered = allSermons;
    
    // Apply filter
    if (currentFilter !== 'all') {
        filtered = allSermons.filter(sermon => sermon.type === currentFilter);
    }
    
    // Calculate pagination
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIdx = (currentPage - 1) * itemsPerPage;
    const endIdx = startIdx + itemsPerPage;
    const paginatedSermons = filtered.slice(startIdx, endIdx);
    
    // Clear grid
    grid.innerHTML = '';
    
    if (paginatedSermons.length === 0) {
        grid.innerHTML = '<p class="loading-message">No sermons found</p>';
        updatePagination(0);
        return;
    }
    
    // Add sermon cards
    paginatedSermons.forEach(sermon => {
        const card = createSermonCard(sermon);
        grid.appendChild(card);
    });
    
    // Update pagination
    updatePagination(totalPages);
}

// Create sermon card
function createSermonCard(sermon) {
    const card = document.createElement('div');
    card.className = 'sermon-card';
    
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
        playerDiv.innerHTML = `<video controls style="width: 100%; border-radius: 8px; max-width: 700px;">
            <source src="${sermon.file_url}" type="video/mp4">
            Your browser does not support the video tag.
        </video>`;
    } else {
        playerDiv.innerHTML = `<audio controls style="width: 100%; max-width: 700px; margin-bottom: 20px;">
            <source src="${sermon.file_url}" type="audio/mpeg">
            Your browser does not support the audio element.
        </audio>`;
    }
    
    document.getElementById('modal-title').textContent = sermon.title;
    document.getElementById('modal-date').innerHTML = `
        <strong>${formatDate(sermon.created_at)}</strong> | 
        <strong>${sermon.speaker || 'Pastor'}</strong>
    `;
    document.getElementById('modal-description').textContent = sermon.description || 'No description available';
    
    modal.classList.add('show');
}

// Close modal
function closeModal() {
    const modal = document.getElementById('sermon-modal');
    if (modal) {
        modal.classList.remove('show');
    }
}

// Setup filter buttons
function setupFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            currentFilter = btn.getAttribute('data-filter');
            currentPage = 1;
            displaySermons();
        });
    });
}

// Setup search box
function setupSearchBox() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;
    
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const grid = document.getElementById('sermons-grid');
        
        if (!query) {
            displaySermons();
            return;
        }
        
        let filtered = allSermons.filter(sermon => 
            sermon.title.toLowerCase().includes(query) ||
            (sermon.description && sermon.description.toLowerCase().includes(query)) ||
            (sermon.speaker && sermon.speaker.toLowerCase().includes(query))
        );
        
        if (currentFilter !== 'all') {
            filtered = filtered.filter(sermon => sermon.type === currentFilter);
        }
        
        grid.innerHTML = '';
        
        if (filtered.length === 0) {
            grid.innerHTML = '<p class="loading-message">No sermons found matching your search</p>';
            return;
        }
        
        filtered.forEach(sermon => {
            const card = createSermonCard(sermon);
            grid.appendChild(card);
        });
    });
}

// Update pagination
function updatePagination(totalPages) {
    const paginationDiv = document.getElementById('pagination');
    if (!paginationDiv) return;
    
    paginationDiv.innerHTML = '';
    
    if (totalPages <= 1) return;
    
    // Previous button
    const prevBtn = document.createElement('button');
    prevBtn.textContent = '← Previous';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            displaySermons();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationDiv.appendChild(prevBtn);
    
    // Page numbers
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    
    if (startPage > 1) {
        const firstBtn = createPageBtn(1, 1 === currentPage);
        paginationDiv.appendChild(firstBtn);
        
        if (startPage > 2) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '8px 4px';
            paginationDiv.appendChild(dots);
        }
    }
    
    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = createPageBtn(i, i === currentPage);
        paginationDiv.appendChild(pageBtn);
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            const dots = document.createElement('span');
            dots.textContent = '...';
            dots.style.padding = '8px 4px';
            paginationDiv.appendChild(dots);
        }
        
        const lastBtn = createPageBtn(totalPages, totalPages === currentPage);
        paginationDiv.appendChild(lastBtn);
    }
    
    // Next button
    const nextBtn = document.createElement('button');
    nextBtn.textContent = 'Next →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            currentPage++;
            displaySermons();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });
    paginationDiv.appendChild(nextBtn);
}

// Create page button
function createPageBtn(pageNum, isActive) {
    const btn = document.createElement('button');
    btn.textContent = pageNum;
    if (isActive) btn.classList.add('active');
    
    btn.addEventListener('click', () => {
        currentPage = pageNum;
        displaySermons();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    return btn;
}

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
