/**
 * LUMIÈRE - Premium Fashion E-Commerce
 * Main JavaScript v1.0
 * ============================================
 */

'use strict';

// ============================================
// Global Variables & State
// ============================================
let products = [];
let cart = JSON.parse(localStorage.getItem('lumiere_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('lumiere_wishlist')) || [];
let currentUser = JSON.parse(localStorage.getItem('lumiere_user')) || null;
let adminProducts = JSON.parse(localStorage.getItem('lumiere_admin_products')) || [];

// ============================================
// Page Loader
// ============================================
$(window).on('load', function() {
    setTimeout(function() {
        $('.page-loader').addClass('hidden');
    }, 1500);
});

// ============================================
// Document Ready
// ============================================
$(document).ready(function() {
    initTheme();
    initNavbar();
    initHeroSlider();
    loadProducts();
    updateCartBadge();
    initScrollEffects();
    initSearch();
    initAOS();
    initNewsletter();
    initContactForm();
    initCountdownTimer();
    
    // Page-specific initialization
    const page = $('body').data('page');
    if (page === 'cart') initCartPage();
    if (page === 'checkout') initCheckoutPage();
    if (page === 'login') initAuthPage();
    if (page === 'admin') initAdminPanel();
});

// ============================================
// Theme / Dark Mode
// ============================================
function initTheme() {
    const savedTheme = localStorage.getItem('lumiere_theme') || 'light';
    $('html').attr('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
    
    $(document).on('click', '.dark-mode-toggle', function() {
        const current = $('html').attr('data-theme');
        const newTheme = current === 'dark' ? 'light' : 'dark';
        $('html').attr('data-theme', newTheme);
        localStorage.setItem('lumiere_theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const icon = theme === 'dark' ? '🌙' : '☀️';
    $('.toggle-ball').text(icon);
}

// ============================================
// Navbar
// ============================================
function initNavbar() {
    // Scroll effect
    $(window).on('scroll', function() {
        if ($(this).scrollTop() > 50) {
            $('.navbar-lumiere').addClass('scrolled');
        } else {
            $('.navbar-lumiere').removeClass('scrolled');
        }
    });
    
    // Active link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    $(`.nav-link-custom[href="${currentPage}"]`).addClass('active');

    // Close mobile offcanvas when a nav link is tapped
    const offcanvasEl = document.getElementById('navbarOffcanvas');
    if (offcanvasEl && typeof bootstrap !== 'undefined') {
        const offcanvas = bootstrap.Offcanvas.getOrCreateInstance(offcanvasEl);
        $(document).on('click', '.navbar-nav-mobile .nav-link-custom', function() {
            offcanvas.hide();
        });
    }
}

// ============================================
// Hero Slider
// ============================================
function initHeroSlider() {
    const $slides = $('.hero-slide');
    const $indicators = $('.hero-indicator');
    let currentSlide = 0;
    let slideInterval;
    const SLIDE_DURATION = 6000;
    
    if ($slides.length === 0) return;
    
    function goToSlide(index) {
        $slides.removeClass('active');
        $indicators.removeClass('active');
        $slides.eq(index).addClass('active');
        $indicators.eq(index).addClass('active');
        currentSlide = index;
    }
    
    function nextSlide() {
        const next = (currentSlide + 1) % $slides.length;
        goToSlide(next);
    }
    
    function startAutoplay() {
        slideInterval = setInterval(nextSlide, SLIDE_DURATION);
    }
    
    function stopAutoplay() {
        clearInterval(slideInterval);
    }
    
    // Initialize
    goToSlide(0);
    startAutoplay();
    
    // Indicator clicks
    $indicators.on('click', function() {
        stopAutoplay();
        goToSlide($(this).index());
        startAutoplay();
    });
    
    // Pause on hover
    $('.hero-section').on('mouseenter', stopAutoplay).on('mouseleave', startAutoplay);
}

// ============================================
// Load Products from JSON
// ============================================
function loadProducts() {
    // Try loading from localStorage admin products first
    if (adminProducts.length > 0) {
        products = adminProducts;
        renderProducts();
        return;
    }
    
    // Inline product data (in production, this would be fetched from products.json)
    products = getProductData();
    
    // Also try fetching from file
    $.getJSON('assets/data/products.json')
        .done(function(data) {
            if (data && data.products) {
                products = data.products;
                // Merge with admin products
                if (adminProducts.length > 0) {
                    products = [...products, ...adminProducts.filter(ap => 
                        !products.find(p => p.id === ap.id)
                    )];
                }
            }
            renderProducts();
        })
        .fail(function() {
            // Use inline data
            renderProducts();
        });
}

function getProductData() {
    return [
        {
            id: 1, name: "Ethereal Rose Unstitched", price: 4500, originalPrice: 6000,
            category: "unstitched", collection: "summer",
            image: "assets/images/Ethereal Rose Unstitched.webp",
            description: "Premium lawn fabric with intricate embroidery work.",
            badge: "Sale", rating: 4.5, reviews: 128,
            sizes: ["S", "M", "L", "XL"], colors: ["Rose Pink", "Ivory", "Sage Green"],
            fabric: "Premium Lawn", pieces: 3
        },
        {
            id: 2, name: "Midnight Velvet Pret", price: 8900, originalPrice: 8900,
            category: "pret", collection: "winter",
            image: "assets/images/Midnight Velvet Pret.webp",
            description: "Luxurious velvet ready-to-wear outfit with gold thread work.",
            badge: "New", rating: 4.8, reviews: 89,
            sizes: ["S", "M", "L"], colors: ["Midnight Blue", "Black", "Burgundy"],
            fabric: "Premium Velvet", pieces: 2
        },
        {
            id: 3, name: "Golden Festive Luxury", price: 15500, originalPrice: 18000,
            category: "luxury", collection: "festive",
            image: "assets/images/Golden Festive Luxury.webp",
            description: "Handcrafted luxury ensemble with zardozi and pearl work.",
            badge: "Luxury", rating: 4.9, reviews: 45,
            sizes: ["S", "M", "L", "XL"], colors: ["Gold", "Champagne", "Ivory"],
            fabric: "Organza Silk", pieces: 3
        },
        {
            id: 4, name: "Spring Bloom Cotton", price: 3200, originalPrice: 3200,
            category: "unstitched", collection: "summer",
            image: "assets/images/Spring Bloom Cotton.webp",
            description: "Fresh cotton prints perfect for everyday summer wear.",
            badge: "", rating: 4.3, reviews: 210,
            sizes: ["S", "M", "L", "XL", "XXL"], colors: ["White Floral", "Blue Print", "Yellow"],
            fabric: "Pure Cotton", pieces: 3
        },
        {
            id: 5, name: "Royal Bridal Collection", price: 45000, originalPrice: 52000,
            category: "luxury", collection: "festive",
            image: "assets/images/Royal Bridal Collection.jpg",
            description: "Exquisite bridal wear with heavy hand embroidery.",
            badge: "Bridal", rating: 5.0, reviews: 32,
            sizes: ["Custom"], colors: ["Deep Red", "Maroon", "Royal Gold"],
            fabric: "Pure Silk", pieces: 4
        },
        {
            id: 6, name: "Casual Chic Kurti", price: 2800, originalPrice: 3500,
            category: "pret", collection: "summer",
            image: "assets/images/Casual Chic Kurti.webp",
            description: "Trendy casual kurti with modern cuts and contemporary prints.",
            badge: "Trending", rating: 4.6, reviews: 340,
            sizes: ["XS", "S", "M", "L", "XL"], colors: ["Teal", "Coral", "Lavender"],
            fabric: "Cambric", pieces: 1
        },
        {
            id: 7, name: "Winter Shawl Collection", price: 6700, originalPrice: 6700,
            category: "unstitched", collection: "winter",
            image: "assets/images/Winter Shawl Collection.webp",
            description: "Warm khaddar suit with premium quality shawl dupatta.",
            badge: "Winter", rating: 4.4, reviews: 156,
            sizes: ["M", "L", "XL"], colors: ["Maroon", "Forest Green", "Navy"],
            fabric: "Khaddar", pieces: 3
        },
        {
            id: 8, name: "Pastel Dream Formal", price: 12000, originalPrice: 14500,
            category: "pret", collection: "festive",
            image: "assets/images/Pastel Dream Formal.webp",
            description: "Elegant formal wear in pastel shades with delicate lacework.",
            badge: "Bestseller", rating: 4.7, reviews: 198,
            sizes: ["S", "M", "L"], colors: ["Powder Blue", "Blush Pink", "Mint"],
            fabric: "Chiffon", pieces: 2
        },
        {
            id: 9, name: "Sapphire Embroidered Suit", price: 5800, originalPrice: 7200,
            category: "unstitched", collection: "summer",
            image: "assets/images/Sapphire Embroidered Suit.jpg",
            description: "Beautifully embroidered lawn suit with chiffon dupatta.",
            badge: "Hot", rating: 4.5, reviews: 267,
            sizes: ["S", "M", "L", "XL"], colors: ["Sapphire", "Emerald", "Ruby"],
            fabric: "Swiss Lawn", pieces: 3
        },
        {
            id: 10, name: "Noir Evening Gown", price: 22000, originalPrice: 22000,
            category: "luxury", collection: "festive",
            image: "assets/images/Noir Evening Gown.webp",
            description: "Stunning black evening gown with sequin and crystal embellishments.",
            badge: "Premium", rating: 4.9, reviews: 67,
            sizes: ["S", "M", "L"], colors: ["Noir Black", "Deep Purple", "Emerald"],
            fabric: "Silk Satin", pieces: 1
        },
        {
            id: 11, name: "Daisy Print Lawn", price: 2500, originalPrice: 2500,
            category: "unstitched", collection: "summer",
            image: "assets/images/5423-DAISY.webp",
            description: "Fresh daisy print lawn fabric for casual summer styling.",
            badge: "", rating: 4.2, reviews: 445,
            sizes: ["S", "M", "L", "XL", "XXL"], colors: ["White Daisy", "Yellow Daisy", "Pink Daisy"],
            fabric: "Lawn", pieces: 3
        },
        {
            id: 12, name: "Karandi Winter Elegance", price: 7500, originalPrice: 9000,
            category: "pret", collection: "winter",
            image: "assets/images/44.webp",
            description: "Premium karandi fabric with wool shawl for winter elegance.",
            badge: "Sale", rating: 4.6, reviews: 123,
            sizes: ["M", "L", "XL"], colors: ["Camel", "Olive", "Charcoal"],
            fabric: "Karandi", pieces: 3
        }
    ];
}

// ============================================
// Render Products
// ============================================
function renderProducts(filteredProducts = null) {
    const displayProducts = filteredProducts || products;
    
    // Home page - Featured products
    renderProductsToContainer('#featured-products', displayProducts.slice(0, 8));
    
    // Home page - Trending carousel
    renderProductsToContainer('#trending-products', displayProducts.filter(p => 
        ['Trending', 'Bestseller', 'Hot', 'New'].includes(p.badge)
    ));
    
    // Products page
    renderProductsToContainer('#all-products', displayProducts);
    
    // Collection page
    renderCollectionProducts(displayProducts);
    
    // Update product count
    $('.product-count span').text(displayProducts.length);
}

function renderProductsToContainer(selector, productList) {
    const $container = $(selector);
    if ($container.length === 0 || productList.length === 0) return;
    
    $container.empty();
    
    productList.forEach((product, index) => {
        const discount = product.originalPrice > product.price ? 
            Math.round((1 - product.price / product.originalPrice) * 100) : 0;
        
        const stars = generateStars(product.rating);
        const badgeClass = getBadgeClass(product.badge);
        const isWishlisted = wishlist.includes(product.id);
        
        const card = `
            <div class="col-lg-3 col-md-4 col-sm-6 col-6 product-item" 
                 data-category="${product.category}" 
                 data-collection="${product.collection}"
                 data-aos="fade-up" 
                 data-aos-delay="${index * 50}">
                <div class="product-card">
                    <div class="product-image-wrapper">
                        <img src="${product.image}" alt="${product.name}" loading="lazy">
                        ${product.badge ? `<span class="product-badge ${badgeClass}">${product.badge}</span>` : ''}
                        <div class="product-actions">
                            <button class="product-action-btn wishlist-btn ${isWishlisted ? 'heart-active' : ''}" 
                                    data-id="${product.id}" title="Add to Wishlist">
                                <i class="fas fa-heart"></i>
                            </button>
                            <button class="product-action-btn quick-view-btn" 
                                    data-id="${product.id}" title="Quick View">
                                <i class="fas fa-eye"></i>
                            </button>
                        </div>
                        <button class="quick-add-btn" data-id="${product.id}">
                            <i class="fas fa-shopping-bag me-2"></i>Add to Bag
                        </button>
                    </div>
                    <div class="product-info">
                        <div class="product-category-tag">${product.category}</div>
                        <h5 class="product-name">${product.name}</h5>
                        <div class="product-rating">
                            ${stars}
                            <span>(${product.reviews})</span>
                        </div>
                        <div class="product-price-row">
                            <span class="product-price">PKR ${product.price.toLocaleString()}</span>
                            ${discount > 0 ? `
                                <span class="product-original-price">PKR ${product.originalPrice.toLocaleString()}</span>
                                <span class="product-discount">-${discount}%</span>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        $container.append(card);
    });
}

function renderCollectionProducts(productList) {
    ['summer', 'winter', 'festive'].forEach(collection => {
        const $container = $(`#${collection}-products`);
        if ($container.length === 0) return;
        
        const filtered = productList.filter(p => p.collection === collection);
        $container.empty();
        
        filtered.forEach((product, index) => {
            const discount = product.originalPrice > product.price ? 
                Math.round((1 - product.price / product.originalPrice) * 100) : 0;
            const stars = generateStars(product.rating);
            const badgeClass = getBadgeClass(product.badge);
            
            const card = `
                <div class="col-lg-4 col-md-6 col-sm-6" data-aos="fade-up" data-aos-delay="${index * 100}">
                    <div class="product-card">
                        <div class="product-image-wrapper">
                            <img src="${product.image}" alt="${product.name}" loading="lazy">
                            ${product.badge ? `<span class="product-badge ${badgeClass}">${product.badge}</span>` : ''}
                            <div class="product-actions">
                                <button class="product-action-btn wishlist-btn" data-id="${product.id}">
                                    <i class="fas fa-heart"></i>
                                </button>
                                <button class="product-action-btn quick-view-btn" data-id="${product.id}">
                                    <i class="fas fa-eye"></i>
                                </button>
                            </div>
                            <button class="quick-add-btn" data-id="${product.id}">
                                <i class="fas fa-shopping-bag me-2"></i>Add to Bag
                            </button>
                        </div>
                        <div class="product-info">
                            <div class="product-category-tag">${product.category}</div>
                            <h5 class="product-name">${product.name}</h5>
                            <div class="product-rating">${stars}<span>(${product.reviews})</span></div>
                            <div class="product-price-row">
                                <span class="product-price">PKR ${product.price.toLocaleString()}</span>
                                ${discount > 0 ? `
                                    <span class="product-original-price">PKR ${product.originalPrice.toLocaleString()}</span>
                                    <span class="product-discount">-${discount}%</span>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            
            $container.append(card);
        });
    });
}

// ============================================
// Utility Functions
// ============================================
function generateStars(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        if (i <= Math.floor(rating)) {
            stars += '<i class="fas fa-star"></i>';
        } else if (i - 0.5 <= rating) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        } else {
            stars += '<i class="far fa-star"></i>';
        }
    }
    return stars;
}

function getBadgeClass(badge) {
    const classes = {
        'Sale': 'badge-sale', 'New': 'badge-new', 'Luxury': 'badge-luxury',
        'Trending': 'badge-trending', 'Hot': 'badge-hot', 'Bestseller': 'badge-bestseller',
        'Winter': 'badge-winter', 'Bridal': 'badge-bridal', 'Premium': 'badge-premium'
    };
    return classes[badge] || 'badge-new';
}

function formatPrice(price) {
    return 'PKR ' + price.toLocaleString();
}

// ============================================
// Product Filters
// ============================================
$(document).on('click', '.filter-tab', function() {
    const category = $(this).data('filter');
    
    $('.filter-tab').removeClass('active');
    $(this).addClass('active');
    
    if (category === 'all') {
        renderProducts();
    } else {
        const filtered = products.filter(p => p.category === category);
        renderProducts(filtered);
    }
});

// Sort functionality
$(document).on('change', '.sort-select', function() {
    const sortBy = $(this).val();
    let sorted = [...products];
    
    switch(sortBy) {
        case 'price-low':
            sorted.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sorted.sort((a, b) => b.price - a.price);
            break;
        case 'name-az':
            sorted.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'rating':
            sorted.sort((a, b) => b.rating - a.rating);
            break;
        case 'newest':
        default:
            // Keep original order
            break;
    }
    
    renderProducts(sorted);
});

// ============================================
// Cart Functionality
// ============================================
function addToCart(productId, quantity = 1) {
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            quantity: quantity
        });
    }
    
    saveCart();
    updateCartBadge();
    showToast('Added to Bag', `${product.name} has been added to your shopping bag.`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== parseInt(productId));
    saveCart();
    updateCartBadge();
    if ($('body').data('page') === 'cart') renderCartPage();
}

function updateCartQuantity(productId, newQuantity) {
    const item = cart.find(i => i.id === parseInt(productId));
    if (item) {
        item.quantity = Math.max(1, newQuantity);
        saveCart();
        if ($('body').data('page') === 'cart') renderCartPage();
    }
}

function saveCart() {
    localStorage.setItem('lumiere_cart', JSON.stringify(cart));
}

function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    $('.cart-badge').text(totalItems);
    
    if (totalItems > 0) {
        $('.cart-badge').show();
    } else {
        $('.cart-badge').hide();
    }
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Add to cart button clicks
$(document).on('click', '.quick-add-btn', function(e) {
    e.preventDefault();
    e.stopPropagation();
    const productId = $(this).data('id');
    addToCart(productId);
    
    // Button animation
    const $btn = $(this);
    $btn.html('<i class="fas fa-check me-2"></i>Added!');
    setTimeout(() => {
        $btn.html('<i class="fas fa-shopping-bag me-2"></i>Add to Bag');
    }, 2000);
});

// ============================================
// Cart Page
// ============================================
function initCartPage() {
    renderCartPage();
}

function renderCartPage() {
    const $cartContainer = $('#cart-items');
    const $cartEmpty = $('#cart-empty');
    const $cartContent = $('#cart-content');
    
    if (cart.length === 0) {
        $cartEmpty.show();
        $cartContent.hide();
        return;
    }
    
    $cartEmpty.hide();
    $cartContent.show();
    $cartContainer.empty();
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        const row = `
            <tr data-id="${item.id}">
                <td>
                    <div class="cart-product-info">
                        <img src="${item.image}" alt="${item.name}" class="cart-product-img">
                        <div>
                            <div class="cart-product-name">${item.name}</div>
                            <div class="cart-product-category">${item.category}</div>
                        </div>
                    </div>
                </td>
                <td class="cart-price">${formatPrice(item.price)}</td>
                <td>
                    <div class="quantity-control">
                        <button class="quantity-btn qty-decrease" data-id="${item.id}">−</button>
                        <input type="text" class="quantity-value" value="${item.quantity}" readonly>
                        <button class="quantity-btn qty-increase" data-id="${item.id}">+</button>
                    </div>
                </td>
                <td class="cart-price item-total">${formatPrice(itemTotal)}</td>
                <td>
                    <button class="cart-remove" data-id="${item.id}" title="Remove">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            </tr>
        `;
        $cartContainer.append(row);
    });
    
    updateCartSummary();
}

