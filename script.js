let audioCtx = null;

function isSfxEnabled() {
    return document.documentElement.getAttribute('data-sfx') === 'on';
}

function playSfx(kind) {
    if (!isSfxEnabled() && kind !== 'confirm') return;
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!audioCtx) audioCtx = new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        if (kind === 'toggle') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, now);
            osc.frequency.exponentialRampToValueAtTime(740, now + 0.045);
            gain.gain.setValueAtTime(0.055, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
            osc.start(now);
            osc.stop(now + 0.06);
        } else if (kind === 'confirm') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.exponentialRampToValueAtTime(660, now + 0.06);
            gain.gain.setValueAtTime(0.055, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
            osc.start(now);
            osc.stop(now + 0.08);
        } else {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(640, now);
            osc.frequency.exponentialRampToValueAtTime(480, now + 0.035);
            gain.gain.setValueAtTime(0.045, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
            osc.start(now);
            osc.stop(now + 0.045);
        }
    } catch {
        // Ignore Web Audio errors when blocked by browser autoplay policy
    }
}

function initTheme() {
    const storedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.setAttribute(
        'data-theme',
        storedTheme === 'dark' || (!storedTheme && systemPrefersDark) ? 'dark' : 'light'
    );
}

function initSfx() {
    const storedSfx = localStorage.getItem('sfx');
    document.documentElement.setAttribute('data-sfx', storedSfx === 'on' ? 'on' : 'off');
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    playSfx('toggle');
}

function toggleSfx() {
    const next = isSfxEnabled() ? 'off' : 'on';
    document.documentElement.setAttribute('data-sfx', next);
    localStorage.setItem('sfx', next);
    if (next === 'on') {
        playSfx('confirm');
    }
    const btn = document.getElementById('sfx-toggle');
    if (btn) {
        btn.setAttribute('aria-pressed', next === 'on' ? 'true' : 'false');
    }
}

initTheme();
initSfx();

document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const pfp = document.querySelector('.pfp');
    if (pfp && !reducedMotion) {
        pfp.style.opacity = '0';
        setTimeout(() => {
            pfp.style.opacity = '1';
        }, 60);
    }

    const sfxToggle = document.getElementById('sfx-toggle');
    if (sfxToggle) {
        sfxToggle.setAttribute('aria-pressed', isSfxEnabled() ? 'true' : 'false');
        sfxToggle.addEventListener('click', toggleSfx);
    }

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            playSfx('click');
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) {
                return;
            }
            e.preventDefault();
            const targetSection = document.querySelector(href);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                });
                history.pushState(null, '', href);
            }
        });
    });

    const navLogo = document.querySelector('.nav-logo');
    if (navLogo && navLogo.getAttribute('href') === '#') {
        navLogo.addEventListener('click', (e) => {
            playSfx('click');
            e.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth',
            });
            history.pushState(null, '', '#');
        });
    }

    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach((title) => {
        title.style.cursor = 'pointer';
        title.addEventListener('click', (e) => {
            playSfx('click');
            const section = e.target.closest('.section');
            if (section && section.id) {
                section.scrollIntoView({
                    behavior: reducedMotion ? 'auto' : 'smooth',
                    block: 'start',
                });
                history.pushState(null, '', `#${section.id}`);
            }
        });
    });

    document.querySelectorAll('.blog-item').forEach((item) => {
        item.addEventListener('click', () => playSfx('click'));
    });

    // Subtle scroll-in reveal for sections (only when motion is allowed)
    if (!reducedMotion && 'IntersectionObserver' in window) {
        document.documentElement.classList.add('js-reveal');
        const sections = document.querySelectorAll('.section');
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );
        sections.forEach((section) => observer.observe(section));
    }
});
