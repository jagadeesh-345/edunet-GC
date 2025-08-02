/**
 * Main JavaScript file for Green Cart
 */

// Sample product data (will be replaced with API data)
const sampleProducts = [
    {
        _id: '1',
        name: 'Fresh Oranges',
        price: 120,
        sale_price: 99,
        category: 'fruits',
        image: '/images/Fresh Oranges.webp',
        description: 'Sweet and juicy oranges, rich in Vitamin C. Perfect for juicing or eating fresh.',
        stock: 50
    },
    {
        _id: '2',
        name: 'Organic Carrots',
        price: 60,
        category: 'vegetables',
        image: '/images/carrot.webp',
        description: 'Locally grown organic carrots. Crisp, sweet and nutritious.',
        stock: 75
    },
    {
        _id: '3',
        name: 'Artisan Cheese',
        price: 250,
        sale_price: 220,
        category: 'dairy',
        image: '/images/Cheese.webp',
        description: 'Premium artisan cheese made from the milk of grass-fed cows.',
        stock: 25
    },
    {
        _id: '4',
        name: 'Fresh Croissants',
        price: 150,
        category: 'bakery',
        image: '/images/Croissants.webp',
        description: 'Buttery, flaky croissants baked fresh daily.',
        stock: 30
    },
    {
        _id: '5',
        name: 'Grass-fed Ground Beef',
        price: 350,
        sale_price: 299,
        category: 'meat',
        image: '/images/Grass-fed Ground Beef.jpg',
        description: 'Premium ground beef from grass-fed, free-range cattle.',
        stock: 20
    },
    {
        _id: '6',
        name: 'Dark Chocolate',
        price: 180,
        category: 'snacks',
        image: '/images/dark chocolate.jpg',
        description: '72% cocoa dark chocolate. Rich, smooth and slightly bitter.',
        stock: 40
    }
];

// Initialize cart array
let cart = [];

// Load cart from local storage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            updateCartCount();
        } catch (e) {
            console.error('Error loading cart from storage:', e);
            cart = [];
        }
    }
}

// Save cart to local storage
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Update cart count in the UI
function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountElement.textContent = totalItems;
        cartCountElement.style.display = totalItems > 0 ? 'inline-flex' : 'none';
    }
}

// Add item to cart
function addToCart(product, quantity = 1) {
    // Check if product is already in cart
    const existingItemIndex = cart.findIndex(item => item.product._id === product._id);
    
    if (existingItemIndex !== -1) {
        // Update quantity if product already exists in cart
        cart[existingItemIndex].quantity += quantity;
    } else {
        // Add new item to cart
        cart.push({
            product: product,
            quantity: quantity,
            price: product.sale_price || product.price
        });
    }
    
    // Save cart to storage and update UI
    saveCartToStorage();
    updateCartCount();
    
    // Show notification
    showNotification(`${product.name} added to cart!`);
}

// Show notification
function showNotification(message, type = 'success') {
    // Create notification element if it doesn't exist
    let notification = document.getElementById('notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.id = 'notification';
        document.body.appendChild(notification);
        
        // Style the notification
        notification.style.position = 'fixed';
        notification.style.bottom = '20px';
        notification.style.right = '20px';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '4px';
        notification.style.color = 'white';
        notification.style.fontWeight = '500';
        notification.style.zIndex = '1000';
        notification.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)';
        notification.style.transition = 'all 0.3s ease';
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
    }
    
    // Set notification type
    if (type === 'success') {
        notification.style.backgroundColor = '#4CAF50';
    } else if (type === 'error') {
        notification.style.backgroundColor = '#f44336';
    } else if (type === 'warning') {
        notification.style.backgroundColor = '#ff9800';
    }
    
    // Set message and show notification
    notification.textContent = message;
    notification.style.opacity = '1';
    notification.style.transform = 'translateY(0)';
    
    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(20px)';
    }, 3000);
}

// Format price
function formatPrice(price) {
    return '₹' + parseFloat(price).toFixed(2);
}

// Check authentication status and update UI
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    const userMenuContainer = document.getElementById('user-menu-container');
    const signupButton = document.getElementById('signup-button');
    
    if (token) {
        // User is logged in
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
                
                // Hide signup button if on homepage
                if (signupButton) {
                    signupButton.style.display = 'none';
                }
            } else {
                // Token is invalid, clear it
                localStorage.removeItem('token');
                setGuestUserMenu();
            }
        })
        .catch(error => {
            console.error('Error checking auth status:', error);
            setGuestUserMenu();
        });
    } else {
        // User is not logged in
        setGuestUserMenu();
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
            
            // Show signup button if on homepage
            const signupButton = document.getElementById('signup-button');
            if (signupButton) {
                signupButton.style.display = 'inline-block';
            }
            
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
        });
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Load cart from storage
    loadCartFromStorage();
    
    // Check authentication status
    checkAuthStatus();
    
    // Add event listeners to "Add to Cart" buttons
    document.addEventListener('click', function(e) {
        if (e.target && e.target.classList.contains('add-to-cart')) {
            const productId = e.target.getAttribute('data-id');
            
            // Fetch product data from API
            fetch(`/api/products/${productId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        addToCart(data.data);
                    }
                })
                .catch(error => {
                    console.error('Error fetching product:', error);
                    showNotification('Error adding product to cart', 'error');
                });
        }
    });
});

// Export functions for use in other scripts
window.GreenCart = {
    addToCart,
    formatPrice,
    showNotification,
    checkAuthStatus,
    logout
};