function updateCartSummary() {
    const subtotal = getCartTotal();
    const shipping = subtotal > 5000 ? 0 : 250;
    const total = subtotal + shipping;
    
    $('#cart-subtotal').text(formatPrice(subtotal));
    $('#cart-shipping').text(shipping === 0 ? 'FREE' : formatPrice(shipping));
    $('#cart-total').text(formatPrice(total));
}

// Cart event handlers
$(document).on('click', '.qty-increase', function() {
    const id = $(this).data('id');
    const item = cart.find(i => i.id === parseInt(id));
    if (item) updateCartQuantity(id, item.quantity + 1);
});

$(document).on('click', '.qty-decrease', function() {
    const id = $(this).data('id');
    const item = cart.find(i => i.id === parseInt(id));
    if (item && item.quantity > 1) updateCartQuantity(id, item.quantity - 1);
});

$(document).on('click', '.cart-remove', function() {
    const id = $(this).data('id');
    removeFromCart(id);
    showToast('Removed', 'Item removed from your bag.', 'info');
});

// Coupon code
$(document).on('click', '#apply-coupon', function() {
    const code = $('#coupon-code').val().trim().toUpperCase();
    if (code === 'LUMIERE20') {
        const discount = getCartTotal() * 0.20;
        showToast('Coupon Applied!', `You saved ${formatPrice(discount)}!`, 'success');
        // Update summary with discount
        const subtotal = getCartTotal();
        const discountedTotal = subtotal - discount;
        const shipping = discountedTotal > 5000 ? 0 : 250;
        $('#cart-subtotal').text(formatPrice(subtotal));
        $('#cart-discount').text(`-${formatPrice(discount)}`).parent().show();
        $('#cart-total').text(formatPrice(discountedTotal + shipping));
    } else if (code) {
        showToast('Invalid Coupon', 'The coupon code is not valid.', 'error');
    }
});

