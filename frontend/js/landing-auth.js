const authModal = document.getElementById('authModal');
const modalTitle = document.getElementById('authModalTitle');
const modalSubtitle = document.getElementById('authModalSubtitle');
let lastAuthTrigger = null;

function setAuthMode(mode) {
    const isSignup = mode === 'signup';
    document.querySelectorAll('[data-auth-form]').forEach(form => {
        form.classList.toggle('is-hidden', form.dataset.authForm !== mode);
    });
    document.querySelectorAll('[data-auth-switch]').forEach(link => {
        link.classList.toggle('is-hidden', link.dataset.authSwitch === mode);
    });
    modalTitle.textContent = isSignup ? 'Create your account' : 'Log in';
    modalSubtitle.innerHTML = isSignup
        ? 'Already registered? <button type="button" data-auth-switch="login">Log in</button>'
        : 'New user? <button type="button" data-auth-switch="signup">Register Now</button>';
    modalSubtitle.querySelector('[data-auth-switch]')?.addEventListener('click', () => setAuthMode(isSignup ? 'login' : 'signup'));
    Auth.clearAuthError('authError');
}

function openAuthModal(mode = 'login', trigger = null) {
    if (!authModal) return;
    lastAuthTrigger = trigger;
    setAuthMode(mode);
    authModal.hidden = false;
    document.body.classList.add('auth-modal-open');
    requestAnimationFrame(() => authModal.classList.add('is-open'));
    const focusTarget = mode === 'signup'
        ? document.getElementById('modalSignupName')
        : document.getElementById('modalLoginEmail');
    window.setTimeout(() => focusTarget?.focus(), 180);
}

function closeAuthModal() {
    if (!authModal) return;
    authModal.classList.remove('is-open');
    document.body.classList.remove('auth-modal-open');
    window.setTimeout(() => {
        authModal.hidden = true;
        lastAuthTrigger?.focus();
    }, 220);
}

document.querySelectorAll('[data-auth-mode]').forEach(trigger => {
    trigger.addEventListener('click', event => {
        event.preventDefault();
        openAuthModal(trigger.dataset.authMode, trigger);
    });
});

document.querySelectorAll('[data-auth-switch]').forEach(link => {
    link.addEventListener('click', () => setAuthMode(link.dataset.authSwitch));
});

document.querySelectorAll('[data-auth-close]').forEach(control => {
    control.addEventListener('click', closeAuthModal);
});

document.querySelectorAll('[data-social-provider], #modalGoogleButton').forEach(button => {
    button.addEventListener('click', () => console.log(`${button.dataset.socialProvider || 'Google'} sign-in clicked`));
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && authModal?.classList.contains('is-open')) {
        closeAuthModal();
    }
});

function setButtonLoading(button, loading, text) {
    if (!button) return;
    button.disabled = loading;
    const label = button.querySelector('span');
    if (label) label.textContent = loading ? text : button.dataset.defaultText;
}

document.getElementById('modalLoginForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    Auth.clearAuthError('authError');
    const button = document.getElementById('modalLoginButton');
    button.dataset.defaultText = button.dataset.defaultText || 'Sign in';
    setButtonLoading(button, true, 'Signing in…');
    let result;
    try {
        result = await Auth.loginWithEmail(
            document.getElementById('modalLoginEmail').value,
            document.getElementById('modalLoginPassword').value
        );
    } catch {
        result = { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
    setButtonLoading(button, false);
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    window.location.href = 'html/index.html';
});

document.getElementById('modalSignupForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    Auth.clearAuthError('authError');
    const password = document.getElementById('modalSignupPassword').value;
    const confirm = document.getElementById('modalSignupConfirm').value;
    if (password !== confirm) {
        Auth.showAuthError('authError', 'Passwords do not match.');
        return;
    }
    const button = document.getElementById('modalSignupButton');
    button.dataset.defaultText = button.dataset.defaultText || 'Create account';
    setButtonLoading(button, true, 'Creating account…');
    let result;
    try {
        result = await Auth.register({
            name: document.getElementById('modalSignupName').value,
            email: document.getElementById('modalSignupEmail').value,
            password
        });
    } catch {
        result = { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
    setButtonLoading(button, false);
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    window.location.href = 'html/index.html';
});

const requestedAuth = new URLSearchParams(window.location.search).get('auth');
if (requestedAuth === 'login' || requestedAuth === 'signup') {
    openAuthModal(requestedAuth);
}
