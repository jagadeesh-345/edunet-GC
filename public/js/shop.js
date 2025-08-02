/**
 * Shop page functionality for Green Cart
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize the shop page
    initShop();
});

/**
 * Initialize the shop page
 */
function initShop() {
    // Load products
    loadProducts();
    
    // Setup category filters
    setupCategoryFilters();
    
    // Setup sort options
    setupSortOptions();
    
    // Setup search functionality
    setupSearch();
    
    // Setup pagination
    setupPagination();
}

/**
 * Load products from API
 * @param {Object} options - Options for loading products
 * @param {string} options.category - Category filter
 * @param {string} options.search - Search query
 * @param {string} options.sort - Sort option
 * @param {number} options.page - Page number
 */
function loadProducts(options = {}) {
    const productsContainer = document.getElementById('products-container');
    const loadingElement = document.getElementById('loading-products');
    
    if (!productsContainer) return;
    
    // Show loading indicator
    if (loadingElement) {
        loadingElement.style.display = 'flex';
    }
    
    // Build query string
    const queryParams = new URLSearchParams();
    
    if (options.category && options.category !== 'all') {
        queryParams.append('category', options.category);
    }
    
    if (options.search) {
        queryParams.append('search', options.search);
    }
    
    if (options.sort) {
        queryParams.append('sort', options.sort);
    }
    
    if (options.page) {
        queryParams.append('page', options.page);
    }
    
    // Default limit
    queryParams.append('limit', '12');
    
    // Fetch products from API
    fetch(`/api/products?${queryParams.toString()}`)
        .then(response => response.json())
        .then(data => {
            // Hide loading indicator
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            if (data.success) {
                // Display products
                displayProducts(data.data);
                
                // Update pagination
                updatePagination(data.pagination);
                
                // Update product count
                updateProductCount(data.total);
            } else {
                // Show error message
                productsContainer.innerHTML = `
                    <div class="error-message">
                        <p>Failed to load products. Please try again.</p>
                    </div>
                `;
            }
        })
        .catch(error => {
            console.error('Error loading products:', error);
            
            // Hide loading indicator
            if (loadingElement) {
                loadingElement.style.display = 'none';
            }
            
            // Show error message
            productsContainer.innerHTML = `
                <div class="error-message">
                    <p>An error occurred while loading products. Please try again.</p>
                </div>
            `;
        });
}

/**
 * Display products in the grid
 * @param {Array} products - Array of product objects
 */
function displayProducts(products) {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;
    
    // Clear container
    productsContainer.innerHTML = '';
    
    if (products.length === 0) {
        // Show no products message
        productsContainer.innerHTML = `
            <div class="no-products-message">
                <p>No products found. Try a different search or category.</p>
            </div>
        `;
        return;
    }
    
    // Add each product to the grid
    products.forEach(product => {
        const productElement = document.createElement('div');
        productElement.className = 'product-card';
        
        // Calculate stock status
        let stockStatus = '';
        if (product.stock <= 0) {
            stockStatus = '<span class="out-of-stock">Out of Stock</span>';
        } else if (product.stock < 10) {
            stockStatus = `<span class="low-stock">Only ${product.stock} left</span>`;
        }
        
        productElement.innerHTML = `
            <div class="product-image">
                <img src="/images/${product.image}" alt="${product.name}" onerror="this.src='/images/apple.jpg'">
                ${product.name.toLowerCase().includes('organic') ? '<span class="organic-label">Organic</span>' : ''}
            </div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    ${product.sale_price ? `<span class="original-price">${formatPrice(product.price)}</span>` : ''}
                    ${formatPrice(product.sale_price || product.price)}
                </div>
                <div class="product-tags">
                    <span class="tag">${product.category}</span>
                    ${product.stock < 10 ? '<span class="tag">Low Stock</span>' : ''}
                </div>
                <button class="add-to-cart" data-product-id="${product._id}" ${product.stock <= 0 ? 'disabled' : ''}>
                    ${product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
            </div>
        `;
        
        productsContainer.appendChild(productElement);
    });
    
    // Setup add to cart buttons
    setupAddToCartButtons();
    
    // Setup view product buttons
    setupViewProductButtons();
}

