/**
 * Authentication Service
 * Handles user authentication, session management, and role-based access control
 */

const AuthService = {
    // Session storage keys
    STORAGE_KEY: 'mm_user_session',
    
    /**
     * Check if user is authenticated
     */
    isAuthenticated() {
        const session = this.getSession();
        return session !== null && session.user !== null;
    },
    
    /**
     * Get current user session
     */
    getSession() {
        try {
            const sessionData = sessionStorage.getItem(this.STORAGE_KEY);
            if (!sessionData) return null;
            
            const session = JSON.parse(sessionData);
            
            // Check if session has expired (24 hours)
            const expiryTime = new Date(session.expiresAt);
            if (new Date() > expiryTime) {
                this.logout();
                return null;
            }
            
            return session;
        } catch (error) {
            console.error('Error reading session:', error);
            return null;
        }
    },
    
    /**
     * Get current user
     */
    getCurrentUser() {
        const session = this.getSession();
        return session ? session.user : null;
    },
    
    /**
     * Check if user has admin role
     */
    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.role === 'admin';
    },
    
    /**
     * Check if user has specific role
     */
    hasRole(role) {
        const user = this.getCurrentUser();
        return user && user.role === role;
    },
    
    /**
     * Login with role (simplified for demo - no password)
     */
    async login(role) {
        try {
            // Fetch user data from API based on role
            const response = await fetch(`tables/users?limit=10`);
            if (!response.ok) throw new Error('Failed to fetch user data');
            
            const result = await response.json();
            const users = result.data || [];
            
            // Find user with matching role
            const user = users.find(u => u.role === role && u.is_active);
            
            if (!user) {
                throw new Error(`No active ${role} user found`);
            }
            
            // Update last login
            await this.updateLastLogin(user.id);
            
            // Create session
            const session = {
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    full_name: user.full_name,
                    role: user.role,
                    avatar_url: user.avatar_url,
                    department: user.department
                },
                loginTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
            };
            
            // Store session
            sessionStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
            
            return session;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },
    
    /**
     * Update user's last login timestamp
     */
    async updateLastLogin(userId) {
        try {
            await fetch(`tables/users/${userId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    last_login: new Date().toISOString()
                })
            });
        } catch (error) {
            console.error('Failed to update last login:', error);
        }
    },
    
    /**
     * Logout user
     */
    logout() {
        sessionStorage.removeItem(this.STORAGE_KEY);
        window.location.href = 'index.html';
    },
    
    /**
     * Require authentication - redirect to login if not authenticated
     */
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    },
    
    /**
     * Require admin role - redirect if not admin
     */
    requireAdmin() {
        if (!this.requireAuth()) return false;
        
        if (!this.isAdmin()) {
            alert('Access denied. Admin privileges required.');
            window.location.href = 'dashboard.html';
            return false;
        }
        return true;
    },
    
    /**
     * Get dashboard URL based on role
     */
    getDashboardUrl(role) {
        switch(role) {
            case 'admin':
                return 'admin-dashboard.html';
            case 'user':
                return 'dashboard.html';
            default:
                return 'dashboard.html';
        }
    }
};

// Login page logic
if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
    // Check if already logged in
    if (AuthService.isAuthenticated()) {
        const user = AuthService.getCurrentUser();
        const dashboardUrl = AuthService.getDashboardUrl(user.role);
        window.location.href = dashboardUrl;
    }
    
    // Admin login button
    const adminLoginBtn = document.getElementById('adminLoginBtn');
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', async () => {
            const loadingOverlay = document.getElementById('loadingOverlay');
            
            try {
                loadingOverlay.classList.remove('hidden');
                
                // Simulate network delay for UX
                await new Promise(resolve => setTimeout(resolve, 800));
                
                // Login as admin
                const session = await AuthService.login('admin');
                
                // Redirect to admin dashboard
                window.location.href = 'admin-dashboard.html';
            } catch (error) {
                loadingOverlay.classList.add('hidden');
                alert('Login failed: ' + error.message);
            }
        });
    }
    
    // User login button
    const userLoginBtn = document.getElementById('userLoginBtn');
    if (userLoginBtn) {
        userLoginBtn.addEventListener('click', async () => {
            const loadingOverlay = document.getElementById('loadingOverlay');
            
            try {
                loadingOverlay.classList.remove('hidden');
                
                // Simulate network delay for UX
                await new Promise(resolve => setTimeout(resolve, 800));
                
                // Login as user
                const session = await AuthService.login('user');
                
                // Redirect to user dashboard
                window.location.href = 'dashboard.html';
            } catch (error) {
                loadingOverlay.classList.add('hidden');
                alert('Login failed: ' + error.message);
            }
        });
    }
}

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.AuthService = AuthService;
}
