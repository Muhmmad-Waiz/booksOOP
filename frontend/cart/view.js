let cartItems = [];
let booksData = {};

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    loadCart();
});

// Load cart items
async function loadCart() {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        showLoginRequired();
        return;
    }

    try {
        // Get cart data
        const cartResponse = await fetch('http://localhost:8080/api/cart', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (cartResponse.ok) {
            const cart = await cartResponse.json();
            await loadBooksData(Object.keys(cart));
            
            // Prepare cart items
            cartItems = Object.entries(cart).map(([bookId, quantity]) => ({
                book: booksData[bookId],
                quantity: quantity
            })).filter(item => item.book); // Filter out undefined books

            displayCart();
        } else if (cartResponse.status === 401) {
            logout();
        } else {
            throw new Error('Failed to load cart');
        }
    } catch (error) {
        console.error('Error loading cart:', error);
        showError('Failed to load cart. Please try again later.');
    }
}

// Load books data
async function loadBooksData(bookIds) {
    try {
        // Load all books first
        const booksResponse = await fetch('http://localhost:8080/api/books');
        if (booksResponse.ok) {
            const allBooks = await booksResponse.json();
            allBooks.forEach(book => {
                booksData[book.id] = book;
            });
        }
    } catch (error) {
        console.error('Error loading books data:', error);
    }
}

// Display cart
function displayCart() {
    const cartContent = document.getElementById('cartContent');
    
    if (cartItems.length === 0) {
        cartContent.innerHTML = `
            <div class="cart-empty">
                <i class="fas fa-shopping-cart"></i>
                <h2>Your cart is empty</h2>
                <p>Looks like you haven't added any items to your cart yet.</p>
                <button class="btn btn-primary" onclick="window.location.href='../books/catalog.html'">
                    <i class="fas fa-book"></i> Browse Books
                </button>
            </div>
        `;
        return;
    }

    const total = calculateTotal();
    
    cartContent.innerHTML = `
        <div class="cart-items">
            <h2>Your Items (${cartItems.length})</h2>
            ${cartItems.map(item => `
                <div class="cart-item" data-book-id="${item.book.id}">
                    <div class="item-image">
                        <i class="fas fa-book"></i>
                    </div>
                    <div class="item-info">
                        <h3>${item.book.title}</h3>
                        <p>by ${item.book.author}</p>
                    </div>
                    <div class="item-price">$${item.book.price || '0.00'}</div>
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="updateQuantity(${item.book.id}, ${item.quantity - 1})">-</button>
                        <span class="quantity-input">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity(${item.book.id}, ${item.quantity + 1})">+</button>
                    </div>
                    <div class="item-total">$${(item.book.price * item.quantity).toFixed(2)}</div>
                    <button class="remove-btn" onclick="removeFromCart(${item.book.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `).join('')}
        </div>

        <div class="cart-summary">
            <h2>Order Summary</h2>
            <div class="summary-item">
                <span>Subtotal:</span>
                <span>$${total.subtotal.toFixed(2)}</span>
            </div>
            <div class="summary-item">
                <span>Shipping:</span>
                <span>$${total.shipping.toFixed(2)}</span>
            </div>
            <div class="summary-item">
                <span>Tax:</span>
                <span>$${total.tax.toFixed(2)}</span>
            </div>
            <div class="summary-item summary-total">
                <span>Total:</span>
                <span>$${total.total.toFixed(2)}</span>
            </div>
            
            <button class="btn btn-primary checkout-btn" onclick="checkout()">
                <i class="fas fa-lock"></i> Proceed to Checkout
            </button>
            
            <div class="continue-shopping">
                <a href="../books/catalog.html" class="back-link">
                    <i class="fas fa-arrow-left"></i> Continue Shopping
                </a>
            </div>
        </div>
    `;

    updateCartCount();
}

// Calculate total
function calculateTotal() {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
    const shipping = subtotal > 0 ? 5.99 : 0; // Flat rate shipping
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;

    return { subtotal, shipping, tax, total };
}

// Update quantity
async function updateQuantity(bookId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(bookId);
        return;
    }

    const token = localStorage.getItem('authToken');
    
    try {
        const response = await fetch('http://localhost:8080/api/cart/update', {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookId: bookId,
                quantity: newQuantity
            })
        });

        if (response.ok) {
            showNotification('Cart updated successfully', 'success');
            loadCart(); // Reload cart
        } else {
            throw new Error('Failed to update quantity');
        }
    } catch (error) {
        console.error('Error updating quantity:', error);
        showNotification('Failed to update quantity', 'error');
    }
}

// Remove from cart
async function removeFromCart(bookId) {
    const token = localStorage.getItem('authToken');
    
    try {
        const response = await fetch('http://localhost:8080/api/cart/remove', {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookId: bookId
            })
        });

        if (response.ok) {
            showNotification('Item removed from cart', 'success');
            loadCart(); // Reload cart
        } else {
            throw new Error('Failed to remove item');
        }
    } catch (error) {
        console.error('Error removing from cart:', error);
        showNotification('Failed to remove item', 'error');
    }
}

// Checkout
function checkout() {
    // This will be implemented in the checkout page
    showNotification('Proceeding to checkout...', 'success');
    setTimeout(() => {
        window.location.href = '../orders/checkout.html';
    }, 1000);
}

// Show login required
function showLoginRequired() {
    const cartContent = document.getElementById('cartContent');
    cartContent.innerHTML = `
        <div class="cart-empty">
            <i class="fas fa-user-lock"></i>
            <h2>Login Required</h2>
            <p>Please login to view your shopping cart.</p>
            <button class="btn btn-primary" onclick="window.location.href='../auth/login.html'">
                <i class="fas fa-sign-in-alt"></i> Login
            </button>
        </div>
    `;
}

// Show error
function showError(message) {
    const cartContent = document.getElementById('cartContent');
    cartContent.innerHTML = `
        <div class="cart-empty">
            <i class="fas fa-exclamation-triangle"></i>
            <h2>Error</h2>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="loadCart()">
                <i class="fas fa-refresh"></i> Try Again
            </button>
        </div>
    `;
}

// Notification function
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 3000);
}