/**
 * Setup add to cart buttons
 */
function setupAddToCartButtons() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            
            // Show loading state
            const originalText = this.innerHTML;
            this.disabled = true;
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
            
            // Fetch product details
            fetch(`/api/products/${productId}`)
                .then(response => response.json())
                .then(data => {
                    // Reset button state
                    this.disabled = false;
                    this.innerHTML = originalText;
                    
                    if (data.success) {
                        // Add product to cart
                        addToCart(data.data);
                        
                        // Show success notification
                        showNotification(`${data.data.name} added to cart`);
                    } else {
                        // Show error notification
                        showNotification('Failed to add product to cart', 'error');
                    }
                })
                .catch(error => {
                    console.error('Error adding to cart:', error);
                    
                    // Reset button state
                    this.disabled = false;
                    this.innerHTML = originalText;
                    
                    // Show error notification
                    showNotification('An error occurred while adding to cart', 'error');
                });
        });
    });
}

/**
 * Setup view product buttons
 */
function setupViewProductButtons() {
    const viewProductButtons = document.querySelectorAll('.view-product-btn');
    
    viewProductButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productId = this.getAttribute('data-product-id');
            window.location.href = `/product/${productId}`;
        });
    });
}

/**
 * Add product to cart
 * @param {Object} product - Product object
 */
