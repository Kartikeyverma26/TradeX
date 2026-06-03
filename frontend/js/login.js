function onAuthSuccess() {
    window.location.href = 'index.html';
}

function onAuthError(message) {
    Auth.showAuthError('authError', message);
}

document.getElementById('signInForm')?.addEventListener('submit', e => {
    e.preventDefault();
    Auth.clearAuthError('authError');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const result = Auth.loginWithEmail(email, password);
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    onAuthSuccess();
});

document.addEventListener('DOMContentLoaded', () => {
    Auth.applyAdminBranding();
    Auth.redirectIfAuthenticated();
});
