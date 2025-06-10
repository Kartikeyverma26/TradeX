const Auth = {
    SESSION_KEY: 'tradex_user',
    AUTH_PAGES: ['admin-login.html'],
    PUBLIC_PAGES: ['resources.html', 'company.html', 'legal.html'],
    ADMIN_INITIALS: 'AD',

    csrfToken: null,

    async fetchCsrfToken() {
        const csrfResponse = await fetch(`${TRADEX_CONFIG.API_BASE}/auth/csrf`, {
            credentials: 'include'
        });
        if (csrfResponse.ok) {
            this.csrfToken = (await csrfResponse.json()).token;
        }
        return this.csrfToken;
    },

    async api(path, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };
        const method = (options.method || 'GET').toUpperCase();
        if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
            if (!this.csrfToken) {
                await this.fetchCsrfToken();
            }
            if (this.csrfToken) {
                headers['X-XSRF-TOKEN'] = this.csrfToken;
            }
        }
        let response = await fetch(`${TRADEX_CONFIG.API_BASE}${path}`, {
            credentials: 'include',
            ...options,
            headers
        });
        // Refresh rotated CSRF token once on 403 for state-changing requests
        if (response.status === 403 && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
            this.csrfToken = null;
            await this.fetchCsrfToken();
            if (this.csrfToken) {
                headers['X-XSRF-TOKEN'] = this.csrfToken;
                response = await fetch(`${TRADEX_CONFIG.API_BASE}${path}`, {
                    credentials: 'include',
                    ...options,
                    headers
                });
            }
        }
        return response;
    },

    getUser() {
        try {
            return JSON.parse(sessionStorage.getItem(this.SESSION_KEY) || 'null');
        } catch {
            return null;
        }
    },

    setUser(user) {
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    },

    clearUser() {
        sessionStorage.removeItem(this.SESSION_KEY);
    },

    async loadUser() {
        let response;
        try {
            response = await this.api('/auth/me');
        } catch {
            this.clearUser();
            return null;
        }
        if (!response.ok) {
            this.clearUser();
            return null;
        }
        const user = await response.json();
        this.setUser(user);
        return user;
    },

    async signOut() {
        try {
            await this.api('/auth/logout', { method: 'POST' });
        } finally {
            this.csrfToken = null;
            this.clearUser();
            window.location.href = '../index.html?auth=login';
        }
    },

    isLoggedIn() {
        return Boolean(this.getUser());
    },

    isAdmin() {
        return this.getUser()?.role === 'ADMIN';
    },

    isAuthPage() {
        const path = window.location.pathname.toLowerCase();
        return this.AUTH_PAGES.some(page => path.includes(page));
    },

    isPublicInfoPage() {
        const path = window.location.pathname.toLowerCase();
        return this.PUBLIC_PAGES.some(page => path.includes(page));
    },

    isLandingPage() {
        const path = window.location.pathname.toLowerCase();
        return path.endsWith('/index.html') && !path.includes('/html/');
    },

    async redirectIfAuthenticated() {
        const user = await this.loadUser();
        if (user) {
            window.location.href = 'index.html';
        }
    },

    async requireAuth() {
        if (this.isAuthPage()) {
            await this.redirectIfAuthenticated();
            return null;
        }
        if (this.isPublicInfoPage()) {
            return null;
        }
        const user = await this.loadUser();
        if (!user) {
            window.location.replace('../index.html?auth=login');
            return null;
        }
        return user;
    },

    async register({ name, email, password }) {
        const response = await this.api('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password })
        });
        if (!response.ok) {
            const body = await response.json().catch(() => ({ error: 'Registration failed' }));
            return { ok: false, error: body.error || 'Registration failed' };
        }
        this.csrfToken = null;
        this.setUser(await response.json());
        return { ok: true };
    },

    async loginWithEmail(email, password) {
        const response = await this.api('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        if (!response.ok) {
            const body = await response.json().catch(() => ({ error: 'Login failed' }));
            return { ok: false, error: body.error || 'Login failed' };
        }
        this.csrfToken = null;
        this.setUser(await response.json());
        return { ok: true };
    },

    async loginWithGoogle(credential) {
        const response = await this.api('/auth/google', {
            method: 'POST',
            body: JSON.stringify({ credential })
        });
        if (!response.ok) {
            const body = await response.json().catch(() => ({ error: 'Google sign-in failed' }));
            return { ok: false, error: body.error || 'Google sign-in failed' };
        }
        this.csrfToken = null;
        this.setUser(await response.json());
        return { ok: true };
    },

    async loginAdmin(email, password) {
        const result = await this.loginWithEmail(email, password);
        if (!result.ok) return result;
        if (!this.isAdmin()) {
            await this.api('/auth/logout', { method: 'POST' }).catch(() => {});
            this.csrfToken = null;
            this.clearUser();
            return { ok: false, error: 'This account does not have administrator access.' };
        }
        return result;
    },

    applyUserToDashboard() {
        const user = this.getUser();
        if (!user) return;
        const displayName = user.name || 'User';
        const initials = user.role === 'ADMIN'
            ? this.ADMIN_INITIALS
            : displayName.trim().slice(0, 2).toUpperCase();

        document.querySelectorAll('[data-user-name]').forEach(el => {
            el.textContent = displayName;
        });
        document.querySelectorAll('[data-user-email]').forEach(el => {
            el.textContent = user.email || '';
        });
        document.querySelectorAll('[data-user-avatar-initials]').forEach(el => {
            el.textContent = initials;
        });
        document.querySelectorAll('[data-user-avatar-icon]').forEach(el => {
            el.classList.remove('hidden');
        });
        const badge = document.getElementById('roleBadge');
        const adminPanelLink = document.getElementById('adminPanelLink');
        if (adminPanelLink && user.role === 'ADMIN') adminPanelLink.classList.remove('hidden');
        if (badge) {
            if (user.role === 'ADMIN') {
                badge.textContent = 'Admin';
                badge.classList.remove('hidden');
            } else {
                badge.textContent = '';
                badge.classList.add('hidden');
            }
        }
    },

    initUserMenu() {
        const trigger = document.getElementById('userMenuTrigger');
        const menu = document.getElementById('userMenu');
        trigger?.addEventListener('click', event => {
            event.stopPropagation();
            menu?.classList.toggle('hidden');
        });
        document.addEventListener('click', () => menu?.classList.add('hidden'));
        document.getElementById('signOutBtn')?.addEventListener('click', event => {
            event.preventDefault();
            this.signOut();
        });
    },

    showAuthError(id, message) {
        const element = document.getElementById(id);
        if (!element) return;
        element.querySelector('.auth-error__text')?.replaceChildren(document.createTextNode(message));
        element.classList.remove('hidden');
    },

    clearAuthError(id) {
        const element = document.getElementById(id);
        if (!element) return;
        element.classList.add('hidden');
    }
};

if (!Auth.isLandingPage() && !Auth.isAuthPage() && !Auth.isPublicInfoPage()) {
    window.tradeXAuthCheck = Auth.requireAuth();
}
