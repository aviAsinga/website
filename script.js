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

function safeHref(url) {
    if (typeof url !== 'string') return '';
    const trimmed = url.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('./') || trimmed.startsWith('../') || trimmed.startsWith('/')) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
            return parsed.toString();
        }
    } catch {
        return '';
    }
    return '';
}

const ICON_SVG = {
    github: '<svg class="contact-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>',
    email: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    linkedin: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
    twitter: '<svg class="contact-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
    instagram: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    youtube: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>',
    globe: '<svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
};

async function hydrateFromSiteJson() {
    try {
        const res = await fetch('./data/site.json', { cache: 'no-cache' });
        if (!res.ok) return;
        const data = await res.json();

        const greetingEl = document.getElementById('hero-greeting');
        if (greetingEl && data.greeting) greetingEl.textContent = data.greeting;

        const subtitleEl = document.getElementById('hero-subtitle');
        if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;

        const bioEl = document.getElementById('hero-bio');
        if (bioEl && Array.isArray(data.bio)) {
            bioEl.innerHTML = '';
            data.bio.forEach((line) => {
                const p = document.createElement('p');
                p.className = 'hero-description';
                p.textContent = line;
                bioEl.appendChild(p);
            });
        }

        const currentlyEl = document.getElementById('hero-currently');
        if (currentlyEl && data.currently) currentlyEl.textContent = data.currently;

        const pfpEl = document.getElementById('hero-pfp');
        if (pfpEl && data.pfp) {
            const safePfp = safeHref(data.pfp);
            if (safePfp) pfpEl.src = safePfp;
        }

        // Projects
        const projectsEl = document.getElementById('projects-list');
        if (projectsEl && Array.isArray(data.projects)) {
            projectsEl.innerHTML = '';
            data.projects.forEach((group) => {
                const sub = document.createElement('h4');
                sub.className = 'timeline-subsection';
                sub.textContent = group.group || '';
                projectsEl.appendChild(sub);

                const items = Array.isArray(group.items) ? group.items : [];
                items.forEach((item, idx) => {
                    const div = document.createElement('div');
                    let cls = 'timeline-item';
                    if (idx === 0) cls += ' first-in-group';
                    if (idx === items.length - 1) cls += ' last-in-group';
                    div.className = cls;

                    const header = document.createElement('div');
                    header.className = 'timeline-header';

                    const h3 = document.createElement('h3');
                    const href = safeHref(item.url);
                    if (href) {
                        const a = document.createElement('a');
                        a.href = href;
                        a.target = '_blank';
                        a.rel = 'noreferrer';
                        a.textContent = item.title || '';
                        h3.appendChild(a);
                    } else {
                        h3.textContent = item.title || '';
                    }
                    header.appendChild(h3);

                    if (item.company) {
                        const comp = document.createElement('span');
                        comp.className = 'timeline-company';
                        comp.textContent = item.company;
                        header.appendChild(comp);
                    }
                    div.appendChild(header);

                    if (item.date) {
                        const dt = document.createElement('span');
                        dt.className = 'timeline-date';
                        dt.textContent = item.date;
                        div.appendChild(dt);
                    }

                    if (item.description) {
                        const p = document.createElement('p');
                        p.textContent = item.description;
                        div.appendChild(p);
                    }

                    if (Array.isArray(item.bullets) && item.bullets.length > 0) {
                        const ul = document.createElement('ul');
                        ul.className = 'experience-list';
                        item.bullets.forEach((b) => {
                            const li = document.createElement('li');
                            li.textContent = b;
                            ul.appendChild(li);
                        });
                        div.appendChild(ul);
                    }

                    projectsEl.appendChild(div);
                });
            });
        }

        // Skills
        const skillsEl = document.getElementById('skills-list');
        if (skillsEl && Array.isArray(data.skills)) {
            skillsEl.innerHTML = '';
            data.skills.forEach((cat) => {
                const wrap = document.createElement('div');
                wrap.className = 'skill-category';
                const h3 = document.createElement('h3');
                h3.textContent = cat.category || '';
                const ul = document.createElement('ul');
                ul.className = 'skill-list';
                (cat.items || []).forEach((s) => {
                    const li = document.createElement('li');
                    li.textContent = s;
                    ul.appendChild(li);
                });
                wrap.append(h3, ul);
                skillsEl.appendChild(wrap);
            });
        }

        // Education
        const eduEl = document.getElementById('education-list');
        if (eduEl && Array.isArray(data.education)) {
            eduEl.innerHTML = '';
            data.education.forEach((ed) => {
                const item = document.createElement('div');
                item.className = 'education-item';
                const h3 = document.createElement('h3');
                h3.textContent = ed.school || '';
                const detail = document.createElement('p');
                detail.className = 'education-detail';
                detail.textContent = ed.detail || '';
                const desc = document.createElement('p');
                desc.className = 'education-description';
                desc.textContent = ed.description || '';
                item.append(h3, detail, desc);
                eduEl.appendChild(item);
            });
        }

        // Connect
        const connectEl = document.getElementById('connect-list');
        if (connectEl && Array.isArray(data.connect)) {
            connectEl.innerHTML = '';
            data.connect.forEach((c) => {
                const li = document.createElement('li');
                li.innerHTML = ICON_SVG[c.icon] || ICON_SVG.globe;
                const href = safeHref(c.url);
                if (href) {
                    const a = document.createElement('a');
                    a.href = href;
                    if (!href.startsWith('mailto:')) {
                        a.target = '_blank';
                        a.rel = 'noreferrer';
                    }
                    a.textContent = c.label || href;
                    li.appendChild(a);
                } else {
                    const span = document.createElement('span');
                    span.textContent = c.label || '';
                    li.appendChild(span);
                }
                connectEl.appendChild(li);
            });
        }

        // Blog list
        const blogEl = document.getElementById('blog-list');
        if (blogEl && Array.isArray(data.blog)) {
            blogEl.innerHTML = '';
            data.blog.forEach((post) => {
                const href = safeHref(post.href);
                if (!href) return;
                const a = document.createElement('a');
                a.className = 'blog-item' + (post.substantial ? ' substantial-blog' : '');
                a.href = href;
                a.addEventListener('click', () => playSfx('click'));

                const dt = document.createElement('span');
                dt.className = 'blog-date';
                dt.textContent = post.date || '';
                const title = document.createElement('span');
                title.className = 'blog-title';
                title.textContent = post.title || '';

                a.append(dt, title);
                blogEl.appendChild(a);
            });
        }
    } catch {
        // Keep static HTML fallback silently
    }
}

initTheme();
initSfx();

document.addEventListener('DOMContentLoaded', () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    hydrateFromSiteJson();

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