function addToCart(product) {
    // Get current cart
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already in cart
    const existingProductIndex = cart.findIndex(item => item.product._id === product._id);
    
    if (existingProductIndex !== -1) {
        // Increment quantity if product already in cart
        cart[existingProductIndex].quantity += 1;
    } else {
        // Add new product to cart
        cart.push({
            product: {
                _id: product._id,
                name: product.name,
                price: product.price,
                image: product.image
            },
            price: product.price,
            quantity: 1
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
        cartCountElement.style.display = 'inline-flex';
    } else {
        cartCountElement.style.display = 'none';
    }
}

/**
 * Setup category filters
 */
function setupCategoryFilters() {
    const categorySelect = document.getElementById('category-filter');
    if (!categorySelect) return;
    
    categorySelect.addEventListener('change', function() {
        const category = this.value;
        
        // Update URL parameter
        const url = new URL(window.location);
        if (category === 'all') {
            url.searchParams.delete('category');
        } else {
            url.searchParams.set('category', category);
        }
        url.searchParams.delete('page'); // Reset page when changing category
        window.history.pushState({}, '', url);
        
        // Load products with category filter
        loadProducts({
            category,
            search: url.searchParams.get('search'),
            sort: url.searchParams.get('sort')
        });
    });
    
    // Set selected category from URL
    const url = new URL(window.location);
    const category = url.searchParams.get('category') || 'all';
    categorySelect.value = category;
}

/**
 * Setup sort options
 */
function setupSortOptions() {
    const sortSelect = document.getElementById('sort-select');
    if (!sortSelect) return;
    
    sortSelect.addEventListener('change', function() {
        // Get sort option
        const sort = this.value;
        
        // Update URL parameter
        const url = new URL(window.location);
        if (sort === 'default') {
            url.searchParams.delete('sort');
        } else {
            url.searchParams.set('sort', sort);
        }
        url.searchParams.delete('page'); // Reset page when changing sort
        window.history.pushState({}, '', url);
        
        // Load products with sort option
        loadProducts({
            category: url.searchParams.get('category'),
            search: url.searchParams.get('search'),
            sort
        });
    });
    
    // Set selected sort option from URL
    const url = new URL(window.location);
    const sort = url.searchParams.get('sort') || 'default';
    sortSelect.value = sort;
}

/**
 * Setup search functionality
 */
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    
    if (!searchInput || !searchBtn) return;
    
    const handleSearch = () => {
        const search = searchInput.value.trim();
        
        // Update URL parameter
        const url = new URL(window.location);
        if (search === '') {
            url.searchParams.delete('search');
        } else {
            url.searchParams.set('search', search);
        }
        url.searchParams.delete('page'); // Reset page when searching
        window.history.pushState({}, '', url);
        
        // Load products with search query
        loadProducts({
            category: url.searchParams.get('category'),
            search,
            sort: url.searchParams.get('sort')
        });
    };
    
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Set search input from URL
    const url = new URL(window.location);
    const search = url.searchParams.get('search') || '';
    searchInput.value = search;
}

/**
 * Setup pagination
 */
function setupPagination() {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    // Initial setup - will be updated by updatePagination
    paginationContainer.addEventListener('click', function(e) {
        if (e.target.tagName === 'A' && e.target.hasAttribute('data-page')) {
            e.preventDefault();
            
            // Get page number
            const page = e.target.getAttribute('data-page');
            
            // Update URL parameter
            const url = new URL(window.location);
            url.searchParams.set('page', page);
            window.history.pushState({}, '', url);
            
            // Scroll to top of products
            const productsSection = document.getElementById('products-section');
            if (productsSection) {
                productsSection.scrollIntoView({ behavior: 'smooth' });
            }
            
            // Load products for page
            loadProducts({
                category: url.searchParams.get('category'),
                search: url.searchParams.get('search'),
                sort: url.searchParams.get('sort'),
                page
            });
        }
    });
}

/**
 * Update pagination based on API response
 * @param {Object} pagination - Pagination object from API
 */
function updatePagination(pagination) {
    const paginationContainer = document.getElementById('pagination');
    if (!paginationContainer) return;
    
    // Clear container
    paginationContainer.innerHTML = '';
    
    // Don't show pagination if only one page
    if (pagination.pages <= 1) {
        return;
    }
    
    // Create pagination HTML
    let paginationHTML = '';
    
    // Previous button
    if (pagination.page > 1) {
        paginationHTML += `<a href="#" data-page="${pagination.page - 1}" class="pagination-prev"><i class="fas fa-chevron-left"></i></a>`;
    } else {
        paginationHTML += `<span class="pagination-prev disabled"><i class="fas fa-chevron-left"></i></span>`;
    }
    
    // Page numbers
    const maxPages = 5; // Maximum number of page links to show
    let startPage = Math.max(1, pagination.page - Math.floor(maxPages / 2));
    let endPage = Math.min(pagination.pages, startPage + maxPages - 1);
    
    // Adjust start page if end page is maxPages
    if (endPage - startPage + 1 < maxPages && startPage > 1) {
        startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    // First page
    if (startPage > 1) {
        paginationHTML += `<a href="#" data-page="1">1</a>`;
        if (startPage > 2) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
    }
    
    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
        if (i === pagination.page) {
            paginationHTML += `<span class="pagination-current">${i}</span>`;
        } else {
            paginationHTML += `<a href="#" data-page="${i}">${i}</a>`;
        }
    }
    
    // Last page
    if (endPage < pagination.pages) {
        if (endPage < pagination.pages - 1) {
            paginationHTML += `<span class="pagination-ellipsis">...</span>`;
        }
        paginationHTML += `<a href="#" data-page="${pagination.pages}">${pagination.pages}</a>`;
    }
    
    // Next button
    if (pagination.page < pagination.pages) {
        paginationHTML += `<a href="#" data-page="${pagination.page + 1}" class="pagination-next"><i class="fas fa-chevron-right"></i></a>`;
    } else {
        paginationHTML += `<span class="pagination-next disabled"><i class="fas fa-chevron-right"></i></span>`;
    }
    
    // Update pagination container
    paginationContainer.innerHTML = paginationHTML;
}

/**
 * Update product count
 * @param {number} count - Total number of products
 */
function updateProductCount(count) {
    const productCountElement = document.getElementById('product-count');
    if (!productCountElement) return;
    
    productCountElement.textContent = `${count} product${count !== 1 ? 's' : ''}`;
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

// Initialize cart count on page load
updateCartCount();