// ============================================
// Wishlist
// ============================================
$(document).on('click', '.wishlist-btn', function(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const id = parseInt($(this).data('id'));
    const index = wishlist.indexOf(id);
    
    if (index > -1) {
        wishlist.splice(index, 1);
        $(this).removeClass('heart-active');
        showToast('Removed', 'Removed from wishlist.', 'info');
    } else {
        wishlist.push(id);
        $(this).addClass('heart-active');
        showToast('Wishlisted', 'Added to your wishlist!', 'success');
    }
    
    localStorage.setItem('lumiere_wishlist', JSON.stringify(wishlist));
});

// ============================================
// Quick View Modal
// ============================================
$(document).on('click', '.quick-view-btn', function(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const productId = $(this).data('id');
    const product = products.find(p => p.id === parseInt(productId));
    if (!product) return;
    
    const discount = product.originalPrice > product.price ? 
        Math.round((1 - product.price / product.originalPrice) * 100) : 0;
    const stars = generateStars(product.rating);
    
    let sizesHtml = product.sizes.map((size, i) => 
        `<button class="size-btn ${i === 0 ? 'selected' : ''}">${size}</button>`
    ).join('');
    
    const modalHtml = `
        <div class="modal fade" id="quickViewModal" tabindex="-1">
            <div class="modal-dialog modal-lg modal-dialog-centered">
                <div class="modal-content" style="border-radius: 20px; overflow: hidden;">
                    <button type="button" class="btn-close position-absolute top-0 end-0 m-3" 
                            data-bs-dismiss="modal" style="z-index: 10;"></button>
                    <div class="modal-body p-0">
                        <div class="row g-0">
                            <div class="col-md-6">
                                <div class="product-detail-images">
                                    <img src="${product.image}" alt="${product.name}">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="product-detail-info p-4">
                                    <span class="product-category-tag">${product.category} / ${product.collection}</span>
                                    <h2>${product.name}</h2>
                                    <div class="product-rating mb-3">${stars} <span>(${product.reviews} reviews)</span></div>
                                    <div class="product-price-row mb-3">
                                        <span class="price">${formatPrice(product.price)}</span>
                                        ${discount > 0 ? `
                                            <span class="product-original-price ms-2">${formatPrice(product.originalPrice)}</span>
                                            <span class="product-discount ms-2">-${discount}%</span>
                                        ` : ''}
                                    </div>
                                    <p class="text-muted mb-4">${product.description}</p>
                                    <div class="mb-3">
                                        <strong class="d-block mb-2" style="font-size: 0.85rem; letter-spacing: 1px; text-transform: uppercase;">Fabric:</strong>
                                        <span>${product.fabric} • ${product.pieces} Piece${product.pieces > 1 ? 's' : ''}</span>
                                    </div>
                                    <div class="mb-3">
                                        <strong class="d-block mb-2" style="font-size: 0.85rem; letter-spacing: 1px; text-transform: uppercase;">Size:</strong>
                                        <div class="size-options">${sizesHtml}</div>
                                    </div>
                                    <div class="d-flex gap-3 mt-4">
                                        <button class="btn-luxury flex-grow-1 quick-add-btn" data-id="${product.id}">
                                            <i class="fas fa-shopping-bag me-2"></i>Add to Bag
                                        </button>
                                        <button class="btn-outline-luxury wishlist-btn" data-id="${product.id}">
                                            <i class="fas fa-heart"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    $('#quickViewModal').remove();
    $('body').append(modalHtml);
    
    const modal = new bootstrap.Modal(document.getElementById('quickViewModal'));
    modal.show();
});

// Size selection
$(document).on('click', '.size-btn', function() {
    $(this).siblings().removeClass('selected');
    $(this).addClass('selected');
});

// ============================================
// Search Functionality
// ============================================
function initSearch() {
    // Open search
    $(document).on('click', '.search-toggle', function() {
        $('.search-overlay').addClass('active');
        setTimeout(() => $('#search-input').focus(), 300);
    });
    
    // Close search
    $(document).on('click', '.search-close', function() {
        $('.search-overlay').removeClass('active');
    });
    
    // ESC to close
    $(document).on('keyup', function(e) {
        if (e.key === 'Escape') {
            $('.search-overlay').removeClass('active');
        }
    });
    
    // Live search
    $(document).on('input', '#search-input', function() {
        const query = $(this).val().toLowerCase().trim();
        const $results = $('#search-results');
        
        if (query.length < 2) {
            $results.empty();
            return;
        }
        
        const matches = products.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.category.toLowerCase().includes(query) ||
            p.collection.toLowerCase().includes(query) ||
            p.fabric.toLowerCase().includes(query)
        ).slice(0, 6);
        
        $results.empty();
        
        if (matches.length === 0) {
            $results.html('<p style="color: rgba(255,255,255,0.5); text-align: center; padding: 20px;">No products found</p>');
            return;
        }
        
        matches.forEach(product => {
            $results.append(`
                <div class="search-result-item" data-id="${product.id}">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="result-info">
                        <h4>${product.name}</h4>
                        <p>${formatPrice(product.price)} • ${product.category}</p>
                    </div>
                </div>
            `);
        });
    });
    
    // Click search result
    $(document).on('click', '.search-result-item', function() {
        const id = $(this).data('id');
        $('.search-overlay').removeClass('active');
        // Trigger quick view
        $(`.quick-view-btn[data-id="${id}"]`).first().trigger('click');
    });
}

// ============================================
// Scroll Effects
// ============================================
function initScrollEffects() {
    // Scroll to top button
    $(window).on('scroll', function() {
        if ($(this).scrollTop() > 500) {
            $('.scroll-top').addClass('visible');
        } else {
            $('.scroll-top').removeClass('visible');
        }
    });
    
    $(document).on('click', '.scroll-top', function() {
        $('html, body').animate({ scrollTop: 0 }, 800, 'swing');
    });
    
    // Smooth scroll for anchor links
    $(document).on('click', 'a[href^="#"]', function(e) {
        const target = $(this.getAttribute('href'));
        if (target.length) {
            e.preventDefault();
            $('html, body').animate({
                scrollTop: target.offset().top - 80
            }, 600);
        }
    });
}

// ============================================
// AOS (Animate on Scroll) - Custom Implementation
// ============================================
function initAOS() {
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const delay = el.dataset.aosDelay || 0;
                
                setTimeout(() => {
                    el.style.opacity = '1';
                    el.style.transform = 'translateY(0) translateX(0) scale(1)';
                }, parseInt(delay));
                
                observer.unobserve(el);
            }
        });
    }, observerOptions);
    
    // Set initial styles and observe
    function setupAOS() {
        document.querySelectorAll('[data-aos]').forEach(el => {
            const animation = el.dataset.aos;
            el.style.transition = `opacity 0.6s ease, transform 0.6s ease`;
            el.style.opacity = '0';
            
            switch(animation) {
                case 'fade-up':
                    el.style.transform = 'translateY(40px)';
                    break;
                case 'fade-down':
                    el.style.transform = 'translateY(-40px)';
                    break;
                case 'fade-left':
                    el.style.transform = 'translateX(40px)';
                    break;
                case 'fade-right':
                    el.style.transform = 'translateX(-40px)';
                    break;
                case 'zoom-in':
                    el.style.transform = 'scale(0.9)';
                    break;
                default:
                    el.style.transform = 'translateY(30px)';
            }
            
            observer.observe(el);
        });
    }
    
    setupAOS();
    
    // Re-run when new content is added
    const bodyObserver = new MutationObserver(() => {
        setupAOS();
    });
    
    bodyObserver.observe(document.body, { childList: true, subtree: true });
}

// ============================================
// Toast Notifications
// ============================================
function showToast(title, message, type = 'success') {
    const icons = {
        success: 'fas fa-check-circle',
        error: 'fas fa-exclamation-circle',
        info: 'fas fa-info-circle',
        warning: 'fas fa-exclamation-triangle'
    };
    
    const colors = {
        success: '#27ae60',
        error: '#e74c3c',
        info: '#3498db',
        warning: '#f39c12'
    };
    
    let $container = $('.toast-container');
    if ($container.length === 0) {
        $container = $('<div class="toast-container"></div>');
        $('body').append($container);
    }
    
    const toastId = 'toast-' + Date.now();
    const toast = `
        <div class="toast-notification" id="${toastId}" style="border-left-color: ${colors[type]}">
            <span class="toast-icon" style="color: ${colors[type]}">
                <i class="${icons[type]}"></i>
            </span>
            <div class="toast-message">
                <h4>${title}</h4>
                <p>${message}</p>
            </div>
            <button class="toast-close" onclick="closeToast('${toastId}')">&times;</button>
        </div>
    `;
    
    $container.append(toast);
    
    // Auto remove after 4 seconds
    setTimeout(() => closeToast(toastId), 4000);
}

function closeToast(id) {
    const $toast = $(`#${id}`);
    $toast.addClass('removing');
    setTimeout(() => $toast.remove(), 300);
}

// ============================================
// Newsletter
// ============================================
function initNewsletter() {
    $(document).on('submit', '#newsletter-form', function(e) {
        e.preventDefault();
        const email = $(this).find('input[type="email"]').val();
        
        if (email) {
            showToast('Subscribed!', 'Welcome to the Lumière family. Check your email for exclusive offers.', 'success');
            $(this).find('input').val('');
        }
    });
}

// ============================================
// Contact Form
// ============================================
function initContactForm() {
    $(document).on('submit', '#contact-form', function(e) {
        e.preventDefault();
        
        const name = $('#contact-name').val();
        const email = $('#contact-email').val();
        const message = $('#contact-message').val();
        
        if (name && email && message) {
            showToast('Message Sent!', 'Thank you for reaching out. We\'ll get back to you within 24 hours.', 'success');
            this.reset();
        } else {
            showToast('Error', 'Please fill in all fields.', 'error');
        }
    });
}

// ============================================
// Countdown Timer
// ============================================
function initCountdownTimer() {
    const $timer = $('.promo-timer');
    if ($timer.length === 0) return;
    
    // Set end date (7 days from now)
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);
    
    function updateTimer() {
        const now = new Date().getTime();
        const distance = endDate.getTime() - now;
        
        if (distance < 0) return;
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        $('#timer-days').text(String(days).padStart(2, '0'));
        $('#timer-hours').text(String(hours).padStart(2, '0'));
        $('#timer-minutes').text(String(minutes).padStart(2, '0'));
        $('#timer-seconds').text(String(seconds).padStart(2, '0'));
    }
    
    updateTimer();
    setInterval(updateTimer, 1000);
}

