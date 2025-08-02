/**
 * Authentication functionality for Green Cart
 */

// Initialize auth when document is ready
document.addEventListener('DOMContentLoaded', function() {
    // Check if on login or register page
    if (window.location.pathname === '/login') {
        setupLoginForm();
    } else if (window.location.pathname === '/register') {
        setupRegisterForm();
    }
    
    // Check authentication status and update UI
    checkAuthStatus();
});

// Setup login form
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('remember-me')?.checked || false;
        
        // Validate form data
        if (!email || !password) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        // Show loading state
        const submitButton = loginForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Logging in...';
        
        // Send login request
        fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email,
                password,
                remember_me: rememberMe
            })
        })
        .then(response => response.json())
        .then(data => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            if (data.success) {
                // Save token to local storage
                localStorage.setItem('token', data.token);
                
                // Show success notification
                showNotification('Login successful! Redirecting...');
                
                // Redirect to appropriate page
                setTimeout(() => {
                    const redirectUrl = new URLSearchParams(window.location.search).get('redirect') || '/';
                    window.location.href = redirectUrl;
                }, 1000);
            } else {
                // Show error notification
                showNotification(data.message || 'Login failed. Please check your credentials.', 'error');
            }
        })
        .catch(error => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            // Show error notification
            console.error('Login error:', error);
            showNotification('An error occurred during login. Please try again.', 'error');
        });
    });
}

// Setup register form
function setupRegisterForm() {
    const registerForm = document.getElementById('register-form');
    if (!registerForm) return;
    
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const firstName = document.getElementById('first-name').value;
        const lastName = document.getElementById('last-name').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        // Validate form data
        if (!firstName || !lastName || !email || !phone || !password || !confirmPassword) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showNotification('Passwords do not match', 'error');
            return;
        }
        
        // Show loading state
        const submitButton = registerForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Creating account...';
        
        // Send register request
        fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                first_name: firstName,
                last_name: lastName,
                email,
                phone,
                password
            })
        })
        .then(response => response.json())
        .then(data => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            if (data.success) {
                // Save token to local storage
                localStorage.setItem('token', data.token);
                
                // Show success notification
                showNotification('Registration successful! Redirecting...');
                
                // Redirect to login page
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1000);
            } else {
                // Show error notification
                showNotification(data.message || 'Registration failed. Please try again.', 'error');
            }
        })
        .catch(error => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            // Show error notification
            console.error('Registration error:', error);
            showNotification('An error occurred during registration. Please try again.', 'error');
        });
    });
}

// Check authentication status and update UI
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const userMenuContainer = document.getElementById('user-menu-container');
    
    if (token) {
        // User is logged in, fetch user data
        fetch('/api/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.success && data.user) {
                // Update user menu
                if (userMenuContainer) {
                    userMenuContainer.innerHTML = `
                        <div class="user-dropdown">
                            <a href="/account" class="nav-item"><i class="fas fa-user"></i> ${data.user.first_name}</a>
                            <div class="dropdown-menu">
                                <a href="/account" class="dropdown-item"><i class="fas fa-user-circle"></i> My Account</a>
                                <a href="/account/orders" class="dropdown-item"><i class="fas fa-shopping-bag"></i> My Orders</a>
                                <a href="/account/wishlist" class="dropdown-item"><i class="fas fa-heart"></i> Wishlist</a>
                                <a href="#" class="dropdown-item" id="logout-link"><i class="fas fa-sign-out-alt"></i> Logout</a>
                            </div>
                        </div>
                    `;
                    
                    // Add event listener to logout link
                    document.getElementById('logout-link').addEventListener('click', function(e) {
                        e.preventDefault();
                        logout();
                    });
                }
                
                // If on login or register page, redirect to home
                if (window.location.pathname === '/login' || window.location.pathname === '/register') {
                    window.location.href = '/';
                }
            } else {
                // Token is invalid, clear it
                localStorage.removeItem('token');
                setGuestUserMenu();
                
                // If on protected page, redirect to login
                if (window.location.pathname.startsWith('/account')) {
                    window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
                }
            }
        })
        .catch(error => {
            console.error('Error checking auth status:', error);
            localStorage.removeItem('token');
            setGuestUserMenu();
            
            // If on protected page, redirect to login
            if (window.location.pathname.startsWith('/account')) {
                window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
            }
        });
    } else {
        // User is not logged in
        setGuestUserMenu();
        
        // If on protected page, redirect to login
        if (window.location.pathname.startsWith('/account')) {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
        }
    }
}

// Set guest user menu
function setGuestUserMenu() {
    const userMenuContainer = document.getElementById('user-menu-container');
    if (userMenuContainer) {
        userMenuContainer.innerHTML = `
            <a href="/login" class="nav-item"><i class="fas fa-sign-in-alt"></i> Login</a>
        `;
    }
}

// Logout function
function logout() {
    const token = localStorage.getItem('token');
    
    if (token) {
        fetch('/api/auth/logout', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            // Clear token regardless of response
            localStorage.removeItem('token');
            
            // Show notification
            showNotification('You have been logged out successfully');
            
            // Update UI
            setGuestUserMenu();
            
            // Redirect to home page if on account page
            if (window.location.pathname.startsWith('/account')) {
                window.location.href = '/';
            }
        })
        .catch(error => {
            console.error('Error during logout:', error);
            // Clear token anyway
            localStorage.removeItem('token');
            setGuestUserMenu();
            
            // Redirect to home page if on account page
            if (window.location.pathname.startsWith('/account')) {
                window.location.href = '/';
            }
        });
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Use the showNotification function from main.js if available
    if (window.GreenCart && window.GreenCart.showNotification) {
        window.GreenCart.showNotification(message, type);
    } else {
        // Fallback implementation
        alert(message);
    }
}

// Export auth functions for use in other scripts
window.GreenCartAuth = {
    checkAuthStatus,
    logout,
    setGuestUserMenu
};