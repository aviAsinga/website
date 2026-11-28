# aviAsinga/website

Personal Indie Live-Hub for Avi Singa — built with Next.js (App Router, TypeScript, Tailwind CSS) and ready for Vercel.

## Features
- **Running GitHub Projects**: Syncs public repositories from `github.com/aviAsinga` with category filtering, inline inspection drawer, and copyable clone command.
- **Live Status**: Reads from a GitHub Gist (`STATUS_GIST_ID`) for zero-redeploy status updates, falling back to `content/status.json`. Includes an interactive refresh endpoint at `/api/status`.
- **Git-Native Portfolio Updates**: Write Markdown/MDX files in `content/updates/*.mdx` with `title`, `date`, `summary`, and optional `project` frontmatter.
- **Warm-Paper Light & Ink-Dark Themes**: Light-first palette with a persistent dark-mode toggle.

## Local Development
```bash
npm install
npm run dev
```

## Optional Environment Variables
Copy `.env.example` to `.env.local` (or set in Vercel Project Settings):
- `STATUS_GIST_ID`: Public GitHub Gist ID containing a `status.json` file with `{ state, activity, focus, location, updatedAt }`.
- `GITHUB_TOKEN`: Optional personal access token to increase GitHub REST API rate limits.
- `GITHUB_USERNAME`: Defaults to `aviAsinga`.

## Adding a Portfolio Update
Create a new `.mdx` file in `content/updates/`:
```mdx
---
title: "Update title"
date: "2026-12-01"
summary: "One-line summary."
project: "repo-name"
---

Write your update here.
```
