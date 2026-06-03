document.getElementById('adminForm')?.addEventListener('submit', e => {
    e.preventDefault();
    Auth.clearAuthError('authError');
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    const result = Auth.loginAdmin(email, password);
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    window.location.href = 'index.html';
});

document.addEventListener('DOMContentLoaded', () => {
    Auth.applyAdminBranding();
    if (Auth.isLoggedIn() && Auth.isAdmin()) {
        window.location.href = 'index.html';
    }
});
