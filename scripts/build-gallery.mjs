#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const GALLERY_DIR = path.join(ROOT, 'imgs', 'gallery');
const OUTPUT_FILE = path.join(ROOT, 'data', 'gallery.json');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']);

function parseDateFromFilename(filename) {
    // Matches YYYY-MM-DD or YYYYMMDD at start of filename
    const dashed = filename.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dashed) {
        return `${dashed[1]}-${dashed[2]}-${dashed[3]}T12:00:00.000Z`;
    }
    const compact = filename.match(/^(\d{4})(\d{2})(\d{2})/);
    if (compact) {
        return `${compact[1]}-${compact[2]}-${compact[3]}T12:00:00.000Z`;
    }
    return null;
}

function getGitDate(relPath) {
    try {
        const out = execFileSync(
            'git',
            ['log', '-1', '--diff-filter=A', '--format=%cI', '--', relPath],
            { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
        ).trim();
        if (out) return out;
        const latest = execFileSync(
            'git',
            ['log', '-1', '--format=%cI', '--', relPath],
            { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
        ).trim();
        return latest || null;
    } catch {
        return null;
    }
}

function formatCaption(filename) {
    const ext = path.extname(filename);
    let base = filename.slice(0, -ext.length);
    base = base.replace(/^(\d{4}-\d{2}-\d{2}|\d{8})[-_\s]*/, '');
    base = base.replace(/[-_]+/g, ' ').trim();
    if (!base) return filename.slice(0, -ext.length);
    return base.charAt(0).toUpperCase() + base.slice(1);
}

function buildGallery() {
    if (!fs.existsSync(GALLERY_DIR)) {
        fs.mkdirSync(GALLERY_DIR, { recursive: true });
    }

    const entries = fs.readdirSync(GALLERY_DIR, { withFileTypes: true });
    const folders = [];

    for (const entry of entries) {
        if (!entry.isDirectory() || entry.name.startsWith('.')) continue;

        const locationName = entry.name;
        const folderPath = path.join(GALLERY_DIR, locationName);
        const files = fs.readdirSync(folderPath, { withFileTypes: true });
        const photos = [];

        for (const file of files) {
            if (!file.isFile() || file.name.startsWith('.')) continue;
            const ext = path.extname(file.name).toLowerCase();
            if (!IMAGE_EXTS.has(ext)) continue;

            const fullPath = path.join(folderPath, file.name);
            const relPath = path.posix.join('imgs', 'gallery', locationName, file.name);
            const stat = fs.statSync(fullPath);

            const dateIso =
                parseDateFromFilename(file.name) ||
                getGitDate(relPath) ||
                stat.mtime.toISOString();

            photos.push({
                src: `../imgs/gallery/${encodeURIComponent(locationName)}/${encodeURIComponent(file.name)}`,
                filename: file.name,
                caption: formatCaption(file.name),
                date: dateIso.slice(0, 10),
                timestamp: Date.parse(dateIso) || stat.mtimeMs,
            });
        }

        if (photos.length === 0) continue;

        // Most recent photo first inside each location folder
        photos.sort((a, b) => b.timestamp - a.timestamp || a.filename.localeCompare(b.filename));

        folders.push({
            location: locationName,
            latestDate: photos[0].date,
            latestTimestamp: photos[0].timestamp,
            count: photos.length,
            cover: photos[0].src,
            photos: photos.map(({ src, filename, caption, date }) => ({
                src,
                filename,
                caption,
                date,
            })),
        });
    }

    // Most recent location folder first by default
    folders.sort((a, b) => b.latestTimestamp - a.latestTimestamp || a.location.localeCompare(b.location));

    const manifest = {
        generatedAt: new Date().toISOString(),
        folders: folders.map(({ location, latestDate, count, cover, photos }) => ({
            location,
            latestDate,
            count,
            cover,
            photos,
        })),
    };

    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    console.log(`Synced gallery: ${manifest.folders.length} folder(s).`);
}

buildGallery();
