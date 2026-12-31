# aviAsinga/website

Personal website, blog, and photo gallery for Avi Singa — hosted on GitHub Pages.

## 1. Easy Editing (No HTML Needed)
Edit **[`data/site.json`](./data/site.json)** right on GitHub (click the pencil icon) to update:
- Your greeting, bio, `"currently..."` pill, and profile picture URL
- Projects, Skills, Education, and Connect links (`icon`: `github`, `email`, `linkedin`, `twitter`, `instagram`, `youtube`, `globe`)
- Your Blog post list

## 2. Uploading Gallery Photos (Auto-Sorted by Location & Date)
1. On GitHub, open **`imgs/gallery/`**, click **Add file → Upload files**, and create a folder named after the place (for example, `imgs/gallery/Austin, TX/` or `imgs/gallery/Tokyo/`).
   - *Tip*: Name photos with a date prefix like `2026-12-31_skyline.jpg` for exact date sorting; otherwise the GitHub upload date is used automatically.
2. Commit to `main` — the **`Sync Gallery Manifest`** GitHub Action automatically rebuilds `data/gallery.json` with the **most recent folders and photos first**, and GitHub Pages redeploys.

## 3. Adding a Blog Post
1. Copy `blog/26-12-30_welcome/` to a new folder like `blog/27-01-15_my-post/`.
2. Edit the title, date, and paragraphs in `blog/27-01-15_my-post/index.html`.
3. Add an entry at the top of `"blog"` in `data/site.json` (`"substantial": true` for italicized formalized posts).
