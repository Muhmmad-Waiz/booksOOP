let currentBook = null;
let quantity = 1;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadBookDetails();
});

// Get book ID from URL
function getBookIdFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Load book details from API
async function loadBookDetails() {
    const bookId = getBookIdFromUrl();
    
    if (!bookId) {
        showError('No book ID specified');
        return;
    }

    try {
        const response = await fetch(`http://localhost:8080/api/books/${bookId}`);
        
        if (response.ok) {
            currentBook = await response.json();
            displayBookDetails();
        } else if (response.status === 404) {
            showError('Book not found');
        } else {
            throw new Error('Failed to load book details');
        }
    } catch (error) {
        console.error('Error loading book details:', error);
        showError('Failed to load book details. Please try again later.');
    }
}

// Display book details
function displayBookDetails() {
    const bookContent = document.getElementById('bookContent');
    
    bookContent.innerHTML = `
        <div class="book-details">
            <div class="book-image">
                <i class="fas fa-book"></i>
            </div>
            
            <div class="book-info">
                <h1 class="book-title">${currentBook.title}</h1>
                <p class="book-author">by ${currentBook.author}</p>
                
                <div class="book-price">$${currentBook.price || '0.00'}</div>
                
                <div class="book-meta">
                    <div class="meta-item">
                        <div class="meta-label">Status</div>
                        <div class="meta-value ${currentBook.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}">
                            ${currentBook.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                        </div>
                    </div>
                    
                    <div class="meta-item">
                        <div class="meta-label">Available</div>
                        <div class="meta-value">${currentBook.stockQuantity || 0} units</div>
                    </div>
                    
                    <div class="meta-item">
                        <div class="meta-label">ISBN</div>
                        <div class="meta-value">${currentBook.isbn || 'N/A'}</div>
                    </div>
                    
                    ${currentBook.category ? `
                    <div class="meta-item">
                        <div class="meta-label">Category</div>
                        <div class="meta-value">${currentBook.category.name}</div>
                    </div>
                    ` : ''}
                </div>
                
                <div class="book-description">
                    <p>${getBookDescription()}</p>
                </div>
                
                <div class="book-actions">
                    ${currentBook.stockQuantity > 0 ? `
                    <div class="quantity-controls">
                        <button class="quantity-btn" onclick="changeQuantity(-1)">-</button>
                        <input type="number" id="quantity" class="quantity-input" value="1" min="1" max="${currentBook.stockQuantity}" onchange="validateQuantity()">
                        <button class="quantity-btn" onclick="changeQuantity(1)">+</button>
                    </div>
                    
                    <button class="btn btn-primary" onclick="addToCart()">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    ` : `
                    <button class="btn btn-secondary" disabled>
                        <i class="fas fa-times"></i> Out of Stock
                    </button>
                    `}
                    
                    <button class="btn btn-secondary" onclick="window.location.href='catalog.html'">
                        <i class="fas fa-book"></i> Browse More Books
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Generate book description
function getBookDescription() {
    return `"${currentBook.title}" by ${currentBook.author} is a captivating read that will keep you engaged from start to finish. ${currentBook.category ? `This book belongs to the ${currentBook.category.name} category. ` : ''}The author's unique storytelling style and compelling narrative make this a must-read for book lovers.`;
}

// Change quantity
function changeQuantity(change) {
    const input = document.getElementById('quantity');
    let newQuantity = parseInt(input.value) + change;
    
    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > currentBook.stockQuantity) newQuantity = currentBook.stockQuantity;
    
    input.value = newQuantity;
    quantity = newQuantity;
}

// Validate quantity input
function validateQuantity() {
    const input = document.getElementById('quantity');
    let value = parseInt(input.value);
    
    if (isNaN(value) || value < 1) value = 1;
    if (value > currentBook.stockQuantity) value = currentBook.stockQuantity;
    
    input.value = value;
    quantity = value;
}

// Add to cart
async function addToCart() {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        showNotification('Please login to add items to cart', 'error');
        window.location.href = '../auth/login.html';
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/cart/add', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookId: currentBook.id,
                quantity: quantity
            })
        });

        if (response.ok) {
            showNotification(`Added ${quantity} item(s) to cart successfully!`, 'success');
            updateCartCount();
        } else {
            throw new Error('Failed to add to cart');
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add item to cart', 'error');
    }
}

// Show error message
function showError(message) {
    const bookContent = document.getElementById('bookContent');
    bookContent.innerHTML = `
        <div class="error-message">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>${message}</h3>
            <p>Please check the book ID and try again.</p>
            <button class="btn btn-primary" onclick="window.location.href='catalog.html'">
                <i class="fas fa-book"></i> Browse Books
            </button>
        </div>
    `;
}

// Update cart count
async function updateCartCount() {
    const token = localStorage.getItem('authToken');
    const cartCount = document.getElementById('cartCount');
    
    if (!token) {
        cartCount.textContent = '0';
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/cart', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const cart = await response.json();
            const totalItems = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
            cartCount.textContent = totalItems;
        }
    } catch (error) {
        console.error('Error fetching cart:', error);
        cartCount.textContent = '0';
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