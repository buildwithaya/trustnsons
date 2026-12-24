/**
 * TRUST & SONS — CLIENT-SIDE AUTH MODULE (localStorage)
 * Redirects unauthenticated users to dedicated login.html page (no popup).
 */

(function () {
  const USERS_KEY = 'tns-users';
  const SESSION_KEY = 'tns-session';

  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveUsers(list) {
    localStorage.setItem(USERS_KEY, JSON.stringify(list));
  }

  function getUser() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(user) {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    syncAuthUI();
  }

  function isLoggedIn() {
    return Boolean(getUser());
  }

  function login(email, password) {
    const normEmail = (email || '').trim().toLowerCase();
    if (!normEmail || !password) {
      return { ok: false, error: 'Email and password are required.' };
    }
    const users = loadUsers();
    const found = users.find(u => u.email === normEmail);
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password. Need an account? Click Register.' };
    }
    const sessionUser = { name: found.name, email: found.email, phone: found.phone || '' };
    setSession(sessionUser);
    return { ok: true, user: sessionUser };
  }

  function register({ name, email, phone, password }) {
    const cleanName = (name || '').trim();
    const normEmail = (email || '').trim().toLowerCase();
    const cleanPhone = (phone || '').trim();

    if (!cleanName || !normEmail || !password) {
      return { ok: false, error: 'Name, email, and password are required.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    const users = loadUsers();
    if (users.some(u => u.email === normEmail)) {
      return { ok: false, error: 'Email is already registered. Please log in.' };
    }

    const newUser = { name: cleanName, email: normEmail, phone: cleanPhone, password };
    users.push(newUser);
    saveUsers(users);

    const sessionUser = { name: cleanName, email: normEmail, phone: cleanPhone };
    setSession(sessionUser);
    return { ok: true, user: sessionUser };
  }

  function logout() {
    setSession(null);
    notify('You have been logged out.');
  }

  function notify(msg) {
    if (typeof window.showToast === 'function') {
      window.showToast(msg);
      return;
    }
    const pdpToast = document.getElementById('pdp-toast');
    if (pdpToast) {
      pdpToast.innerHTML = `<span style="font-size:1rem">✦</span><span>${msg}</span>`;
      pdpToast.classList.add('show');
      setTimeout(() => pdpToast.classList.remove('show'), 3200);
      return;
    }
    let toast = document.getElementById('toast-notification');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast-notification';
      toast.className = 'toast-notice';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span style="font-size:1rem">✦</span><span>${msg}</span>`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function getCurrentRelativeUrl() {
    const file = window.location.pathname.split('/').pop() || 'home.html';
    return `${file}${window.location.search}${window.location.hash}`;
  }

  function goToLogin(mode = 'login', nextOverride = null) {
    const next = nextOverride || getCurrentRelativeUrl();
    const qs = new URLSearchParams({ mode, next });
    window.location.href = `login.html?${qs.toString()}`;
  }

  function requireAuth(onAuthed) {
    const user = getUser();
    if (user) {
      if (typeof onAuthed === 'function') onAuthed(user);
      return true;
    }
    goToLogin('login');
    return false;
  }

  function syncAuthUI() {
    const user = getUser();

    document.querySelectorAll('[data-auth-trigger]').forEach(btn => {
      if (user) {
        const firstName = user.name.split(' ')[0];
        btn.textContent = `${firstName} · Logout`;
        btn.classList.add('is-authed');
        btn.title = `Signed in as ${user.email}. Click to log out.`;
      } else {
        btn.textContent = 'Login';
        btn.classList.remove('is-authed');
        btn.title = 'Login / Register Account';
      }
    });

    document.querySelectorAll('[data-auth-banner]').forEach(banner => {
      if (user) {
        banner.classList.add('is-authed');
        banner.innerHTML = `
          <span>✓ Signed in as <strong>${user.name}</strong> (${user.email})</span>
          <button type="button" class="tns-banner-link" data-auth-logout>Logout</button>
        `;
      } else {
        banner.classList.remove('is-authed');
        banner.innerHTML = `
          <span>🔒 Please log in before placing an order.</span>
          <button type="button" class="tns-banner-link" data-auth-open="login">Login / Register &rarr;</button>
        `;
      }
    });

    if (user) {
      ['pdp-order-name', 'order-name'].forEach(id => {
        const el = document.getElementById(id);
        if (el && !el.value.trim()) {
          el.value = user.name;
        }
      });
    }
  }

  function bindDelegatedEvents() {
    document.addEventListener('click', (e) => {
      const authTrigger = e.target.closest('[data-auth-trigger]');
      if (authTrigger) {
        e.preventDefault();
        if (isLoggedIn()) {
          logout();
        } else {
          goToLogin('login');
        }
        return;
      }

      const authOpen = e.target.closest('[data-auth-open]');
      if (authOpen) {
        e.preventDefault();
        goToLogin(authOpen.dataset.authOpen || 'login');
        return;
      }

      const logoutBtn = e.target.closest('[data-auth-logout]');
      if (logoutBtn) {
        e.preventDefault();
        logout();
        return;
      }

      const gatedLink = e.target.closest('[data-require-auth]');
      if (gatedLink && !isLoggedIn()) {
        e.preventDefault();
        goToLogin('login');
      }
    });
  }

  window.TNSAuth = {
    isLoggedIn,
    getUser,
    login,
    register,
    logout,
    goToLogin,
    openModal: goToLogin,
    requireAuth,
    syncAuthUI
  };

  document.addEventListener('DOMContentLoaded', () => {
    bindDelegatedEvents();
    syncAuthUI();
  });
})();
