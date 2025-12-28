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
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Calculate days between two dates
function calculateDays(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    initSidebarToggle();
});

