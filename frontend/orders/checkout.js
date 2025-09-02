let orderTotal = 0;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadOrderSummary();
    setupFormValidation();
});

// Load order summary
async function loadOrderSummary() {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        window.location.href = '../auth/login.html';
        return;
    }

    try {
        const cartResponse = await fetch('http://localhost:8080/api/cart', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (cartResponse.ok) {
            const cart = await cartResponse.json();
            const bookIds = Object.keys(cart);
            
            // Get book details
            const booksResponse = await fetch('http://localhost:8080/api/books');
            if (booksResponse.ok) {
                const allBooks = await booksResponse.json();
                const cartBooks = allBooks.filter(book => bookIds.includes(book.id.toString()));
                
                displayOrderSummary(cartBooks, cart);
            }
        }
    } catch (error) {
        console.error('Error loading order summary:', error);
    }
}

// Display order summary
function displayOrderSummary(books, cart) {
    const orderSummary = document.getElementById('orderSummary');
    let subtotal = 0;

    const summaryHTML = books.map(book => {
        const quantity = cart[book.id];
        const itemTotal = book.price * quantity;
        subtotal += itemTotal;

        return `
            <div class="summary-item">
                <span>${book.title} (x${quantity})</span>
                <span>$${itemTotal.toFixed(2)}</span>
            </div>
        `;
    }).join('');

    const shipping = 5.99;
    const tax = subtotal * 0.08;
    orderTotal = subtotal + shipping + tax;

    orderSummary.innerHTML = summaryHTML + `
        <div class="summary-item">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="summary-item">
            <span>Tax:</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="summary-item summary-total">
            <span>Total:</span>
            <span>$${orderTotal.toFixed(2)}</span>
        </div>
    `;
}

// Setup form validation
function setupFormValidation() {
    const form = document.getElementById('checkoutForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await placeOrder();
    });
}

// Place order
async function placeOrder() {
    const token = localStorage.getItem('authToken');
    
    try {
        const response = await fetch('http://localhost:8080/api/orders/create', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const order = await response.json();
            showNotification('Order placed successfully!', 'success');
            
            // Redirect to order confirmation
            setTimeout(() => {
                window.location.href = `history.html?order_id=${order.id}`;
            }, 2000);
        } else {
            throw new Error('Failed to place order');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        showNotification('Failed to place order. Please try again.', 'error');
    }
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