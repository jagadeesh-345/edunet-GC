/**
 * Checkout functionality for Green Cart
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the checkout page
    initCheckout();
});

/**
 * Initialize the checkout page
 */
function initCheckout() {
    // Load cart items
    loadCartItems();
    
    // Calculate and display order summary
    updateOrderSummary();
    
    // Setup checkout form
    setupCheckoutForm();
    
    // Setup shipping method selection
    setupShippingMethods();
    
    // Setup payment method selection
    setupPaymentMethods();
}

/**
 * Load cart items from local storage and display them
 */
function loadCartItems() {
    const cartItemsContainer = document.getElementById('checkout-items');
    if (!cartItemsContainer) return;
    
    // Get cart items from local storage
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cartItems.length === 0) {
        // Redirect to cart page if cart is empty
        window.location.href = '/cart';
        return;
    }
    
    // Clear container
    cartItemsContainer.innerHTML = '';
    
    // Add each item to the container
    cartItems.forEach(item => {
        const itemElement = document.createElement('div');
        itemElement.className = 'checkout-item';
        itemElement.innerHTML = `
            <div class="checkout-item-image">
                <img src="/images/${item.product.image}" alt="${item.product.name}">
            </div>
            <div class="checkout-item-details">
                <h4>${item.product.name}</h4>
                <p class="checkout-item-price">${formatPrice(item.price)} × ${item.quantity}</p>
            </div>
            <div class="checkout-item-total">
                ${formatPrice(item.price * item.quantity)}
            </div>
        `;
        
        cartItemsContainer.appendChild(itemElement);
    });
}

/**
 * Update the order summary with subtotal, tax, shipping, and total
 */
function updateOrderSummary() {
    const subtotalElement = document.getElementById('checkout-subtotal');
    const taxElement = document.getElementById('checkout-tax');
    const shippingElement = document.getElementById('checkout-shipping');
    const totalElement = document.getElementById('checkout-total');
    
    if (!subtotalElement || !taxElement || !shippingElement || !totalElement) return;
    
    // Get cart items from local storage
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Calculate subtotal
    const subtotal = cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    
    // Calculate tax (assume 8%)
    const taxRate = 0.08;
    const tax = subtotal * taxRate;
    
    // Get selected shipping method
    const shippingMethod = document.querySelector('input[name="shipping_method"]:checked');
    const shippingCost = shippingMethod ? parseFloat(shippingMethod.value) : 5.99;
    
    // Calculate total
    const total = subtotal + tax + shippingCost;
    
    // Update elements
    subtotalElement.textContent = formatPrice(subtotal);
    taxElement.textContent = formatPrice(tax);
    shippingElement.textContent = formatPrice(shippingCost);
    totalElement.textContent = formatPrice(total);
}

/**
 * Setup shipping method selection
 */
function setupShippingMethods() {
    const shippingMethods = document.querySelectorAll('input[name="shipping_method"]');
    
    shippingMethods.forEach(method => {
        method.addEventListener('change', function() {
            updateOrderSummary();
        });
    });
}

/**
 * Setup payment method selection
 */
function setupPaymentMethods() {
    const paymentMethods = document.querySelectorAll('input[name="payment_method"]');
    const creditCardForm = document.getElementById('credit-card-form');
    
    if (!paymentMethods || !creditCardForm) return;
    
    paymentMethods.forEach(method => {
        method.addEventListener('change', function() {
            if (this.value === 'credit_card') {
                creditCardForm.style.display = 'block';
            } else {
                creditCardForm.style.display = 'none';
            }
        });
    });
}

/**
 * Setup checkout form submission
 */
function setupCheckoutForm() {
    const checkoutForm = document.getElementById('checkout-form');
    if (!checkoutForm) return;
    
    checkoutForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateCheckoutForm()) {
            return;
        }
        
        // Show loading state
        const submitButton = checkoutForm.querySelector('button[type="submit"]');
        const originalButtonText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Processing...';
        
        // Get form data
        const formData = new FormData(checkoutForm);
        const orderData = {
            shipping_address: {
                first_name: formData.get('first_name'),
                last_name: formData.get('last_name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                address: formData.get('address'),
                city: formData.get('city'),
                state: formData.get('state'),
                zip: formData.get('zip'),
                country: formData.get('country')
            },
            shipping_method: formData.get('shipping_method'),
            payment_method: formData.get('payment_method'),
            items: JSON.parse(localStorage.getItem('cart')) || [],
            subtotal: calculateSubtotal(),
            tax: calculateTax(),
            shipping: calculateShipping(),
            total: calculateTotal()
        };
        
        // If payment method is credit card, add card details
        if (orderData.payment_method === 'credit_card') {
            orderData.payment_details = {
                card_number: formData.get('card_number'),
                card_name: formData.get('card_name'),
                card_expiry: formData.get('card_expiry'),
                card_cvv: formData.get('card_cvv')
            };
        }
        
        // Send order to server
        const token = localStorage.getItem('token');
        
        fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(orderData)
        })
        .then(response => response.json())
        .then(data => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            if (data.success) {
                // Clear cart
                localStorage.removeItem('cart');
                
                // Show success notification
                showNotification('Order placed successfully!');
                
                // Redirect to order success page
                setTimeout(() => {
                    window.location.href = `/order-success?id=${data.order._id}`;
                }, 1000);
            } else {
                // Show error notification
                showNotification(data.message || 'Failed to place order. Please try again.', 'error');
            }
        })
        .catch(error => {
            // Reset button state
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;
            
            // Show error notification
            console.error('Order error:', error);
            showNotification('An error occurred while placing your order. Please try again.', 'error');
        });
    });
}

/**
 * Validate checkout form
 * @returns {boolean} True if form is valid, false otherwise
 */
