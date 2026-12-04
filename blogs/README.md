# Add a blog post

Create one HTML fragment at `blogs/<slug>.html`. It should contain article body markup only: headings, paragraphs, lists, links, images, and other content. Do not add a document shell, header, footer, or stylesheet link. Express renders it through the shared EJS layout, which includes the site header, footer, SEO metadata and `blog.css`.

Then add one object to the array in `blogs.json`:

```json
{
  "slug": "technical-seo-basics",
  "title": "Technical SEO Basics for a Faster Website",
  "metaTitle": "Technical SEO Basics | WebGork",
  "description": "A practical guide to technical SEO, crawlability, and website performance.",
  "keywords": ["technical SEO", "website performance", "SEO guide"],
  "datePublished": "2026-12-05",
  "dateModified": "2026-12-05",
  "image": "/images/technical-seo.jpg",
  "imageAlt": "Website performance report"
}
```

`slug` must match the HTML filename and use lowercase letters, numbers, and hyphens. `title`, `description`, and `keywords` feed search and social metadata; dates, image, and image alt text are optional. Restart the server after changing metadata. Blog detail URLs are `/blogs/<slug>` and the index is `/blogs`.
