/**
 * Show/hide password — bind all [data-toggle-password] buttons to input ids.
 */
(function () {
    function bindToggle(btn) {
        const targetId = btn.getAttribute('data-toggle-password');
        if (!targetId || btn.dataset.toggleBound) return;

        const input = document.getElementById(targetId);
        if (!input) return;

        btn.dataset.toggleBound = '1';
        btn.addEventListener('click', () => {
            const show = input.type === 'password';
            input.type = show ? 'text' : 'password';

            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye', !show);
                icon.classList.toggle('fa-eye-slash', show);
            }

            const label = show ? 'Hide password' : 'Show password';
            btn.setAttribute('aria-label', label);
            btn.title = label;
        });
    }

    function initPasswordToggles() {
        document.querySelectorAll('[data-toggle-password]').forEach(bindToggle);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPasswordToggles);
    } else {
        initPasswordToggles();
    }
})();
