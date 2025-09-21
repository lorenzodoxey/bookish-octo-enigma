// MHM Project Tracker - Netlify Identity Integration
// This module handles authentication using Netlify Identity for cross-device user sync

const Auth = {
  // Store for auth state
  state: {
    user: null,
    isLoggedIn: false,
    token: null,
    roles: [],
    userMetadata: {},
    initialized: false
  },

  // Event callbacks
  callbacks: {
    onLogin: null,
    onLogout: null,
    onUserChange: null,
    onError: null,
    onReady: null
  },

  // Initialize the Netlify Identity widget
  init: function() {
    console.log('Initializing Auth module...');
    
    // Check if we're on a Netlify domain or localhost
    const isNetlify = window.location.hostname.includes('.netlify.app') || 
                     window.location.hostname.includes('.netlify.com') ||
                     window.location.hostname === 'localhost' ||
                     window.location.hostname === '127.0.0.1';
    
    if (!isNetlify) {
      console.warn('Netlify Identity may not work on this domain. Deploy to Netlify for full functionality.');
    }
    
    // Wait for the netlifyIdentity global to be available
    let attempts = 0;
    const maxAttempts = 50; // 5 seconds max wait time
    
    const checkIdentity = setInterval(() => {
      attempts++;
      
      if (window.netlifyIdentity) {
        clearInterval(checkIdentity);
        this.initializeWidget();
      } else if (attempts >= maxAttempts) {
        clearInterval(checkIdentity);
        console.error('Netlify Identity widget failed to load');
        this.handleError(new Error('Netlify Identity widget failed to load. Please refresh the page.'));
      }
    }, 100);
  },
  
  // Initialize the widget once it's loaded
  initializeWidget: function() {
    console.log('Netlify Identity widget loaded');
    
    try {
      // Configure the widget
      window.netlifyIdentity.on('init', user => {
        console.log('Netlify Identity initialized', user ? 'with user' : 'without user');
        this.state.initialized = true;
        
        if (user) {
          this.handleIdentityLogin(user);
        }
        
        if (this.callbacks.onReady) {
          this.callbacks.onReady(Boolean(user));
        }
      });
      
      // Handle login event
      window.netlifyIdentity.on('login', user => {
        console.log('Netlify Identity login event', user);
        this.handleIdentityLogin(user);
        window.netlifyIdentity.close();
      });
      
      // Handle logout event
      window.netlifyIdentity.on('logout', () => {
        console.log('Netlify Identity logout event');
        this.handleIdentityLogout();
      });
      
      // Handle error events
      window.netlifyIdentity.on('error', err => {
        console.error('Netlify Identity error:', err);
        this.handleError(err);
      });
      
      // Check for token expiration on window focus
      window.addEventListener('focus', () => {
        if (this.state.user && this.hasTokenExpired()) {
          console.log('User token expired, logging out');
          this.logout();
        }
      });
      
      // Initialize the widget
      window.netlifyIdentity.init();
      
    } catch (error) {
      console.error('Error initializing Netlify Identity:', error);
      this.handleError(error);
    }
  },
  
  // Handle errors consistently
  handleError: function(error) {
    if (this.callbacks.onError) {
      this.callbacks.onError(error);
    }
  },
  
  // Open login modal
  openLogin: function() {
    if (!this.state.initialized) {
      this.showMessage('Authentication system is still loading. Please wait a moment and try again.', 'warning');
      return;
    }
    
    if (window.netlifyIdentity) {
      try {
        window.netlifyIdentity.open('login');
      } catch (error) {
        console.error('Error opening login:', error);
        this.handleError(error);
      }
    } else {
      console.error('Netlify Identity widget not loaded');
      this.handleError(new Error('Netlify Identity widget not loaded'));
    }
  },
  
  // Request access (for invite-only mode)
  requestAccess: function() {
    // Show a form for users to request access
    const email = prompt('Enter your email address to request access:');
    if (email && this.isValidEmail(email)) {
      // Store the request locally and show message to contact admin
      const requests = JSON.parse(localStorage.getItem('access-requests') || '[]');
      if (!requests.includes(email)) {
        requests.push(email);
        localStorage.setItem('access-requests', JSON.stringify(requests));
      }
      
      this.showMessage(`Access request submitted for ${email}. An administrator will review your request and send you an invitation if approved.`, 'info');
      
    } else if (email) {
      this.showMessage('Please enter a valid email address.', 'error');
    }
  },
  
  // Show message to user
  showMessage: function(message, type = 'info') {
    if (this.callbacks.onError) {
      this.callbacks.onError({
        type: type,
        message: message
      });
    } else {
      alert(message);
    }
  },
  
  // Helper function to validate email
  isValidEmail: function(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },
  
  // Logout current user
  logout: function() {
    if (window.netlifyIdentity) {
      window.netlifyIdentity.logout();
    }
  },
  
  // Get current user JWT
  getToken: function() {
    if (!this.state.isLoggedIn || !this.state.user) return null;
    
    const token = this.state.user?.token?.access_token;
    if (!token) return null;
    
    // Check if token is expired
    if (this.hasTokenExpired()) {
      console.warn('Token expired, logging out');
      setTimeout(() => this.logout(), 0);
      return null;
    }
    
    return token;
  },
  
  // Check if current token is expired
  hasTokenExpired: function() {
    if (!this.state.user?.token) return true;
    
    try {
      // Token expiration is in seconds
      const expiresAt = this.state.user.token.expires_at;
      if (!expiresAt) return false;
      
      // Add a 5-minute buffer for clock skew
      const expiryBuffer = 300000; // 5 minutes in milliseconds
      const isExpired = new Date().getTime() > (expiresAt * 1000) - expiryBuffer;
      return isExpired;
    } catch (error) {
      console.error('Error checking token expiration', error);
      return true; // Assume expired if we can't verify
    }
  },
  
  // Handle login from Identity widget
  handleIdentityLogin: function(user) {
    if (!user) return;
    
    this.state.user = user;
    this.state.isLoggedIn = true;
    this.state.token = user.token?.access_token || null;
    this.state.roles = user.app_metadata?.roles || [];
    this.state.userMetadata = user.user_metadata || {};
    
    // Save minimal user data for cross-device sync
    localStorage.setItem('mhm-user-id', user.id);
    localStorage.setItem('mhm-user-email', user.email);
    localStorage.setItem('mhm-user-name', user.user_metadata?.full_name || user.email);
    
    console.log('User authenticated', {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name,
      roles: this.state.roles
    });
    
    // Call onLogin callback if defined
    if (this.callbacks.onLogin) {
      this.callbacks.onLogin(this.getUserData());
    }
    
    // Call onUserChange callback if defined
    if (this.callbacks.onUserChange) {
      this.callbacks.onUserChange(this.getUserData());
    }
  },
  
  // Handle logout from Identity widget
  handleIdentityLogout: function() {
    this.state.user = null;
    this.state.isLoggedIn = false;
    this.state.token = null;
    this.state.roles = [];
    this.state.userMetadata = {};
    
    // Clear user data from local storage
    localStorage.removeItem('mhm-user-id');
    localStorage.removeItem('mhm-user-email');
    localStorage.removeItem('mhm-user-name');
    
    console.log('User logged out');
    
    // Call onLogout callback if defined
    if (this.callbacks.onLogout) {
      this.callbacks.onLogout();
    }
    
    // Call onUserChange callback if defined
    if (this.callbacks.onUserChange) {
      this.callbacks.onUserChange(null);
    }
  },
  
  // Get current user data in a simplified format
  getUserData: function() {
    if (!this.state.isLoggedIn || !this.state.user) return null;
    
    return {
      id: this.state.user.id,
      email: this.state.user.email,
      name: this.state.user.user_metadata?.full_name || this.state.user.email.split('@')[0],
      roles: this.state.roles,
      metadata: this.state.userMetadata,
      isLoggedIn: true,
      isAdmin: this.hasRole('admin'),
      isEditor: this.hasRole('editor') || this.hasRole('admin')
    };
  },
  
  // Check if user has specific role
  hasRole: function(role) {
    return this.state.roles.includes(role);
  },
  
  // Check if user is approved (has any role)
  isApproved: function() {
    return this.state.roles.length > 0;
  },
  
  // Get pending access requests (admin only)
  getPendingRequests: function() {
    if (!this.hasRole('admin')) return [];
    return JSON.parse(localStorage.getItem('access-requests') || '[]');
  },
  
  // Clear access request after invitation sent (admin only)
  clearAccessRequest: function(email) {
    if (!this.hasRole('admin')) return;
    const requests = JSON.parse(localStorage.getItem('access-requests') || '[]');
    const filtered = requests.filter(req => req !== email);
    localStorage.setItem('access-requests', JSON.stringify(filtered));
  },
  
  // Set event handlers
  on: function(event, callback) {
    if (typeof callback !== 'function') return;
    
    switch (event) {
      case 'login':
        this.callbacks.onLogin = callback;
        break;
      case 'logout':
        this.callbacks.onLogout = callback;
        break;
      case 'user':
        this.callbacks.onUserChange = callback;
        break;
      case 'error':
        this.callbacks.onError = callback;
        break;
      case 'ready':
        this.callbacks.onReady = callback;
        break;
      default:
        console.warn(`Unknown event: ${event}`);
    }
  }
};

// Initialize when the DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  Auth.init();
});
