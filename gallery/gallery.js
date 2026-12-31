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
        // Ignore Web Audio errors
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    playSfx('toggle');
}

function toggleSfx() {
    const next = isSfxEnabled() ? 'off' : 'on';
    document.documentElement.setAttribute('data-sfx', next);
    localStorage.setItem('sfx', next);
    if (next === 'on') playSfx('confirm');
    const btn = document.getElementById('sfx-toggle');
    if (btn) btn.setAttribute('aria-pressed', next === 'on' ? 'true' : 'false');
}

const state = {
    folders: [],
    sort: 'recent', // 'recent' | 'alpha'
    activeLocation: null,
    lightboxIndex: -1,
};

function getSortedFolders() {
    const copy = [...state.folders];
    if (state.sort === 'alpha') {
        copy.sort((a, b) => a.location.localeCompare(b.location));
    } else {
        copy.sort((a, b) => (b.latestDate || '').localeCompare(a.latestDate || '') || a.location.localeCompare(b.location));
    }
    return copy;
}

function getActiveFolder() {
    if (!state.activeLocation) return null;
    return state.folders.find((f) => f.location === state.activeLocation) || null;
}

function renderBreadcrumb() {
    const nav = document.getElementById('gallery-breadcrumb');
    if (!nav) return;
    nav.innerHTML = '';

    const rootBtn = document.createElement('button');
    rootBtn.type = 'button';
    rootBtn.className = 'crumb-btn' + (state.activeLocation ? '' : ' is-current');
    rootBtn.textContent = '~/gallery';
    if (state.activeLocation) {
        rootBtn.addEventListener('click', () => {
            playSfx('click');
            openFolder(null);
        });
    }
    nav.appendChild(rootBtn);

    if (state.activeLocation) {
        const sep = document.createElement('span');
        sep.className = 'crumb-sep';
        sep.textContent = '/';
        nav.appendChild(sep);

        const cur = document.createElement('button');
        cur.type = 'button';
        cur.className = 'crumb-btn is-current';
        cur.textContent = state.activeLocation;
        nav.appendChild(cur);
    }
}

function renderStage() {
    const stage = document.getElementById('gallery-stage');
    const countEl = document.getElementById('gallery-count');
    const sortGroup = document.getElementById('sort-group');
    if (!stage || !countEl) return;

    renderBreadcrumb();

    const activeFolder = getActiveFolder();

    if (sortGroup) {
        sortGroup.style.display = activeFolder ? 'none' : 'inline-flex';
    }

    if (state.folders.length === 0) {
        countEl.textContent = '0 folders';
        stage.innerHTML = `
            <div class="gallery-empty">
                <h2>No photo folders yet</h2>
                <p>Upload photos into a location folder like <code>imgs/gallery/Austin, TX/</code> on GitHub (add a date prefix like <code>2026-12-31_sunset.jpg</code> if you want custom ordering).</p>
                <p>A GitHub Action automatically sorts your folders and photos with the most recent first.</p>
            </div>
        `;
        return;
    }

    if (!activeFolder) {
        const folders = getSortedFolders();
        const totalPhotos = folders.reduce((sum, f) => sum + f.count, 0);
        countEl.textContent = `${folders.length} ${folders.length === 1 ? 'place' : 'places'} · ${totalPhotos} ${totalPhotos === 1 ? 'photo' : 'photos'}`;

        const grid = document.createElement('div');
        grid.className = 'folder-grid';

        folders.forEach((folder) => {
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'folder-card';
            card.addEventListener('click', () => {
                playSfx('click');
                openFolder(folder.location);
            });

            const thumb = document.createElement('div');
            thumb.className = 'folder-thumb';
            const img = document.createElement('img');
            img.src = folder.cover;
            img.alt = folder.location;
            img.loading = 'lazy';
            thumb.appendChild(img);

            const title = document.createElement('div');
            title.className = 'folder-title';
            title.textContent = folder.location;

            const meta = document.createElement('div');
            meta.className = 'folder-meta';
            const countSpan = document.createElement('span');
            countSpan.textContent = `${folder.count} ${folder.count === 1 ? 'photo' : 'photos'}`;
            const dateSpan = document.createElement('span');
            dateSpan.textContent = folder.latestDate || '';
            meta.append(countSpan, dateSpan);

            card.append(thumb, title, meta);
            grid.appendChild(card);
        });

        stage.innerHTML = '';
        stage.appendChild(grid);
        return;
    }

    // Inside a location folder
    countEl.textContent = `${activeFolder.count} ${activeFolder.count === 1 ? 'photo' : 'photos'} · newest first`;

    const bar = document.createElement('div');
    bar.className = 'folder-bar';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'back-folders-btn';
    backBtn.textContent = '← All folders';
    backBtn.addEventListener('click', () => {
        playSfx('click');
        openFolder(null);
    });

    const heading = document.createElement('h2');
    heading.className = 'folder-heading';
    heading.textContent = activeFolder.location;

    bar.append(heading, backBtn);

    const grid = document.createElement('div');
    grid.className = 'photo-grid';

    activeFolder.photos.forEach((photo, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'photo-card';
        card.addEventListener('click', () => {
            playSfx('click');
            openLightbox(idx);
        });

        const frame = document.createElement('div');
        frame.className = 'photo-frame';
        const img = document.createElement('img');
        img.src = photo.src;
        img.alt = photo.caption || activeFolder.location;
        img.loading = 'lazy';
        frame.appendChild(img);

        const info = document.createElement('div');
        info.className = 'photo-info';
        const cap = document.createElement('span');
        cap.className = 'photo-caption';
        cap.textContent = photo.caption || photo.filename;
        const dt = document.createElement('span');
        dt.className = 'photo-date';
        dt.textContent = photo.date || '';
        info.append(cap, dt);

        card.append(frame, info);
        grid.appendChild(card);
    });

    stage.innerHTML = '';
    stage.append(bar, grid);
}