// ============================================
// Authentication
// ============================================
function initAuthPage() {
    // Toggle between login and signup
    $(document).on('click', '#show-signup', function(e) {
        e.preventDefault();
        $('#login-form-section').hide();
        $('#signup-form-section').show();
    });
    
    $(document).on('click', '#show-login', function(e) {
        e.preventDefault();
        $('#signup-form-section').hide();
        $('#login-form-section').show();
    });
    
    // Login
    $(document).on('submit', '#login-form', function(e) {
        e.preventDefault();
        const email = $('#login-email').val();
        const password = $('#login-password').val();
        
        // Simple client-side auth (in production, use PHP backend)
        const users = JSON.parse(localStorage.getItem('lumiere_users')) || [];
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user || (email === 'admin@lumiere.com' && password === 'admin123')) {
            const userData = user || { name: 'Admin', email: 'admin@lumiere.com', role: 'admin' };
            localStorage.setItem('lumiere_user', JSON.stringify(userData));
            showToast('Welcome Back!', `Hello, ${userData.name}!`, 'success');
            
            setTimeout(() => {
                if (userData.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'index.html';
                }
            }, 1500);
        } else {
            showToast('Login Failed', 'Invalid email or password.', 'error');
        }
    });
    
    // Signup
    $(document).on('submit', '#signup-form', function(e) {
        e.preventDefault();
        const name = $('#signup-name').val();
        const email = $('#signup-email').val();
        const password = $('#signup-password').val();
        const confirmPassword = $('#signup-confirm-password').val();
        
        if (password !== confirmPassword) {
            showToast('Error', 'Passwords do not match.', 'error');
            return;
        }
        
        if (password.length < 6) {
            showToast('Error', 'Password must be at least 6 characters.', 'error');
            return;
        }
        
        const users = JSON.parse(localStorage.getItem('lumiere_users')) || [];
        
        if (users.find(u => u.email === email)) {
            showToast('Error', 'Email already registered.', 'error');
            return;
        }
        
        users.push({ name, email, password, role: 'customer', createdAt: new Date().toISOString() });
        localStorage.setItem('lumiere_users', JSON.stringify(users));
        
        showToast('Account Created!', 'Welcome to Lumière. Please login to continue.', 'success');
        $('#signup-form-section').hide();
        $('#login-form-section').show();
    });
}

