const menuButton = document.getElementById('landingMenuButton');
const navigation = document.getElementById('landingNav');
const header = document.getElementById('landingHeader');

function setMenuOpen(open) {
    if (!navigation || !menuButton) return;
    navigation.classList.toggle('is-open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.innerHTML = open
        ? '<i class="fas fa-xmark" aria-hidden="true"></i>'
        : '<i class="fas fa-bars" aria-hidden="true"></i>';
}

window.addEventListener('scroll', () => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
}, { passive: true });

menuButton?.addEventListener('click', () => {
    const open = !navigation?.classList.contains('is-open');
    setMenuOpen(Boolean(open));
});

document.querySelectorAll('.landing-nav a').forEach(link => {
    link.addEventListener('click', () => {
        setMenuOpen(false);
    });
});

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
}
