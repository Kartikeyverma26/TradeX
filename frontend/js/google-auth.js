function showGoogleAuthError(message) {
    Auth.showAuthError('authError', message);
}

async function handleGoogleCredential(response) {
    Auth.clearAuthError('authError');
    if (!response?.credential) {
        showGoogleAuthError('Google did not return a valid credential.');
        return;
    }
    const result = await Auth.loginWithGoogle(response.credential);
    if (!result.ok) {
        showGoogleAuthError(result.error);
        return;
    }
    const successUrl = document.getElementById('googleAuthButton')?.dataset.authSuccess || 'index.html';
    window.location.href = successUrl;
}

let googleAuthAttempts = 0;
let googleAuthInitialized = false;

function initializeGoogleAuth() {
    const container = document.getElementById('googleAuthButton');
    if (!container) return;

    const clientId = TRADEX_CONFIG.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
        const fallbackText = container.dataset.googleText === 'signup_with'
            ? 'Sign Up using Google'
            : 'Sign in using Google';
        container.innerHTML = `
            <button type="button" class="google-auth-fallback">
                <span class="google-auth-fallback__icon" aria-hidden="true">G</span>
                <span>${fallbackText}</span>
            </button>`;
        container.querySelector('button').addEventListener('click', () => {
            showGoogleAuthError(
                'Google sign-in is not configured. Add your Google OAuth client ID.'
            );
        });
        return;
    }

    if (!window.google?.accounts?.id) {
        googleAuthAttempts += 1;
        if (googleAuthAttempts < 12) {
            window.setTimeout(initializeGoogleAuth, 250);
        } else {
            showGoogleAuthError('Google sign-in could not be loaded. Please try again.');
        }
        return;
    }

    if (!googleAuthInitialized) {
        google.accounts.id.initialize({
            client_id: clientId,
            callback: handleGoogleCredential,
            auto_select: false,
            cancel_on_tap_outside: true
        });
        googleAuthInitialized = true;
    }
    container.innerHTML = '';
    google.accounts.id.renderButton(container, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: container.dataset.googleText || 'signin_with',
        shape: 'pill',
        width: 380,
        logo_alignment: 'left'
    });
}

document.addEventListener('DOMContentLoaded', initializeGoogleAuth);

window.setGoogleAuthMode = mode => {
    const container = document.getElementById('googleAuthButton');
    if (!container) return;
    container.dataset.googleText = mode === 'signup' ? 'signup_with' : 'signin_with';
    container.innerHTML = '';
    initializeGoogleAuth();
};
