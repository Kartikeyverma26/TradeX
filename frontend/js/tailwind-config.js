/** Shared Tailwind CDN config — load after https://cdn.tailwindcss.com */
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['DM Sans', 'system-ui', 'sans-serif'],
            },
            colors: {
                brand: {
                    50: '#eef2ff',
                    100: '#e0e7ff',
                    400: '#818cf8',
                    500: '#6366f1',
                    600: '#4f46e5',
                    700: '#4338ca',
                },
                admin: {
                    500: '#f59e0b',
                    600: '#d97706',
                    900: '#451a03',
                },
            },
            boxShadow: {
                glow: '0 0 40px -10px rgba(99, 102, 241, 0.45)',
                'glow-lg': '0 25px 50px -12px rgba(99, 102, 241, 0.35)',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-out forwards',
                'slide-up': 'slideUp 0.5s ease-out forwards',
                float: 'float 6s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
                slideUp: { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
                float: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
            },
        },
    },
};
