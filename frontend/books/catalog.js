// Global variables
let allBooks = [];
let currentBooks = [];
let currentPage = 1;
const booksPerPage = 12;
let categories = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadCategories();
    loadBooks();
});

// Load all books from API
async function loadBooks() {
    try {
        const response = await fetch('http://localhost:8080/api/books');
        if (response.ok) {
            allBooks = await response.json();
            currentBooks = [...allBooks];
            displayBooks();
        } else {
            throw new Error('Failed to load books');
        }
    } catch (error) {
        console.error('Error loading books:', error);
        document.getElementById('booksGrid').innerHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Failed to load books. Please try again later.</p>
            </div>
        `;
    }
}

// Load categories from API
async function loadCategories() {
    try {
        const response = await fetch('http://localhost:8080/api/categories');
        if (response.ok) {
            categories = await response.json();
            populateCategoryFilter();
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Populate category dropdown
function populateCategoryFilter() {
    const categoryFilter = document.getElementById('categoryFilter');
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categoryFilter.appendChild(option);
    });
}

// Display books in grid
function displayBooks() {
    const booksGrid = document.getElementById('booksGrid');
    const startIndex = (currentPage - 1) * booksPerPage;
    const endIndex = startIndex + booksPerPage;
    const booksToShow = currentBooks.slice(startIndex, endIndex);

    if (booksToShow.length === 0) {
        booksGrid.innerHTML = `
            <div class="no-books">
                <i class="fas fa-book-open" style="font-size: 3rem; color: var(--gray);"></i>
                <h3>No books found</h3>
                <p>Try adjusting your search filters</p>
            </div>
        `;
        return;
    }

    booksGrid.innerHTML = booksToShow.map(book => `
        <div class="book-card">
            <div class="book-image">
                <i class="fas fa-book"></i>
            </div>
            <div class="book-content">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">by ${book.author}</p>
                <div class="book-price">$${book.price || '0.00'}</div>
                <span class="book-stock ${book.stockQuantity > 0 ? 'in-stock' : 'out-of-stock'}">
                    ${book.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
                <div class="book-actions">
                    <button class="btn btn-primary btn-small" onclick="viewBookDetails(${book.id})">
                        <i class="fas fa-eye"></i> View
                    </button>
                    ${book.stockQuantity > 0 ? `
                    <button class="btn btn-secondary btn-small" onclick="addToCart(${book.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');

    updatePagination();
}

// Search books
function searchBooks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    if (searchTerm.trim() === '') {
        currentBooks = [...allBooks];
    } else {
        currentBooks = allBooks.filter(book => 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm)
        );
    }
    
    currentPage = 1;
    displayBooks();
}

// Filter books by category and stock
function filterBooks() {
    const categoryId = document.getElementById('categoryFilter').value;
    const stockFilter = document.getElementById('stockFilter').value;

    currentBooks = allBooks.filter(book => {
        const matchesCategory = !categoryId || book.category?.id == categoryId;
        const matchesStock = stockFilter === 'all' || 
                           (stockFilter === 'inStock' && book.stockQuantity > 0);
        return matchesCategory && matchesStock;
    });

    currentPage = 1;
    displayBooks();
}

// Sort books
function sortBooks() {
    const sortBy = document.getElementById('sortFilter').value;
    
    currentBooks.sort((a, b) => {
        switch (sortBy) {
            case 'title':
                return a.title.localeCompare(b.title);
            case 'author':
                return a.author.localeCompare(b.author);
            case 'price':
                return (a.price || 0) - (b.price || 0);
            default:
                return 0;
        }
    });

    displayBooks();
}

// Update pagination
function updatePagination() {
    const totalPages = Math.ceil(currentBooks.length / booksPerPage);
    const pagination = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        pagination.innerHTML = '';
        return;
    }

    let paginationHTML = '';
    
    // Previous button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} 
                onclick="changePage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i>
        </button>
    `;

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        paginationHTML += `
            <button class="pagination-btn ${currentPage === i ? 'active' : ''}" 
                    onclick="changePage(${i})">
                ${i}
            </button>
        `;
    }

    // Next button
    paginationHTML += `
        <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} 
                onclick="changePage(${currentPage + 1})">
            <i class="fas fa-chevron-right"></i>
        </button>
    `;

    pagination.innerHTML = paginationHTML;
}

// Change page
function changePage(page) {
    currentPage = page;
    displayBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// View book details
function viewBookDetails(bookId) {
    window.location.href = `details.html?id=${bookId}`;
}

// Add to cart
function addToCart(bookId) {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        showNotification('Please login to add items to cart', 'error');
        window.location.href = '../auth/login.html';
        return;
    }

    fetch('http://localhost:8080/api/cart/add', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            bookId: bookId,
            quantity: 1
        })
    })
    .then(response => {
        if (response.ok) {
            showNotification('Item added to cart successfully!', 'success');
            updateCartCount();
        } else {
            throw new Error('Failed to add to cart');
        }
    })
    .catch(error => {
        console.error('Error adding to cart:', error);
        showNotification('Failed to add item to cart', 'error');
    });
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