// ============================================
// Checkout Page
// ============================================
function initCheckoutPage() {
    renderCheckoutSummary();
    
    // Payment method selection
    $(document).on('click', '.payment-method-card', function() {
        $('.payment-method-card').removeClass('selected');
        $(this).addClass('selected');
        
        const method = $(this).data('method');
        $('.payment-form-section').hide();
        $(`#${method}-form`).show();
    });
    
    // Place order
    $(document).on('submit', '#checkout-form', function(e) {
        e.preventDefault();
        
        const selectedPayment = $('.payment-method-card.selected').data('method');
        if (!selectedPayment) {
            showToast('Error', 'Please select a payment method.', 'error');
            return;
        }
        
        // Simulate order placement
        showToast('Order Placed!', 'Your order has been placed successfully. Order #LUM' + Math.floor(Math.random() * 100000), 'success');
        
        // Clear cart
        cart = [];
        saveCart();
        updateCartBadge();
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
    });
}

function renderCheckoutSummary() {
    const $container = $('#checkout-items');
    if ($container.length === 0) return;
    
    $container.empty();
    
    cart.forEach(item => {
        $container.append(`
            <div class="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                <div class="flex-grow-1">
                    <h6 class="mb-0" style="font-size: 0.9rem;">${item.name}</h6>
                    <small class="text-muted">Qty: ${item.quantity}</small>
                </div>
                <strong>${formatPrice(item.price * item.quantity)}</strong>
            </div>
        `);
    });
    
    const subtotal = getCartTotal();
    const shipping = subtotal > 5000 ? 0 : 250;
    const total = subtotal + shipping;
    
    $('#checkout-subtotal').text(formatPrice(subtotal));
    $('#checkout-shipping').text(shipping === 0 ? 'FREE' : formatPrice(shipping));
    $('#checkout-total').text(formatPrice(total));
}