function openFolder(location, updateHash = true) {
    state.activeLocation = location;
    if (updateHash) {
        if (location) {
            history.pushState(null, '', `#${encodeURIComponent(location)}`);
        } else {
            history.pushState(null, '', window.location.pathname);
        }
    }
    renderStage();
}

function openLightbox(index) {
    const folder = getActiveFolder();
    if (!folder || index < 0 || index >= folder.photos.length) return;
    state.lightboxIndex = index;
    const photo = folder.photos[index];

    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const title = document.getElementById('lightbox-title');
    const meta = document.getElementById('lightbox-meta');
    if (!lb || !img || !title || !meta) return;

    img.src = photo.src;
    img.alt = photo.caption || folder.location;
    title.textContent = photo.caption || photo.filename;
    meta.textContent = `${folder.location} · ${photo.date || ''} (${index + 1}/${folder.photos.length})`;
    lb.hidden = false;
}

function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (lb) lb.hidden = true;
    state.lightboxIndex = -1;
}

function stepLightbox(delta) {
    const folder = getActiveFolder();
    if (!folder || state.lightboxIndex < 0) return;
    const next = (state.lightboxIndex + delta + folder.photos.length) % folder.photos.length;
    playSfx('click');
    openLightbox(next);
}

document.addEventListener('DOMContentLoaded', async () => {
    const sfxToggle = document.getElementById('sfx-toggle');
    if (sfxToggle) {
        sfxToggle.setAttribute('aria-pressed', isSfxEnabled() ? 'true' : 'false');
        sfxToggle.addEventListener('click', toggleSfx);
    }

    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    document.querySelectorAll('.sort-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            playSfx('click');
            state.sort = btn.dataset.sort === 'alpha' ? 'alpha' : 'recent';
            document.querySelectorAll('.sort-btn').forEach((b) => {
                b.classList.toggle('is-active', b === btn);
            });
            renderStage();
        });
    });

    document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
    document.getElementById('lightbox-prev')?.addEventListener('click', () => stepLightbox(-1));
    document.getElementById('lightbox-next')?.addEventListener('click', () => stepLightbox(1));
    document.getElementById('lightbox')?.addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (state.lightboxIndex < 0) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
    });

    window.addEventListener('hashchange', () => {
        const hashLoc = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : null;
        openFolder(hashLoc && state.folders.some((f) => f.location === hashLoc) ? hashLoc : null, false);
    });

    try {
        const res = await fetch('../data/gallery.json', { cache: 'no-cache' });
        if (res.ok) {
            const data = await res.json();
            state.folders = Array.isArray(data.folders) ? data.folders : [];
        }
    } catch {
        state.folders = [];
    }

    const initialHash = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : null;
    if (initialHash && state.folders.some((f) => f.location === initialHash)) {
        state.activeLocation = initialHash;
    }

    renderStage();
});
