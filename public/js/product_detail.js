/**
 * Product detail page functionality for Green Cart
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the product detail page
    initProductDetail();
});

/**
 * Initialize the product detail page
 */
function initProductDetail() {
    // Get product ID from URL
    const productId = getProductIdFromUrl();
    
    if (productId) {
        // Load product details
        loadProductDetails(productId);
        
        // Setup quantity controls
        setupQuantityControls();
    } else {
        // Show error message
        showError('Product not found');
    }
}

/**
 * Get product ID from URL
 * @returns {string|null} Product ID or null if not found
 */
function getProductIdFromUrl() {
    const pathParts = window.location.pathname.split('/');
    return pathParts[pathParts.length - 1] || null;
}

/**
 * Load product details from API
 * @param {string} productId - Product ID
 */
function loadProductDetails(productId) {
    const productContainer = document.getElementById('product-detail');
    const loadingElement = document.getElementById('loading-product');
    
    if (!productContainer) return;
    
    // Show loading indicator
    if (loadingElement) {
        loadingElement.style.display = 'flex';
    }
    
    // Fetch product details from API
    fetch(`/api/products/${productId}`)
        .then(response => response.json())
        .then(data => {
            // Hide loading indicator
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            if (data.success) {
                // Display product details
                displayProductDetails(data.data);
                
                // Setup add to cart button
                setupAddToCartButton(data.data);
            } else {
                // Show error message
                showError('Failed to load product details');
            }
        })
        .catch(error => {
            console.error('Error loading product details:', error);
            
            // Hide loading indicator
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            // Show error message
            showError('An error occurred while loading product details');
        });
}

/**
 * Display product details
 * @param {Object} product - Product object
 */
function displayProductDetails(product) {
    const productContainer = document.getElementById('product-detail');
    if (!productContainer) return;
    
    // Update page title
    document.title = `${product.name} - Green Cart`;
    
    // Calculate stock status
    let stockStatus = '';
    let stockClass = '';
    
    if (product.stock <= 0) {
        stockStatus = 'Out of Stock';
        stockClass = 'out-of-stock';
    } else if (product.stock < 10) {
        stockStatus = `Only ${product.stock} left`;
        stockClass = 'low-stock';
    } else {
        stockStatus = 'In Stock';
        stockClass = 'in-stock';
    }
    
    // Create product detail HTML
    productContainer.innerHTML = `
        <div class="product-detail-container">
            <div class="product-detail-image">
                <img src="${product.image}" alt="${product.name}" onerror="this.src='/images/apple.jpg'">
            </div>
            <div class="product-detail-info">
                <h1 class="product-detail-name">${product.name}</h1>
                <p class="product-detail-price">${formatPrice(product.price)}</p>
                <p class="product-detail-stock ${stockClass}">${stockStatus}</p>
                <div class="product-detail-description">
                    ${product.description}
                </div>
                <div class="product-detail-actions">
                    <div class="quantity-control">
                        <button class="quantity-btn minus" ${product.stock <= 0 ? 'disabled' : ''}>
                            <i class="fas fa-minus"></i>
                        </button>
                        <input type="number" class="quantity-input" value="1" min="1" max="${product.stock}" ${product.stock <= 0 ? 'disabled' : ''}>
                        <button class="quantity-btn plus" ${product.stock <= 0 ? 'disabled' : ''}>
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <button class="add-to-cart-btn" data-product-id="${product._id}" ${product.stock <= 0 ? 'disabled' : ''}>
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                </div>
                <div class="product-detail-meta">
                    <p><strong>Category:</strong> <span class="product-category">${capitalizeFirstLetter(product.category)}</span></p>
                </div>
            </div>
        </div>
    `;
    
    // Setup quantity controls
    setupQuantityControls();
}

/**
 * Setup quantity controls
 */
