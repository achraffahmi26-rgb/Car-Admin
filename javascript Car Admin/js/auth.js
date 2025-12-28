/**
 * Authentication Module
 * Handles user authentication and session management
 */

// Check if user is authenticated
function checkAuth() {
    const isAuthenticated = localStorage.getItem('isAuthenticated');
    if (!isAuthenticated || isAuthenticated !== 'true') {
        // Redirect to login if not authenticated
        if (!window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
            window.location.href = '../index.html';
        }
    }
}

// Logout function
function logout() {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('username');
    window.location.href = '../index.html';
}

// Update username display on all pages
function updateUsernameDisplay() {
    const username = localStorage.getItem('username') || 'Admin';
    const usernameDisplays = document.querySelectorAll('#usernameDisplay');
    usernameDisplays.forEach(display => {
        if (display) {
            display.textContent = username;
        }
    });
}

// Initialize auth check on page load (except login page)
if (!window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
    document.addEventListener('DOMContentLoaded', function() {
        checkAuth();
        updateUsernameDisplay();
        
        // Add logout button event listener
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logout();
            });
        }
    });
}

