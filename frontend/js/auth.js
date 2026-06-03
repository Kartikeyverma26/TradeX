/**
 * Auth & session (localStorage demo — wire to backend in production)
 */
const Auth = {
    SESSION_KEY: 'exportnest_user',
    REGISTRY_KEY: 'exportnest_users',
    AUTH_PAGES: ['login.html', 'signup.html', 'admin-login.html'],
    ADMIN_INITIALS: 'AD',

    getAdminEmail() {
        return EXPORTNEST_CONFIG?.ADMIN?.email || 'admin@exportnest.com';
    },

    applyAdminBranding() {
        const email = this.getAdminEmail();
        document.querySelectorAll('[data-admin-email]').forEach(el => {
            el.textContent = email;
        });
        document.querySelectorAll('[data-user-avatar-initials]').forEach(el => {
            el.textContent = this.ADMIN_INITIALS;
        });
    },

    hashPassword(password) {
        return btoa(unescape(encodeURIComponent(`exportnest:${password}`)));
    },

    getRegistry() {
        try {
            return JSON.parse(localStorage.getItem(this.REGISTRY_KEY) || '[]');
        } catch {
            return [];
        }
    },

    saveRegistry(users) {
        localStorage.setItem(this.REGISTRY_KEY, JSON.stringify(users));
    },

    getUser() {
        try {
            const raw = localStorage.getItem(this.SESSION_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    },

    setUser(user) {
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    },

    signOut() {
        localStorage.removeItem(this.SESSION_KEY);
        window.location.href = 'login.html';
    },

    isLoggedIn() {
        return Boolean(this.getUser());
    },

    isAdmin() {
        return this.getUser()?.role === 'admin';
    },

    isAuthPage() {
        const path = window.location.pathname.toLowerCase();
        return this.AUTH_PAGES.some(p => path.includes(p));
    },

    redirectIfAuthenticated() {
        if (!this.isLoggedIn()) return;
        window.location.href = 'index.html';
    },

    requireAuth() {
        if (this.isAuthPage()) {
            this.redirectIfAuthenticated();
            return;
        }
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
        }
    },

    register({ name, email, password }) {
        const users = this.getRegistry();
        const normalized = email.trim().toLowerCase();
        if (users.some(u => u.email === normalized)) {
            return { ok: false, error: 'An account with this email already exists.' };
        }
        if (password.length < 6) {
            return { ok: false, error: 'Password must be at least 6 characters.' };
        }
        const user = {
            id: `user_${Date.now()}`,
            name: name.trim(),
            email: normalized,
            passwordHash: this.hashPassword(password),
            role: 'user',
            picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=6366f1&color=fff`,
            provider: 'email',
            createdAt: new Date().toISOString(),
        };
        users.push(user);
        this.saveRegistry(users);
        const { passwordHash, ...session } = user;
        this.setUser(session);
        return { ok: true };
    },

    loginWithEmail(email, password) {
        const normalized = email.trim().toLowerCase();
        const users = this.getRegistry();
        const found = users.find(u => u.email === normalized);
        if (!found || found.passwordHash !== this.hashPassword(password)) {
            return { ok: false, error: 'Invalid email or password.' };
        }
        const { passwordHash, ...session } = found;
        this.setUser(session);
        return { ok: true };
    },

    loginAdmin(email, password) {
        const cfg = EXPORTNEST_CONFIG?.ADMIN;
        if (!cfg || email.trim().toLowerCase() !== cfg.email.toLowerCase() || password !== cfg.password) {
            return { ok: false, error: 'Invalid admin credentials.' };
        }
        this.setUser({
            id: 'admin',
            name: 'ExportNest Admin',
            email: cfg.email,
            role: 'admin',
            picture: null,
            provider: 'admin',
        });
        return { ok: true };
    },

    applyUserAvatars(user, name) {
        const isAdmin = user.role === 'admin';
        const pic =
            !isAdmin && user.picture
                ? user.picture
                : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6366f1&color=fff`;

        document.querySelectorAll('[data-user-avatar-wrap]').forEach(wrap => {
            const img = wrap.querySelector('[data-user-avatar]');
            const icon = wrap.querySelector('[data-user-avatar-icon]');
            const initials = wrap.querySelector('[data-user-avatar-initials]');
            if (isAdmin) {
                wrap.classList.add('user-avatar-slot--admin');
                if (img) img.classList.add('hidden');
                if (icon) icon.classList.remove('hidden');
                if (initials) initials.textContent = this.ADMIN_INITIALS;
            } else {
                wrap.classList.remove('user-avatar-slot--admin');
                if (img) {
                    img.classList.remove('hidden');
                    img.src = pic;
                    img.alt = name;
                }
                if (icon) icon.classList.add('hidden');
            }
        });

        document.querySelectorAll('#userMenuTrigger [data-user-avatar]').forEach(img => {
            const wrap = img.closest('.user-avatar-btn');
            const icon = wrap?.querySelector('[data-user-avatar-icon]');
            const initials = wrap?.querySelector('[data-user-avatar-initials]');
            if (isAdmin) {
                img.classList.add('hidden');
                icon?.classList.remove('hidden');
                if (initials) initials.textContent = this.ADMIN_INITIALS;
            } else {
                img.classList.remove('hidden');
                img.src = pic;
                img.alt = name;
                icon?.classList.add('hidden');
            }
        });
    },

    applyUserToDashboard() {
        const user = this.getUser();
        if (!user) return;
        const isAdmin = user.role === 'admin';
        const name = user.name || 'User';
        const emailLine = user.email || (isAdmin ? this.getAdminEmail() : '');

        document.querySelectorAll('[data-user-name]').forEach(el => {
            el.textContent = name;
        });
        document.querySelectorAll('[data-user-email]').forEach(el => {
            el.textContent = emailLine;
        });

        this.applyUserAvatars(user, name);

        const badge = document.getElementById('roleBadge');
        if (badge) {
            if (isAdmin) {
                badge.textContent = 'Admin';
                badge.className =
                    'inline-flex items-center gap-1 rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-indigo-700';
            } else {
                badge.classList.add('hidden');
            }
        }
    },

    initUserMenu() {
        const trigger = document.getElementById('userMenuTrigger');
        const menu = document.getElementById('userMenu');
        if (!trigger || !menu) return;

        trigger.addEventListener('click', e => {
            e.stopPropagation();
            menu.classList.toggle('hidden');
        });
        document.addEventListener('click', () => menu.classList.add('hidden'));
        document.getElementById('signOutBtn')?.addEventListener('click', e => {
            e.preventDefault();
            this.signOut();
        });
    },

    showAuthError(elId, message) {
        const el = document.getElementById(elId);
        if (!el) return;
        const textEl = el.querySelector('.auth-error__text');
        if (textEl) textEl.textContent = message;
        else el.textContent = message;
        el.classList.remove('hidden');
    },

    clearAuthError(elId) {
        const el = document.getElementById(elId);
        if (!el) return;
        const textEl = el.querySelector('.auth-error__text');
        if (textEl) textEl.textContent = '';
        else el.textContent = '';
        el.classList.add('hidden');
    },
};

if (!Auth.isAuthPage()) {
    Auth.requireAuth();
}