function setupQuantityControls() {
    const minusBtn = document.querySelector('.quantity-btn.minus');
    const plusBtn = document.querySelector('.quantity-btn.plus');
    const quantityInput = document.querySelector('.quantity-input');
    
    if (!minusBtn || !plusBtn || !quantityInput) return;
    
    // Minus button
    minusBtn.addEventListener('click', function() {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
    });
    
    // Plus button
    plusBtn.addEventListener('click', function() {
        const currentValue = parseInt(quantityInput.value);
        const maxValue = parseInt(quantityInput.getAttribute('max'));
        if (currentValue < maxValue) {
            quantityInput.value = currentValue + 1;
        }
    });
    
    // Input validation
    quantityInput.addEventListener('change', function() {
        let value = parseInt(this.value);
        const maxValue = parseInt(this.getAttribute('max'));
        
        if (isNaN(value) || value < 1) {
            value = 1;
        } else if (value > maxValue) {
            value = maxValue;
        }
        
        this.value = value;
    });
}

/**
 * Setup add to cart button
 * @param {Object} product - Product object
 */
function setupAddToCartButton(product) {
    const addToCartBtn = document.querySelector('.add-to-cart-btn');
    if (!addToCartBtn) return;
    
    addToCartBtn.addEventListener('click', function() {
        // Get quantity
        const quantityInput = document.querySelector('.quantity-input');
        const quantity = parseInt(quantityInput.value);
        
        if (isNaN(quantity) || quantity < 1) {
            showNotification('Please enter a valid quantity', 'error');
            return;
        }
        
        // Show loading state
        const originalText = this.innerHTML;
        this.disabled = true;
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        
        // Add to cart
        addToCart(product, quantity);
        
        // Reset button state
        setTimeout(() => {
            this.disabled = false;
            this.innerHTML = originalText;
        }, 500);
        
        // Show success notification
        showNotification(`${product.name} added to cart`);
    });
}

/**
 * Add product to cart
 * @param {Object} product - Product object
 * @param {number} quantity - Quantity to add
 */
function addToCart(product, quantity) {
    // Get current cart
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingProductIndex = cart.findIndex(item => item._id === product._id);
    
    if (existingProductIndex !== -1) {
        // Increment quantity if product already in cart
        cart[existingProductIndex].quantity += quantity;
    } else {
        // Add new product to cart
        cart.push({
            _id: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: quantity
        });
    }
    
    // Save cart to local storage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCount();
}

/**
 * Update cart count in header
 */
function updateCartCount() {
    const cartCountElement = document.getElementById('cart-count');
    if (!cartCountElement) return;
    
    // Get cart from local storage
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Calculate total quantity
    const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Update cart count
    cartCountElement.textContent = totalQuantity;
    
    // Show/hide cart count
    if (totalQuantity > 0) {
        cartCountElement.style.display = 'flex';
    } else {
        cartCountElement.style.display = 'none';
    }
}

/**
 * Show error message
 * @param {string} message - Error message
 */
function showError(message) {
    const productContainer = document.getElementById('product-detail');
    if (!productContainer) return;
    
    productContainer.innerHTML = `
        <div class="error-message">
            <p>${message}</p>
            <a href="/shop" class="btn">Back to Shop</a>
        </div>
    `;
}

/**
 * Format price as currency
 * @param {number} price - Price to format
 * @returns {string} Formatted price
 */
function formatPrice(price) {
    return '$' + price.toFixed(2);
}

/**
 * Capitalize first letter of a string
 * @param {string} string - String to capitalize
 * @returns {string} Capitalized string
 */
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

/**
 * Show notification
 * @param {string} message - Message to display
 * @param {string} type - Notification type (success, error, info)
 */
function showNotification(message, type = 'success') {
    // Use the showNotification function from main.js if available
    if (window.GreenCart && window.GreenCart.showNotification) {
        window.GreenCart.showNotification(message, type);
    } else {
        // Fallback implementation
        alert(message);
    }
}

// Initialize cart count on page load
updateCartCount();