document.getElementById('adminForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    Auth.clearAuthError('authError');
    const button = document.getElementById('adminSignInButton');
    const label = button?.querySelector('span');
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    button.disabled = true;
    if (label) label.textContent = 'Verifying access…';
    let result;
    try {
        result = await Auth.loginAdmin(email, password);
    } catch {
        result = { ok: false, error: 'Unable to reach the server. Please try again.' };
    }
    button.disabled = false;
    if (label) label.textContent = 'Enter admin dashboard';
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    window.location.href = 'index.html';
});

document.addEventListener('DOMContentLoaded', () => {
    Auth.redirectIfAuthenticated();
});
