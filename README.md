# WebGork website

The homepage and browser assets are in `public/`. The blog is server-rendered with EJS so each article has its own crawlable URL and SEO metadata. Shared EJS partials provide one header and footer for the blog pages.

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000` for the homepage and `http://localhost:3000/blogs` for the blog. Set `SITE_URL` to the public origin when deploying if it differs from `https://webgork.online`.

Service pages are available at `/services/web-development`, `/services/seo`, `/services/speed-optimization`, and `/services/hosting`. Their page copy, SEO fields, feature lists, and image URLs are stored in `services.json` and rendered through the shared EJS layout.

The client review page is `/reviews`. Manage approved client reviews in `reviews.json`; publishing a valid entry adds its detail URL to the page and sitemap. See [REVIEWS.md](REVIEWS.md) for the fields and publishing requirements.

## Sitemap

Edit `data/manual-sitemap.xml` to add or remove the homepage, blog index, and service page URLs. The `/sitemap.xml` endpoint appends blog article URLs automatically from `blogs.json` when the matching `blogs/<slug>.html` file exists. Set `SITE_URL` to your production domain when deploying.

## Publish a blog

Add `blogs/<slug>.html` with only the article body, then add its metadata to `blogs.json`. The EJS templates apply the shared header, footer, and `blog.css`; they also generate page titles/descriptions, canonical and Open Graph tags, BlogPosting structured data, and `/sitemap.xml`. See [blogs/README.md](blogs/README.md) for the metadata format.

This project requires a Node.js host to run Express. It is configured for Vercel: Vercel detects and deploys the exported Express app, serves files from `public/` on its CDN, and `vercel.json` includes the templates, content data, and article HTML in the function bundle. GitHub Pages by itself cannot run the Express server. Service photos currently load from Unsplash image URLs.
