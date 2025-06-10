function onAuthSuccess() {
    window.location.href = 'index.html';
}

function onAuthError(message) {
    Auth.showAuthError('authError', message);
}

document.getElementById('signUpForm')?.addEventListener('submit', async e => {
    e.preventDefault();
    Auth.clearAuthError('authError');

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;

    if (password !== confirm) {
        Auth.showAuthError('authError', 'Passwords do not match.');
        return;
    }

    const result = await Auth.register({ name, email, password });
    if (!result.ok) {
        Auth.showAuthError('authError', result.error);
        return;
    }
    onAuthSuccess();
});

document.addEventListener('DOMContentLoaded', () => {
    Auth.redirectIfAuthenticated();
});
