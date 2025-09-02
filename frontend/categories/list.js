let categories = [];
let books = [];

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadCategories();
});

// Load categories from API
async function loadCategories() {
    try {
        const [categoriesResponse, booksResponse] = await Promise.all([
            fetch('http://localhost:8080/api/categories'),
            fetch('http://localhost:8080/api/books')
        ]);

        if (categoriesResponse.ok) {
            categories = await categoriesResponse.json();
        }

        if (booksResponse.ok) {
            books = await booksResponse.json();
        }

        displayCategories();
    } catch (error) {
        console.error('Error loading categories:', error);
        showError('Failed to load categories');
    }
}

// Display categories
function displayCategories() {
    const categoriesContent = document.getElementById('categoriesContent');
    
    if (categories.length === 0) {
        categoriesContent.innerHTML = `
            <div class="loading">
                <i class="fas fa-folder-open"></i>
                <p>No categories found</p>
            </div>
        `;
        return;
    }

    categoriesContent.innerHTML = `
        <div class="categories-grid">
            ${categories.map(category => {
                const bookCount = books.filter(book => book.category?.id === category.id).length;
                return `
                    <div class="category-card" onclick="viewCategoryBooks(${category.id})">
                        <div class="category-icon">
                            <i class="fas fa-tag"></i>
                        </div>
                        <h3 class="category-name">${category.name}</h3>
                        <div class="category-count">${bookCount} book(s)</div>
                        <p class="category-description">${category.description || 'Explore this category'}</p>
                        <button class="btn btn-primary view-books-btn">
                            View Books
                        </button>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

// View books in category
function viewCategoryBooks(categoryId) {
    window.location.href = `../books/catalog.html?category=${categoryId}`;
}

// Show error
function showError(message) {
    const categoriesContent = document.getElementById('categoriesContent');
    categoriesContent.innerHTML = `
        <div class="loading">
            <i class="fas fa-exclamation-triangle"></i>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="loadCategories()">
                <i class="fas fa-refresh"></i> Try Again
            </button>
        </div>
    `;
}