// ============================================
// Admin Panel
// ============================================
function initAdminPanel() {
    // Check admin auth
    const user = JSON.parse(localStorage.getItem('lumiere_user'));
    if (!user || user.role !== 'admin') {
        // Allow demo access
    }
    
    renderAdminDashboard();
    renderAdminProducts();
    
    // Navigation
    $(document).on('click', '.admin-nav-link', function(e) {
        e.preventDefault();
        const section = $(this).data('section');
        
        $('.admin-nav-link').removeClass('active');
        $(this).addClass('active');
        
        $('.admin-section').hide();
        $(`#admin-${section}`).show();
    });
    
    // Add product form
    $(document).on('submit', '#add-product-form', function(e) {
        e.preventDefault();
        
        const newProduct = {
            id: Date.now(),
            name: $('#prod-name').val(),
            price: parseInt($('#prod-price').val()),
            originalPrice: parseInt($('#prod-original-price').val()) || parseInt($('#prod-price').val()),
            category: $('#prod-category').val(),
            collection: $('#prod-collection').val(),
            image: $('#prod-image').val() || 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&h=500&fit=crop',
            description: $('#prod-description').val(),
            badge: $('#prod-badge').val() || '',
            rating: 4.5,
            reviews: 0,
            sizes: ['S', 'M', 'L', 'XL'],
            colors: ['Default'],
            fabric: $('#prod-fabric').val() || 'Cotton',
            pieces: parseInt($('#prod-pieces').val()) || 3
        };
        
        products.push(newProduct);
        adminProducts.push(newProduct);
        localStorage.setItem('lumiere_admin_products', JSON.stringify(adminProducts));
        
        showToast('Product Added!', `${newProduct.name} has been added successfully.`, 'success');
        this.reset();
        
        // Close modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
        if (modal) modal.hide();
        
        renderAdminProducts();
    });
    
    // Delete product
    $(document).on('click', '.admin-btn-delete', function() {
        const id = parseInt($(this).data('id'));
        if (confirm('Are you sure you want to delete this product?')) {
            products = products.filter(p => p.id !== id);
            adminProducts = adminProducts.filter(p => p.id !== id);
            localStorage.setItem('lumiere_admin_products', JSON.stringify(adminProducts));
            renderAdminProducts();
            showToast('Deleted', 'Product has been removed.', 'info');
        }
    });
    
    // Toggle sidebar on mobile
    $(document).on('click', '#admin-menu-toggle', function() {
        $('.admin-sidebar').toggleClass('active');
    });
}

