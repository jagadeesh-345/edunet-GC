/**
 * Cart functionality for Green Cart
 */

// Initialize cart when document is ready
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart from local storage
    loadCartFromStorage();
    
    // Update cart count in UI
    updateCartCount();
    
    // Add event listeners to "Add to Cart" buttons
    setupAddToCartListeners();
    
    // If on checkout page, load cart items
    if (window.location.pathname === '/checkout' || window.location.pathname === '/cart') {
        loadCartItems();
    }
});

// Load cart from local storage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
        } catch (e) {
            console.error('Error parsing cart from storage:', e);
            cart = [];
        }
    } else {
        cart = [];
    }
    return cart;
}

// Save cart to local storage
function saveCartToStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Clear cart from storage
function clearCart() {
    cart = [];
    saveCartToStorage();
    updateCartCount();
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

// Setup event listeners for "Add to Cart" buttons
function setupAddToCartListeners() {
    document.addEventListener('click', function(e) {
        if (e.target && e.target.classList.contains('add-to-cart')) {
            const productId = e.target.getAttribute('data-id');
            const productPrice = parseFloat(e.target.getAttribute('data-price') || '0');
            
            // Get product data
            if (!productId || productId === 'null') {
                showNotification('Invalid product ID', 'error');
                return;
            }
            
            fetch(`/api/products/${productId}`)
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        addToCart(data.data);
                    }
                })
                .catch(error => {
                    console.error('Error fetching product:', error);
                    // Fallback to adding with limited data if API fails
                    const productElement = e.target.closest('.product-card');
                    if (productElement) {
                        const productName = productElement.querySelector('h3').textContent;
                        const productImage = productElement.querySelector('img').src;
                        const product = {
                            _id: productId,
                            name: productName,
                            price: productPrice,
                            image: productImage
                        };
                        addToCart(product);
                    } else {
                        showNotification('Error adding product to cart', 'error');
                    }
                });
        }
    });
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

// Remove item from cart
function removeFromCart(productId) {
    const itemIndex = cart.findIndex(item => item.product._id === productId);
    
    if (itemIndex !== -1) {
        const removedItem = cart[itemIndex];
        cart.splice(itemIndex, 1);
        
        // Save cart to storage and update UI
        saveCartToStorage();
        updateCartCount();
        
        // Show notification
        showNotification(`${removedItem.product.name} removed from cart`);
        
        // Reload cart items if on cart page
        if (window.location.pathname === '/checkout' || window.location.pathname === '/cart') {
            loadCartItems();
        }
    }
}

// Update item quantity in cart
function updateCartItemQuantity(productId, quantity) {
    const itemIndex = cart.findIndex(item => item.product._id === productId);
    
    if (itemIndex !== -1) {
        if (quantity <= 0) {
            // Remove item if quantity is 0 or negative
            removeFromCart(productId);
        } else {
            // Update quantity
            cart[itemIndex].quantity = quantity;
            
            // Save cart to storage and update UI
            saveCartToStorage();
            updateCartCount();
            
            // Reload cart items if on cart page
            if (window.location.pathname === '/checkout' || window.location.pathname === '/cart') {
                loadCartItems();
            }
        }
    }
}

// Calculate cart total
function calculateCartTotal() {
    return cart.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);
}

// Load cart items on cart/checkout page
function loadCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    const cartSummaryContainer = document.getElementById('cart-summary');
    const emptyCartMessage = document.getElementById('empty-cart-message');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        // Show empty cart message
        if (emptyCartMessage) {
            emptyCartMessage.style.display = 'block';
        }
        if (cartSummaryContainer) {
            cartSummaryContainer.style.display = 'none';
        }
        cartItemsContainer.innerHTML = '';
        return;
    }
    
    // Hide empty cart message and show summary
    if (emptyCartMessage) {
        emptyCartMessage.style.display = 'none';
    }
    if (cartSummaryContainer) {
        cartSummaryContainer.style.display = 'block';
    }
    
    // Clear container
    cartItemsContainer.innerHTML = '';
    
    // Add each cart item
    cart.forEach(item => {
        const product = item.product;
        const itemElement = document.createElement('div');
        itemElement.className = 'cart-item-row';
        itemElement.setAttribute('data-id', product._id);
        
        itemElement.innerHTML = `
            <div class="cart-item-image">
                <img src="/images/${product.image || 'apple.jpg'}" alt="${product.name}" onerror="this.src='/images/apple.jpg'">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-name">${product.name}</h3>
                <p class="cart-item-price">${formatPrice(item.price)}</p>
                <div class="cart-item-actions">
                    <div class="quantity-control">
                        <button class="quantity-btn decrease-quantity" data-id="${product._id}">-</button>
                        <input type="number" class="quantity-input" value="${item.quantity}" min="1" data-id="${product._id}">
                        <button class="quantity-btn increase-quantity" data-id="${product._id}">+</button>
                    </div>
                    <a href="#" class="remove-item" data-id="${product._id}">
                        <i class="fas fa-trash"></i> Remove
                    </a>
                </div>
            </div>
            <div class="cart-item-total">
                ${formatPrice(item.price * item.quantity)}
            </div>
        `;
        
        cartItemsContainer.appendChild(itemElement);
    });
    
    // Add event listeners to quantity controls and remove buttons
    setupCartItemEventListeners();
    
    // Setup checkout button
    setupCheckoutButton();
    
    // Update cart summary
    updateCartSummary();
}

