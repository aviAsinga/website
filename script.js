function initTheme() {
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (storedTheme === 'dark' || (!storedTheme && systemPrefersDark)) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.setAttribute('data-theme', 'light');
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

initTheme();

document.addEventListener('DOMContentLoaded', () => {
    const pfp = document.querySelector('.pfp');
    if (pfp) {
        pfp.style.opacity = '0';
        setTimeout(() => {
            pfp.style.transition = 'opacity 0.6s ease';
            pfp.style.opacity = '1';
        }, 80);
    }

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) {
                return;
            }
            e.preventDefault();
            const targetSection = document.querySelector(href);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
                history.pushState(null, '', href);
            }
        });
    });

    const navLogo = document.querySelector('.nav-logo');
    if (navLogo && navLogo.getAttribute('href') === '#') {
        navLogo.addEventListener('click', (e) => {
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: 'smooth',
            });
            history.pushState(null, '', '#');
        });
    }

    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach((title) => {
        title.style.cursor = 'pointer';
        title.addEventListener('click', (e) => {
            const section = e.target.closest('.section');
            if (section && section.id) {
                const targetId = `#${section.id}`;
                section.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
                history.pushState(null, '', targetId);
            }
        });
    });

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
});
