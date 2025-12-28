/**
 * Login Page Script
 * Handles user login functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    // Check if already logged in
    if (localStorage.getItem('isAuthenticated') === 'true') {
        window.location.href = 'pages/dashboard.html';
    }
    
    // Handle form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Simple authentication (in production, this would be server-side)
        if (username === 'admin' && password === 'admin123') {
            // Set authentication status
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('username', username);
            
            // Redirect to dashboard
            window.location.href = 'pages/dashboard.html';
        } else {
            // Show error message
            alert('Invalid username or password!\n\nDefault credentials:\nUsername: admin\nPassword: admin123');
        }
    });
});

