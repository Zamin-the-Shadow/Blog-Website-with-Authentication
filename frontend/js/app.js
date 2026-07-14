// SPA Application Controller for NexBlog
document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const navbar = document.getElementById('navbar');
  const navLinksList = document.getElementById('nav-links');
  const navToggle = document.getElementById('nav-toggle');
  
  const views = {
    home: document.getElementById('view-home'),
    post: document.getElementById('view-post'),
    login: document.getElementById('view-login'),
    register: document.getElementById('view-register'),
    editor: document.getElementById('view-editor')
  };

  // Forms
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const postForm = document.getElementById('post-form');

  // Interactive buttons and containers
  const postsGrid = document.getElementById('posts-grid');
  const emptyState = document.getElementById('empty-state');
  const loadingHome = document.getElementById('loading-home');
  const postFullContainer = document.getElementById('post-full');
  const toastContainer = document.getElementById('toast-container');

  // Auth element states
  const authShowElems = document.querySelectorAll('.nav-auth-show');
  const authHideElems = document.querySelectorAll('.nav-auth-hide');
  const navUser = document.getElementById('nav-user');
  const logoutBtn = document.getElementById('nav-logout');

  // Editor specific states
  const editorMode = document.getElementById('editor-mode');
  const editorSub = document.getElementById('editor-sub');
  const postTitleInput = document.getElementById('post-title-input');
  const postContentInput = document.getElementById('post-content-input');
  const postSubmitBtnText = document.getElementById('post-submit-btn').querySelector('.btn-text');
  const postSubmitBtnSpinner = document.getElementById('post-submit-btn').querySelector('.btn-loading');
  const postCancelBtn = document.getElementById('post-cancel-btn');

  // Application State
  let currentPostId = null; // For editing

  // --- Router System ---
  function router() {
    const hash = window.location.hash || '#/home';
    
    // Close nav menu on mobile navigation
    navLinksList.classList.remove('active');

    // Route matching
    if (hash === '#/home') {
      showView('home');
      loadPosts();
    } else if (hash.startsWith('#/post/')) {
      const postId = hash.split('#/post/')[1];
      showView('post');
      loadSinglePost(postId);
    } else if (hash === '#/login') {
      if (api.getToken()) {
        navigate('#/home');
      } else {
        showView('login');
      }
    } else if (hash === '#/register') {
      if (api.getToken()) {
        navigate('#/home');
      } else {
        showView('register');
      }
    } else if (hash === '#/new_post') {
      if (!api.getToken()) {
        showToast('Access Denied. Please authenticate.', 'error');
        navigate('#/login');
      } else {
        currentPostId = null;
        setupEditor('new');
        showView('editor');
      }
    } else if (hash.startsWith('#/edit/')) {
      if (!api.getToken()) {
        showToast('Access Denied. Please authenticate.', 'error');
        navigate('#/login');
      } else {
        const postId = hash.split('#/edit/')[1];
        currentPostId = postId;
        setupEditor('edit');
        showView('editor');
        loadPostIntoEditor(postId);
      }
    } else {
      // Fallback
      navigate('#/home');
    }
    
    updateNavbarActiveState(hash);
  }

  function navigate(hash) {
    window.location.hash = hash;
  }

  function showView(viewName) {
    Object.keys(views).forEach(key => {
      if (key === viewName) {
        views[key].classList.remove('hidden');
      } else {
        views[key].classList.add('hidden');
      }
    });
    // Scroll to top on view changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateNavbarActiveState(hash) {
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
      const dataView = link.getAttribute('data-view');
      if (dataView) {
        const routeHash = `#/${dataView}`;
        if (hash.startsWith(routeHash) || (dataView === 'home' && hash === '#/home')) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      }
    });
  }

  // --- UI & Auth Display State Handler ---
  function updateAuthState() {
    const user = api.getCurrentUser();
    if (user) {
      authShowElems.forEach(el => el.classList.remove('hidden'));
      authHideElems.forEach(el => el.classList.add('hidden'));
      navUser.textContent = `[${user.username}]`;
    } else {
      authShowElems.forEach(el => el.classList.add('hidden'));
      authHideElems.forEach(el => el.classList.remove('hidden'));
      navUser.textContent = '';
    }
  }

  // --- Notification System ---
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'error' ? 'error' : ''}`;
    
    toast.innerHTML = `
      <span>${message}</span>
      <button class="toast-close">&times;</button>
    `;
    
    toastContainer.appendChild(toast);
    
    // Auto dismiss after 4 seconds
    const timeoutId = setTimeout(() => {
      toast.style.animation = 'slideIn 0.3s ease-out reverse forwards';
      toast.addEventListener('animationend', () => toast.remove());
    }, 4000);

    toast.querySelector('.toast-close').addEventListener('click', () => {
      clearTimeout(timeoutId);
      toast.remove();
    });
  }

  // --- Loader Helper functions ---
  function toggleBtnLoading(btn, isLoading, loadingText = 'Processing...') {
    const textEl = btn.querySelector('.btn-text');
    const loadingEl = btn.querySelector('.btn-loading');
    
    if (isLoading) {
      btn.disabled = true;
      textEl.classList.add('hidden');
      loadingEl.classList.remove('hidden');
      loadingEl.textContent = loadingText;
    } else {
      btn.disabled = false;
      textEl.classList.remove('hidden');
      loadingEl.classList.add('hidden');
    }
  }

  // --- Fetch & Render Handlers ---

  // 1. Get and render all posts on home page
  async function loadPosts() {
    postsGrid.innerHTML = '';
    loadingHome.classList.remove('hidden');
    emptyState.classList.add('hidden');

    try {
      const posts = await api.getPosts();
      loadingHome.classList.add('hidden');

      if (!posts || posts.length === 0) {
        emptyState.classList.remove('hidden');
        return;
      }

      posts.forEach(post => {
        const card = document.createElement('article');
        card.className = 'post-card';
        
        const dateFormatted = new Date(post.createdAt).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });

        // Simple HTML sanitization
        const safeTitle = escapeHTML(post.title);
        const safeContent = escapeHTML(post.content);
        const safeAuthor = escapeHTML(post.author ? post.author.username : 'network_ghost');

        card.innerHTML = `
          <div class="post-card-header">
            <h2 class="post-card-title">${safeTitle}</h2>
            <div class="post-card-meta">
              <span>~/author: ${safeAuthor}</span>
              <span>~/date: ${dateFormatted}</span>
            </div>
          </div>
          <div class="post-card-content">${safeContent}</div>
          <div>
            <a href="#/post/${post._id}" class="btn btn-primary btn-card">
              <span class="btn-text">cat_post --open</span>
            </a>
          </div>
        `;
        postsGrid.appendChild(card);
      });

    } catch (error) {
      loadingHome.classList.add('hidden');
      showToast('Error loading posts feed', 'error');
    }
  }

  // 2. Load Single Post Details page
  async function loadSinglePost(id) {
    postFullContainer.innerHTML = `
      <div class="loading-indicator">
        <div class="spinner"></div>
        <p>Opening data connection...</p>
      </div>
    `;

    try {
      const post = await api.getPost(id);
      const currentUser = api.getCurrentUser();
      const isOwner = currentUser && post.author && currentUser.id === post.author._id;

      const dateFormatted = new Date(post.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const safeTitle = escapeHTML(post.title);
      const safeContent = escapeHTML(post.content);
      const safeAuthor = escapeHTML(post.author ? post.author.username : 'network_ghost');

      let actionButtons = '';
      if (isOwner) {
        actionButtons = `
          <div class="post-full-actions">
            <button class="btn btn-primary" id="btn-edit-post">
              <span class="btn-text">$ edit --post</span>
            </button>
            <button class="btn btn-danger" id="btn-delete-post">
              <span class="btn-text">$ rm --force</span>
            </button>
          </div>
        `;
      }

      postFullContainer.innerHTML = `
        <article>
          <header>
            <h1 class="post-full-title">${safeTitle}</h1>
            <div class="post-full-meta">
              <span>~/author: ${safeAuthor}</span>
              <span>~/date: ${dateFormatted}</span>
            </div>
          </header>
          <div class="post-full-content">${safeContent}</div>
          ${actionButtons}
        </article>
      `;

      // Set up click events for action buttons
      if (isOwner) {
        document.getElementById('btn-edit-post').addEventListener('click', () => {
          navigate(`#/edit/${post._id}`);
        });

        document.getElementById('btn-delete-post').addEventListener('click', async () => {
          if (confirm('Are you sure you want to delete this transmission permanently?')) {
            try {
              await api.deletePost(post._id);
              showToast('Transmission deleted from the network.');
              navigate('#/home');
            } catch (err) {
              showToast(err.message, 'error');
            }
          }
        });
      }

    } catch (error) {
      postFullContainer.innerHTML = `
        <div class="terminal-box">
          <p><span class="prompt">$</span> cat /posts/${id}</p>
          <p class="form-error">Error: ${escapeHTML(error.message)}</p>
          <p class="dim" style="margin-top: 1rem;"><a href="#/home">&lt;- Return to home</a></p>
        </div>
      `;
    }
  }

  // 3. Load Post Into Form fields for Edit Mode
  async function loadPostIntoEditor(id) {
    postTitleInput.value = '';
    postContentInput.value = '';
    postTitleInput.disabled = true;
    postContentInput.disabled = true;

    try {
      const post = await api.getPost(id);
      const currentUser = api.getCurrentUser();
      
      if (!post.author || currentUser.id !== post.author._id) {
        showToast('Not authorized to edit this post.', 'error');
        navigate('#/home');
        return;
      }

      postTitleInput.disabled = false;
      postContentInput.disabled = false;
      postTitleInput.value = post.title;
      postContentInput.value = post.content;
    } catch (error) {
      showToast('Error retrieving post details', 'error');
      navigate('#/home');
    }
  }

  // --- Editor config ---
  function setupEditor(mode) {
    postForm.reset();
    postTitleInput.disabled = false;
    postContentInput.disabled = false;

    if (mode === 'new') {
      editorMode.textContent = 'new_post';
      editorSub.textContent = 'Compose your transmission';
      postSubmitBtnText.textContent = '$ publish --now';
    } else {
      editorMode.textContent = 'edit_post';
      editorSub.textContent = 'Update the existing transmission';
      postSubmitBtnText.textContent = '$ update --force';
    }
  }

  // Helper function to sanitize HTML output
  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // --- Event Listeners ---

  // SPA navigation links click handler
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const view = link.getAttribute('data-view');
      if (view) {
        e.preventDefault();
        navigate(`#/${view}`);
      }
    });
  });

  // Logo navigation click handler
  document.getElementById('nav-logo').addEventListener('click', (e) => {
    e.preventDefault();
    navigate('#/home');
  });

  // Mobile navigation hamburger toggle
  navToggle.addEventListener('click', () => {
    navLinksList.classList.toggle('active');
  });

  // Login Form Submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('login-error');
    const submitBtn = document.getElementById('login-btn');

    errorEl.classList.add('hidden');
    toggleBtnLoading(submitBtn, true, 'Verifying...');

    try {
      const res = await api.login(email, password);
      api.saveAuth(res.token, res.user);
      updateAuthState();
      showToast(`Welcome back, ${res.user.username}`);
      navigate('#/home');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.remove('hidden');
    } finally {
      toggleBtnLoading(submitBtn, false);
    }
  });

  // Register Form Submission
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('register-username').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const errorEl = document.getElementById('register-error');
    const submitBtn = document.getElementById('register-btn');

    errorEl.classList.add('hidden');
    toggleBtnLoading(submitBtn, true, 'Registering...');

    try {
      const res = await api.register(username, email, password);
      api.saveAuth(res.token, res.user);
      updateAuthState();
      showToast(`Account successfully initialized, ${res.user.username}`);
      navigate('#/home');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.remove('hidden');
    } finally {
      toggleBtnLoading(submitBtn, false);
    }
  });

  // Create/Edit Post Form Submission
  postForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = postTitleInput.value.trim();
    const content = postContentInput.value;
    const errorEl = document.getElementById('post-error');
    const submitBtn = document.getElementById('post-submit-btn');

    errorEl.classList.add('hidden');
    toggleBtnLoading(submitBtn, true, 'Transmitting...');

    try {
      if (currentPostId) {
        // Edit mode
        await api.updatePost(currentPostId, title, content);
        showToast('Post updated successfully.');
        navigate(`#/post/${currentPostId}`);
      } else {
        // Create mode
        const newPost = await api.createPost(title, content);
        showToast('Post transmitted successfully.');
        navigate(`#/post/${newPost._id}`);
      }
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.classList.remove('hidden');
    } finally {
      toggleBtnLoading(submitBtn, false);
    }
  });

  // Logout Click Handler
  logoutBtn.addEventListener('click', (e) => {
    e.preventDefault();
    api.clearAuth();
    updateAuthState();
    showToast('Logged out of system.');
    navigate('#/home');
  });

  // Form cancel / redirect handlers
  postCancelBtn.addEventListener('click', () => {
    if (currentPostId) {
      navigate(`#/post/${currentPostId}`);
    } else {
      navigate('#/home');
    }
  });

  // Hook into other page footer links for form redirects
  document.querySelectorAll('a[data-view]').forEach(link => {
    // Only bind those that are inside views (like login footer, register footer)
    if (!link.classList.contains('nav-link')) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.getAttribute('data-view');
        navigate(`#/${view}`);
      });
    }
  });

  // Listen to expired auth events triggered from API fetch wrapper
  window.addEventListener('auth-expired', () => {
    updateAuthState();
    showToast('Session expired. Please log in again.', 'error');
    navigate('#/login');
  });

  // --- Initial Setup ---
  window.addEventListener('hashchange', router);
  
  // Set initial login/auth UI states and run router
  updateAuthState();
  router();
});
