let userData = null;

document.addEventListener('DOMContentLoaded', function() {
    checkAuthStatus();
    updateCartCount();
    loadUserProfile();
});

// Load user profile
async function loadUserProfile() {
    const token = localStorage.getItem('authToken');
    
    if (!token) {
        window.location.href = '../auth/login.html';
        return;
    }

    try {
        const response = await fetch('http://localhost:8080/api/users/profile', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            userData = await response.json();
            displayProfile();
        } else if (response.status === 401) {
            logout();
        } else {
            throw new Error('Failed to load profile');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showError('Failed to load profile');
    }
}

// Display profile
function displayProfile() {
    const profileContent = document.getElementById('profileContent');
    
    profileContent.innerHTML = `
        <div class="profile-card">
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <h2 class="profile-name">${userData.firstName || 'User'} ${userData.lastName || ''}</h2>
                <p class="profile-email">${userData.email}</p>
            </div>

            <form id="profileForm" class="profile-form">
                <div class="form-row">
                    <div class="form-group">
                        <label>First Name</label>
                        <input type="text" class="form-input" id="firstName" value="${userData.firstName || ''}">
                    </div>
                    <div class="form-group">
                        <label>Last Name</label>
                        <input type="text" class="form-input" id="lastName" value="${userData.lastName || ''}">
                    </div>
                </div>

                <div class="form-group">
                    <label>Email Address</label>
                    <input type="email" class="form-input" id="email" value="${userData.email}" required>
                </div>

                <div class="form-group">
                    <label>Username</label>
                    <input type="text" class="form-input" value="${userData.username}" disabled>
                </div>

                <div class="form-group">
                    <label>User ID</label>
                    <input type="text" class="form-input" value="${userData.id}" disabled>
                </div>

                <button type="submit" class="btn btn-primary save-btn">
                    <i class="fas fa-save"></i> Save Changes
                </button>
            </form>
        </div>
    `;

    setupFormValidation();
}

// Setup form validation
function setupFormValidation() {
    const form = document.getElementById('profileForm');
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        await updateProfile();
    });
}

// Update profile
async function updateProfile() {
    const token = localStorage.getItem('authToken');
    const updates = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value
    };

    try {
        const response = await fetch('http://localhost:8080/api/users/profile', {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updates)
        });

        if (response.ok) {
            const updatedUser = await response.json();
            userData = updatedUser;
            showNotification('Profile updated successfully!', 'success');
            
            // Update displayed name
            document.querySelector('.profile-name').textContent = 
                `${userData.firstName || 'User'} ${userData.lastName || ''}`;
            document.querySelector('.profile-email').textContent = userData.email;
            
        } else {
            throw new Error('Failed to update profile');
        }
    } catch (error) {
        console.error('Error updating profile:', error);
        showNotification('Failed to update profile', 'error');
    }
}

// Show error
function showError(message) {
    const profileContent = document.getElementById('profileContent');
    profileContent.innerHTML = `
        <div class="profile-card">
            <div class="loading">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="loadUserProfile()">
                    <i class="fas fa-refresh"></i> Try Again
                </button>
            </div>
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