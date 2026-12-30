# aviAsinga/website

Minimal static personal website and blog for Avi Singa, hosted on GitHub Pages.

## Enabling GitHub Pages
1. Open **Settings → Pages** in this GitHub repository.
2. Under **Build and deployment → Source**, select **Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then click **Save**.
4. Your site will be live at `https://aviasinga.github.io/website/` (or `https://aviasinga.github.io/` if you rename the repo to `aviAsinga.github.io`).

## Customizing Your Site
- **Profile Photo**: Save your photo to `imgs/pfp.jpg` and change the `src` on `<img class="pfp" ...>` in `index.html` to `./imgs/pfp.jpg`.
- **Sections**: Edit `index.html` directly to update your bio, projects, skills, education, and social links.
- **Adding a Blog Post**:
  1. Copy `blog/26-12-30_welcome/` to a new folder like `blog/27-01-15_my-post/`.
  2. Edit the title, date, and content in `blog/27-01-15_my-post/index.html`.
  3. Add a link at the top of `<div class="blog-list">` in `index.html` (add `substantial-blog` class for italicized formalized posts).