// Setup checkout button
function setupCheckoutButton() {
    const checkoutButton = document.getElementById('checkout-btn');
    if (checkoutButton) {
        checkoutButton.addEventListener('click', function(e) {
            e.preventDefault();
            proceedToCheckout();
        });
    }
}

// Setup event listeners for cart item controls
function setupCartItemEventListeners() {
    // Decrease quantity buttons
    document.querySelectorAll('.decrease-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            const itemIndex = cart.findIndex(item => item.product._id === productId);
            
            if (itemIndex !== -1) {
                const newQuantity = cart[itemIndex].quantity - 1;
                updateCartItemQuantity(productId, newQuantity);
            }
        });
    });
    
    // Increase quantity buttons
    document.querySelectorAll('.increase-quantity').forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-id');
            const itemIndex = cart.findIndex(item => item.product._id === productId);
            
            if (itemIndex !== -1) {
                const newQuantity = cart[itemIndex].quantity + 1;
                updateCartItemQuantity(productId, newQuantity);
            }
        });
    });
    
    // Quantity input fields
    document.querySelectorAll('.quantity-input').forEach(input => {
        input.addEventListener('change', function() {
            const productId = this.getAttribute('data-id');
            const newQuantity = parseInt(this.value) || 1;
            updateCartItemQuantity(productId, newQuantity);
        });
    });
    
    // Remove buttons
    document.querySelectorAll('.remove-item').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.getAttribute('data-id');
            removeFromCart(productId);
        });
    });
}

// Update cart summary
function updateCartSummary() {
    const subtotalElement = document.getElementById('cart-subtotal');
    const taxElement = document.getElementById('cart-tax');
    const shippingElement = document.getElementById('cart-shipping');
    const totalElement = document.getElementById('cart-total');
    
    if (!subtotalElement || !totalElement) return;
    
    const subtotal = calculateCartTotal();
    const tax = subtotal * 0.08; // 8% tax
    const shipping = subtotal > 500 ? 0 : 50; // Free shipping over ₹500
    const total = subtotal + tax + shipping;
    
    subtotalElement.textContent = formatPrice(subtotal);
    if (taxElement) taxElement.textContent = formatPrice(tax);
    if (shippingElement) {
        if (shipping === 0) {
            shippingElement.textContent = 'Free';
        } else {
            shippingElement.textContent = formatPrice(shipping);
        }
    }
    totalElement.textContent = formatPrice(total);
    
    // Update checkout button state
    const checkoutButton = document.getElementById('checkout-btn');
    if (checkoutButton) {
        checkoutButton.disabled = cart.length === 0;
    }
}

// Format price
function formatPrice(price) {
    return '₹' + (parseFloat(price) / 100).toFixed(2);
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

// Proceed to checkout
function proceedToCheckout() {
    if (cart.length === 0) {
        showNotification('Your cart is empty', 'error');
        return;
    }
    
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
        // Redirect to login page with return URL
        window.location.href = `/login?redirect=${encodeURIComponent('/checkout')}`;
        return;
    }
    
    // Redirect to checkout page
    window.location.href = '/checkout';
}

// Export cart functions for use in other scripts
window.GreenCartCart = {
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    clearCart,
    calculateCartTotal,
    loadCartItems,
    proceedToCheckout
};