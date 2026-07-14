const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://localhost:5001/api'
  : '/api'; // Relative in production for deployment environments like Render/Vercel proxies

const api = {
  // Get current authentication token
  getToken() {
    return localStorage.getItem('token');
  },

  // Save auth token and user info
  saveAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  // Clear auth data
  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current logged-in user
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Helper request builder
  async request(endpoint, options = {}) {
    const token = this.getToken();
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers,
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, config);
      const data = await response.json();

      if (!response.ok) {
        // If JWT token expired or is invalid, log out the user
        if (response.status === 401 && token) {
          this.clearAuth();
          window.dispatchEvent(new Event('auth-expired'));
        }
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      console.error(`API Error: ${error.message}`);
      throw error;
    }
  },

  // Auth Operations
  register(username, email, password) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });
  },

  login(email, password) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  // Post Operations
  getPosts() {
    return this.request('/posts');
  },

  getPost(id) {
    return this.request(`/posts/${id}`);
  },

  createPost(title, content) {
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify({ title, content }),
    });
  },

  updatePost(id, title, content) {
    return this.request(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ title, content }),
    });
  },

  deletePost(id) {
    return this.request(`/posts/${id}`, {
      method: 'DELETE',
    });
  }
};