function validateCheckoutForm() {
    const form = document.getElementById('checkout-form');
    if (!form) return false;
    
    // Get required fields
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    // Check each required field
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            // Add error class
            field.classList.add('error');
            isValid = false;
            
            // Show error message
            const errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.textContent = 'This field is required';
            
            // Remove existing error message
            const existingError = field.parentNode.querySelector('.error-message');
            if (existingError) {
                field.parentNode.removeChild(existingError);
            }
            
            // Add error message after field
            field.parentNode.appendChild(errorElement);
        } else {
            // Remove error class
            field.classList.remove('error');
            
            // Remove error message
            const existingError = field.parentNode.querySelector('.error-message');
            if (existingError) {
                field.parentNode.removeChild(existingError);
            }
        }
    });
    
    // Validate email format
    const emailField = form.querySelector('input[name="email"]');
    if (emailField && emailField.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailField.value.trim())) {
            // Add error class
            emailField.classList.add('error');
            isValid = false;
            
            // Show error message
            const errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.textContent = 'Please enter a valid email address';
            
            // Remove existing error message
            const existingError = emailField.parentNode.querySelector('.error-message');
            if (existingError) {
                emailField.parentNode.removeChild(existingError);
            }
            
            // Add error message after field
            emailField.parentNode.appendChild(errorElement);
        }
    }
    
    // Validate phone format
    const phoneField = form.querySelector('input[name="phone"]');
    if (phoneField && phoneField.value.trim()) {
        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(phoneField.value.replace(/[\s-()]/g, ''))) {
            // Add error class
            phoneField.classList.add('error');
            isValid = false;
            
            // Show error message
            const errorElement = document.createElement('div');
            errorElement.className = 'error-message';
            errorElement.textContent = 'Please enter a valid 10-digit phone number';
            
            // Remove existing error message
            const existingError = phoneField.parentNode.querySelector('.error-message');
            if (existingError) {
                phoneField.parentNode.removeChild(existingError);
            }
            
            // Add error message after field
            phoneField.parentNode.appendChild(errorElement);
        }
    }
    
    // Validate credit card if payment method is credit card
    const paymentMethod = form.querySelector('input[name="payment_method"]:checked');
    if (paymentMethod && paymentMethod.value === 'credit_card') {
        // Validate card number
        const cardNumberField = form.querySelector('input[name="card_number"]');
        if (cardNumberField && cardNumberField.value.trim()) {
            const cardNumberRegex = /^\d{16}$/;
            if (!cardNumberRegex.test(cardNumberField.value.replace(/\s/g, ''))) {
                // Add error class
                cardNumberField.classList.add('error');
                isValid = false;
                
                // Show error message
                const errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                errorElement.textContent = 'Please enter a valid 16-digit card number';
                
                // Remove existing error message
                const existingError = cardNumberField.parentNode.querySelector('.error-message');
                if (existingError) {
                    cardNumberField.parentNode.removeChild(existingError);
                }
                
                // Add error message after field
                cardNumberField.parentNode.appendChild(errorElement);
            }
        }
        
        // Validate card expiry
        const cardExpiryField = form.querySelector('input[name="card_expiry"]');
        if (cardExpiryField && cardExpiryField.value.trim()) {
            const cardExpiryRegex = /^(0[1-9]|1[0-2])\/\d{2}$/;
            if (!cardExpiryRegex.test(cardExpiryField.value.trim())) {
                // Add error class
                cardExpiryField.classList.add('error');
                isValid = false;
                
                // Show error message
                const errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                errorElement.textContent = 'Please enter a valid expiry date (MM/YY)';
                
                // Remove existing error message
                const existingError = cardExpiryField.parentNode.querySelector('.error-message');
                if (existingError) {
                    cardExpiryField.parentNode.removeChild(existingError);
                }
                
                // Add error message after field
                cardExpiryField.parentNode.appendChild(errorElement);
            }
        }
        
        // Validate CVV
        const cardCvvField = form.querySelector('input[name="card_cvv"]');
        if (cardCvvField && cardCvvField.value.trim()) {
            const cardCvvRegex = /^\d{3,4}$/;
            if (!cardCvvRegex.test(cardCvvField.value.trim())) {
                // Add error class
                cardCvvField.classList.add('error');
                isValid = false;
                
                // Show error message
                const errorElement = document.createElement('div');
                errorElement.className = 'error-message';
                errorElement.textContent = 'Please enter a valid CVV (3 or 4 digits)';
                
                // Remove existing error message
                const existingError = cardCvvField.parentNode.querySelector('.error-message');
                if (existingError) {
                    cardCvvField.parentNode.removeChild(existingError);
                }
                
                // Add error message after field
                cardCvvField.parentNode.appendChild(errorElement);
            }
        }
    }
    
    return isValid;
}

/**
 * Calculate subtotal from cart items
 * @returns {number} Subtotal
 */
function calculateSubtotal() {
    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
}

/**
 * Calculate tax from subtotal
 * @returns {number} Tax amount
 */
function calculateTax() {
    const taxRate = 0.08; // 8%
    return calculateSubtotal() * taxRate;
}

/**
 * Calculate shipping cost
 * @returns {number} Shipping cost
 */
function calculateShipping() {
    const shippingMethod = document.querySelector('input[name="shipping_method"]:checked');
    return shippingMethod ? parseFloat(shippingMethod.value) : 5.99;
}

/**
 * Calculate total order amount
 * @returns {number} Total amount
 */
function calculateTotal() {
    return calculateSubtotal() + calculateTax() + calculateShipping();
}

/**
 * Format price as currency
 * @param {number} price - Price to format
 * @returns {string} Formatted price
 */
function formatPrice(price) {
    return '₹' + (price / 100).toFixed(2);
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