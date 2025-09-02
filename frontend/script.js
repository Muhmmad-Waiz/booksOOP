// API Configuration
const API_BASE = 'http://localhost:8080/api';
const AUTH_TOKEN_KEY = 'authToken';
const USER_KEY = 'currentUser';

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    testBackend();
    loadStats();
});

// Enhanced API call function
async function apiCall(endpoint, options = {}) {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, {
            ...options,
            headers,
            mode: 'cors'
        });

        if (response.status === 401) {
            logout();
            throw new Error('Authentication required');
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Check if response has content
        const contentLength = response.headers.get('content-length');
        if (contentLength === '0' || response.status === 204) {
            return null;
        }

        return await response.json();
    } catch (error) {
        console.error('API call failed:', error);
        
        // Show user-friendly error message
        if (error.message.includes('Failed to fetch')) {
            showNotification('Cannot connect to server. Please make sure the backend is running on port 8080.', 'error');
        }
        
        throw error;
    }
}

// Check if user is logged in
function checkAuthStatus() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const userData = localStorage.getItem(USER_KEY);
    const authLinks = document.getElementById('authLinks');
    const userMenu = document.getElementById('userMenu');
    const usernameSpan = document.getElementById('username');

    if (token && userData) {
        try {
            const user = JSON.parse(userData);
            if (authLinks) authLinks.style.display = 'none';
            if (userMenu) userMenu.style.display = 'flex';
            if (usernameSpan) usernameSpan.textContent = user.username;
        } catch (e) {
            console.error('Error parsing user data:', e);
            logout();
        }
    } else {
        if (authLinks) authLinks.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// Update cart count
async function updateCartCount() {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    const cartCount = document.getElementById('cartCount');
    
    if (!token || !cartCount) {
        if (cartCount) cartCount.textContent = '0';
        return;
    }

    try {
        const cart = await apiCall('/cart');
        if (cart) {
            const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
            cartCount.textContent = totalItems;
        }
    } catch (error) {
        if (cartCount) cartCount.textContent = '0';
    }
}

// Load statistics
async function loadStats() {
    try {
        const [books, categories] = await Promise.all([
            apiCall('/books').catch(() => []),
            apiCall('/categories').catch(() => [])
        ]);

        if (books && books.length > 0) {
            const booksCount = document.getElementById('booksCount');
            if (booksCount) booksCount.textContent = books.length + '+';
        }

        if (categories && categories.length > 0) {
            const categoriesCount = document.getElementById('categoriesCount');
            if (categoriesCount) categoriesCount.textContent = categories.length + '+';
        }
    } catch (error) {
        console.log('Loading placeholder stats');
    }
}

// Test backend connection
async function testBackend() {
    const statusDiv = document.getElementById('backendStatus');
    if (!statusDiv) return;

    statusDiv.className = 'status-checking';
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking...';

    try {
        const response = await fetch(`${API_BASE}/test/public`, {
            method: 'GET',
            mode: 'cors'
        });

        if (response.ok) {
            statusDiv.className = 'status-online';
            statusDiv.innerHTML = '✅ ONLINE';
        } else {
            throw new Error('Backend not responding properly');
        }
    } catch (error) {
        statusDiv.className = 'status-offline';
        statusDiv.innerHTML = '❌ OFFLINE';
        console.error('Backend connection failed:', error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    checkAuthStatus();
    window.location.href = 'index.html';
}

// Login function
async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem(AUTH_TOKEN_KEY, data.token);
            
            // Get user profile
            const userResponse = await fetch(`${API_BASE}/users/profile`, {
                headers: {
                    'Authorization': `Bearer ${data.token}`
                }
            });
            
            if (userResponse.ok) {
                const user = await userResponse.json();
                localStorage.setItem(USER_KEY, JSON.stringify(user));
            }
            
            return data;
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

// Register function
async function register(userData) {
    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (response.ok) {
            return await response.text();
        } else {
            const error = await response.text();
            throw new Error(error);
        }
    } catch (error) {
        console.error('Registration error:', error);
        throw error;
    }
}

// Show notification
function showNotification(message, type = 'success') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add styles if not already added
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 15px 20px;
                border-radius: 5px;
                color: white;
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 10px;
                animation: slideIn 0.3s ease;
            }
            .notification-success { background: #4ecdc4; }
            .notification-error { background: #ff6b6b; }
            .notification-warning { background: #ffd93d; color: #333; }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Get books
async function getBooks() {
    return await apiCall('/books');
}

// Get categories
async function getCategories() {
    return await apiCall('/categories');
}

// Get user profile
async function getUserProfile() {
    return await apiCall('/users/profile');
}

// Add to cart
async function addToCart(bookId, quantity = 1) {
    return await apiCall('/cart/add', {
        method: 'POST',
        body: JSON.stringify({ bookId, quantity })
    });
}

// Get cart
async function getCart() {
    return await apiCall('/cart');
}

// Update cart quantity
async function updateCartQuantity(bookId, quantity) {
    return await apiCall('/cart/update', {
        method: 'PUT',
        body: JSON.stringify({ bookId, quantity })
    });
}

// Remove from cart
async function removeFromCart(bookId) {
    return await apiCall('/cart/remove', {
        method: 'DELETE',
        body: JSON.stringify({ bookId })
    });
}

// Create order
async function createOrder() {
    return await apiCall('/orders/create', {
        method: 'POST'
    });
}

// Get user orders
async function getUserOrders() {
    return await apiCall('/orders/my-orders');
}

// Update user profile
async function updateUserProfile(updates) {
    return await apiCall('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(updates)
    });
}