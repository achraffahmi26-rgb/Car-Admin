/**
 * Utility Functions
 * Common helper functions used across the application
 */

// Create sidebar backdrop if it doesn't exist
function createSidebarBackdrop() {
    if (!document.querySelector('.sidebar-backdrop')) {
        const backdrop = document.createElement('div');
        backdrop.className = 'sidebar-backdrop';
        backdrop.id = 'sidebarBackdrop';
        document.body.appendChild(backdrop);
    }
}

// Initialize sidebar toggle with backdrop support
function initSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    let backdrop = document.getElementById('sidebarBackdrop');
    
    // Create backdrop for mobile only
    if (window.innerWidth < 768 && !backdrop) {
        createSidebarBackdrop();
        backdrop = document.getElementById('sidebarBackdrop');
    }
    
    if (sidebar && sidebarToggle) {
        // Toggle sidebar function
        function toggleSidebar() {
            const isMobile = window.innerWidth < 768;
            
            if (isMobile) {
                // On mobile: toggle sidebar and backdrop
                const isOpen = sidebar.classList.contains('show');
                sidebar.classList.toggle('show');
                if (backdrop) {
                    backdrop.classList.toggle('show');
                }
                
                // Add/remove body class for icon animation
                if (!isOpen) {
                    document.body.classList.add('sidebar-open');
                    document.body.style.overflow = 'hidden';
                } else {
                    document.body.classList.remove('sidebar-open');
                    document.body.style.overflow = '';
                }
            }
            // On desktop: sidebar is always visible, no toggle needed
        }
        
        // Toggle sidebar on button click
        sidebarToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleSidebar();
        });
        
        // Close sidebar function
        function closeSidebar() {
            sidebar.classList.remove('show');
            const currentBackdrop = document.getElementById('sidebarBackdrop');
            if (currentBackdrop) {
                currentBackdrop.classList.remove('show');
            }
            document.body.classList.remove('sidebar-open');
            document.body.style.overflow = '';
        }
        
        // Close sidebar when clicking backdrop (mobile only)
        if (backdrop) {
            backdrop.addEventListener('click', closeSidebar);
        }
        
        // Close sidebar when clicking nav items on mobile
        const navItems = sidebar.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                if (window.innerWidth < 768) {
                    closeSidebar();
                }
            });
        });
        
        // Handle window resize
        let resizeTimer;
        window.addEventListener('resize', function() {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function() {
                const isMobile = window.innerWidth < 768;
                
                if (isMobile) {
                    // On mobile: ensure backdrop exists
                    if (!document.getElementById('sidebarBackdrop')) {
                        createSidebarBackdrop();
                    }
                    backdrop = document.getElementById('sidebarBackdrop');
                    // Close sidebar if it was open
                    closeSidebar();
                } else {
                    // On desktop: remove backdrop, ensure sidebar is visible
                    sidebar.classList.remove('show');
                    const existingBackdrop = document.getElementById('sidebarBackdrop');
                    if (existingBackdrop) {
                        existingBackdrop.classList.remove('show');
                        existingBackdrop.remove();
                    }
                    document.body.classList.remove('sidebar-open');
                    document.body.style.overflow = '';
                }
            }, 100);
        });
    }
}

// Generate unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format date for display
function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('fr-MA', {
        style: 'currency',
        currency: 'MAD'
    }).format(Number(amount) || 0);
}

// Calculate days between two dates
function calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    // Dates inversées : 0 jour (erreur d'entrée), jamais masquées par Math.abs.
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
    const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
    return diffDays || 1; // même jour = 1 jour de location
}

// Échappe le texte stocké avant toute insertion dans du HTML (anti-XSS).
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

// Libellé français d'un statut de contrat (valeurs stockées inchangées).
function statusLabel(status) {
    return { Active: 'Actif', Pending: 'En attente', Completed: 'Terminé',
             Expired: 'Expiré', Cancelled: 'Annulé' }[status] || status || '';
}

// Lecture localStorage tolérante : JSON corrompu ou non-tableau -> [].
function readStore(key) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initSidebarToggle();
});

