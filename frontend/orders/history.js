document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadOrders();
});

// Load user orders
async function loadOrders() {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        showLoginRequired();
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/orders/my-orders', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const orders = await response.json();
            displayOrders(orders);
        } else if (response.status === 401) {
            logout();
        } else {
            throw new Error('Failed to load orders');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        showError('Failed to load orders');
    }
}

// Display orders
function displayOrders(orders) {
    const ordersContent = document.getElementById('ordersContent');
    
    if (orders.length === 0) {
        ordersContent.innerHTML = `
            <div class="empty-orders">
                <i class="fas fa-box-open" style="font-size: 4rem;"></i>
                <h3>No orders yet</h3>
                <p>You haven't placed any orders yet.</p>
                <button class="btn btn-primary" onclick="window.location.href='../books/catalog.html'">
                    <i class="fas fa-book"></i> Browse Books
                </button>
            </div>
        `;
        return;
    }

    ordersContent.innerHTML = `
        <div class="orders-list">
            ${orders.map(order => `
                <div class="order-card">
                    <div class="order-header">
                        <div>
                            <div class="order-id">Order #${order.id}</div>
                            <div class="order-date">${new Date(order.orderDate).toLocaleDateString()}</div>
                        </div>
                        <span class="order-status status-${order.status.toLowerCase()}">
                            ${order.status}
                        </span>
                    </div>
                    
                    <div class="order-items">
                        ${order.orderItems ? order.orderItems.map(item => `
                            <div class="order-item">
                                <span>${item.book?.title || 'Book'} x${item.quantity}</span>
                                <span>$${(item.price || 0).toFixed(2)}</span>
                            </div>
                        `).join('') : ''}
                    </div>
                    
                    <div class="order-total">
                        Total: $${(order.totalAmount || 0).toFixed(2)}
                    </div>
                    
                    <button class="btn btn-secondary view-details-btn" onclick="viewOrderDetails(${order.id})">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </div>
            `).join('')}
        </div>
    `;
}

// View order details
function viewOrderDetails(orderId) {
    // This would show a detailed view of the order
    alert(`Order details for #${orderId} would be shown here.`);
}

// Show login required
function showLoginRequired() {
    const ordersContent = document.getElementById('ordersContent');
    ordersContent.innerHTML = `
        <div class="empty-orders">
            <i class="fas fa-user-lock"></i>
            <h3>Login Required</h3>
            <p>Please login to view your order history.</p>
            <button class="btn btn-primary" onclick="window.location.href='../auth/login.html'">
                <i class="fas fa-sign-in-alt"></i> Login
            </button>
        </div>
    `;
}

// Show error
function showError(message) {
    const ordersContent = document.getElementById('ordersContent');
    ordersContent.innerHTML = `
        <div class="empty-orders">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>Error</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="loadOrders()">
                <i class="fas fa-refresh"></i> Try Again
            </button>
        </div>
    `;
}