function renderAdminDashboard() {
    const totalProducts = products.length;
    const totalOrders = Math.floor(Math.random() * 500) + 100;
    const totalRevenue = products.reduce((sum, p) => sum + p.price, 0) * 2;
    const totalCustomers = JSON.parse(localStorage.getItem('lumiere_users') || '[]').length;
    
    $('#admin-total-products').text(totalProducts);
    $('#admin-total-orders').text(totalOrders);
    $('#admin-total-revenue').text(formatPrice(totalRevenue));
    $('#admin-total-customers').text(totalCustomers);
}

function renderAdminProducts() {
    const $tbody = $('#admin-products-tbody');
    if ($tbody.length === 0) return;
    
    $tbody.empty();
    
    products.forEach(product => {
        $tbody.append(`
            <tr>
                <td>
                    <div class="d-flex align-items-center gap-2">
                        <img src="${product.image}" alt="${product.name}" 
                             style="width: 45px; height: 45px; object-fit: cover; border-radius: 8px;">
                        <span style="font-weight: 500;">${product.name}</span>
                    </div>
                </td>
                <td><span class="text-uppercase" style="font-size: 0.8rem; letter-spacing: 1px;">${product.category}</span></td>
                <td style="font-weight: 600;">${formatPrice(product.price)}</td>
                <td><span class="badge bg-success bg-opacity-10 text-success">Active</span></td>
                <td>
                    <button class="admin-btn admin-btn-edit me-1" data-id="${product.id}">Edit</button>
                    <button class="admin-btn admin-btn-delete" data-id="${product.id}">Delete</button>
                </td>
            </tr>
        `);
    });
}

// ============================================
// Logout
// ============================================
$(document).on('click', '#logout-btn', function(e) {
    e.preventDefault();
    localStorage.removeItem('lumiere_user');
    showToast('Logged Out', 'You have been logged out successfully.', 'info');
    setTimeout(() => window.location.href = 'index.html', 1000);
});

// ============================================
// Clear Cart (for testing)
// ============================================
$(document).on('click', '#clear-cart', function() {
    cart = [];
    saveCart();
    updateCartBadge();
    renderCartPage();
    showToast('Cart Cleared', 'Your shopping bag has been emptied.', 'info');
});