// Enhanced Security Configuration for MHM Project Tracker with Admin Management
const SECURITY_CONFIG = {
  // Simple password hashing
  hashPassword: (password) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      const char = password.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
    }
    return Math.abs(hash).toString(36);
  },

  // User credentials (pre-computed hashes) with channel assignments
  users: {
    'admin': { 
      hash: '2f24jul', // admin123
      name: 'Administrator', 
      role: 'admin',
      channels: [], // Admin has access to all channels
      active: true
    },
    'mia': { 
      hash: 'hrpveb', // mia123
      name: 'Mia', 
      role: 'editor',
      channels: ['Main Brand', 'Clips Channel'],
      active: true
    },
    'leo': { 
      hash: 'iapqck', // leo123
      name: 'Leo', 
      role: 'editor',
      channels: ['Client Channel', 'Main Brand'],
      active: true
    },
    'kai': { 
      hash: 'iu2d1d', // kai123
      name: 'Kai', 
      role: 'editor',
      channels: ['Clips Channel'],
      active: true
    }
  },

  // Simple authentication
  authenticate: (username, password) => {
    console.log('🔍 Authenticating:', username);
    
    const user = SECURITY_CONFIG.users[username.toLowerCase()];
    if (!user) {
      console.log('❌ User not found:', username);
      return null;
    }
    
    if (!user.active) {
      console.log('❌ User account disabled:', username);
      return null;
    }
    
    const inputHash = SECURITY_CONFIG.hashPassword(password);
    console.log('🔑 Hash check:', inputHash, 'vs', user.hash);
    
    if (inputHash === user.hash) {
      console.log('✅ Login successful!');
      return {
        username: username.toLowerCase(),
        name: user.name,
        role: user.role,
        channels: user.channels || [],
        active: user.active
      };
    }
    
    console.log('❌ Wrong password');
    return null;
  },

  // Admin user management functions
  admin: {
    // Create a new user
    createUser: (adminUser, userData) => {
      if (!adminUser || adminUser.role !== 'admin') {
        console.log('❌ Unauthorized: Only admins can create users');
        return { success: false, error: 'Unauthorized access' };
      }

      const { username, password, name, role = 'editor', channels = [] } = userData;
      
      if (!username || !password || !name) {
        return { success: false, error: 'Missing required fields' };
      }

      const userKey = username.toLowerCase();
      if (SECURITY_CONFIG.users[userKey]) {
        return { success: false, error: 'Username already exists' };
      }

      SECURITY_CONFIG.users[userKey] = {
        hash: SECURITY_CONFIG.hashPassword(password),
        name: name,
        role: role,
        channels: channels,
        active: true
      };

      console.log('✅ User created:', username);
      SECURITY_CONFIG.saveUsers();
      return { success: true, message: 'User created successfully' };
    },

    // Update user information
    updateUser: (adminUser, username, updates) => {
      if (!adminUser || adminUser.role !== 'admin') {
        console.log('❌ Unauthorized: Only admins can update users');
        return { success: false, error: 'Unauthorized access' };
      }

      const userKey = username.toLowerCase();
      const user = SECURITY_CONFIG.users[userKey];
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Update allowed fields
      if (updates.name) user.name = updates.name;
      if (updates.role) user.role = updates.role;
      if (updates.channels !== undefined) user.channels = updates.channels;
      if (updates.active !== undefined) user.active = updates.active;
      if (updates.password) {
        user.hash = SECURITY_CONFIG.hashPassword(updates.password);
      }

      console.log('✅ User updated:', username);
      SECURITY_CONFIG.saveUsers();
      return { success: true, message: 'User updated successfully' };
    },

    // Delete a user
    deleteUser: (adminUser, username) => {
      if (!adminUser || adminUser.role !== 'admin') {
        console.log('❌ Unauthorized: Only admins can delete users');
        return { success: false, error: 'Unauthorized access' };
      }

      const userKey = username.toLowerCase();
      if (userKey === 'admin') {
        return { success: false, error: 'Cannot delete admin user' };
      }

      if (!SECURITY_CONFIG.users[userKey]) {
        return { success: false, error: 'User not found' };
      }

      delete SECURITY_CONFIG.users[userKey];
      console.log('✅ User deleted:', username);
      SECURITY_CONFIG.saveUsers();
      return { success: true, message: 'User deleted successfully' };
    },

    // Get all users (admin only)
    getAllUsers: (adminUser) => {
      if (!adminUser || adminUser.role !== 'admin') {
        console.log('❌ Unauthorized: Only admins can view all users');
        return { success: false, error: 'Unauthorized access' };
      }

      const users = Object.keys(SECURITY_CONFIG.users).map(username => ({
        username,
        name: SECURITY_CONFIG.users[username].name,
        role: SECURITY_CONFIG.users[username].role,
        channels: SECURITY_CONFIG.users[username].channels || [],
        active: SECURITY_CONFIG.users[username].active !== false
      }));

      return { success: true, users };
    },

    // Assign channels to a user
    assignChannels: (adminUser, username, channels) => {
      if (!adminUser || adminUser.role !== 'admin') {
        console.log('❌ Unauthorized: Only admins can assign channels');
        return { success: false, error: 'Unauthorized access' };
      }

      const userKey = username.toLowerCase();
      const user = SECURITY_CONFIG.users[userKey];
      
      if (!user) {
        return { success: false, error: 'User not found' };
      }

      user.channels = channels || [];
      console.log('✅ Channels assigned to', username, ':', channels);
      SECURITY_CONFIG.saveUsers();
      return { success: true, message: 'Channels assigned successfully' };
    }
  },

  // Get accessible channels for a user
  getUserChannels: (user) => {
    if (!user) return [];
    if (user.role === 'admin') return []; // Admin sees all channels
    return user.channels || [];
  },

  // Save users to localStorage
  saveUsers: () => {
    try {
      localStorage.setItem('mhm-users', JSON.stringify(SECURITY_CONFIG.users));
      console.log('👥 Users saved to storage');
    } catch (error) {
      console.error('Failed to save users:', error);
    }
  },

  // Load users from localStorage
  loadUsers: () => {
    try {
      const saved = localStorage.getItem('mhm-users');
      if (saved) {
        const users = JSON.parse(saved);
        // Merge with defaults to ensure admin exists
        SECURITY_CONFIG.users = { ...SECURITY_CONFIG.users, ...users };
        console.log('👥 Users loaded from storage');
      }
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  }
};

// Load users when script loads
SECURITY_CONFIG.loadUsers();

console.log('🚀 Enhanced security system with admin management loaded');