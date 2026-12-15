# Adding a website demo to the WebGork portfolio

The portfolio page is generated from `showcase.json`. Add each demo as a self-contained static website under `public/demos/<slug>/`.

## Folder layout

```text
public/
  demos/
    abc/
      index.html
      style.css
      script.js
      images/
        hero.webp
  showcase-images/
    abc.webp
showcase.json
```

- Use a lowercase, hyphenated slug such as `abc` or `modern-restaurant`.
- Put the demo's entry page at `public/demos/<slug>/index.html`.
- Keep CSS, JavaScript and images inside that demo folder and use relative asset paths (for example `./style.css` and `./images/hero.webp`).
- Upload a clear desktop screenshot/preview to `public/showcase-images/<slug>.webp`. Use WebP or an optimized JPEG/PNG.
- Add one object to the `showcase.json` array:

```json
{
  "slug": "abc",
  "name": "ABC Business Website",
  "title": "Modern Website Concept for ABC",
  "category": "Restaurant",
  "description": "A short, original description of the website concept and the business needs it demonstrates.",
  "screenshot": "/showcase-images/abc.webp",
  "screenshotAlt": "Screenshot preview of the ABC restaurant website concept",
  "demoPath": "/demos/abc/",
  "features": ["Menu", "WhatsApp ordering", "Reservations"],
  "technologies": ["HTML", "CSS", "JavaScript"]
}
```

Only the fields used for the listing need to be present: `slug`, `name`, `category`, `description`, and `screenshot`. `title`, `screenshotAlt`, `demoPath`, `features`, and `technologies` are optional. Add additional projects as more objects in the same JSON array; do not replace the other entries.

## Search and honesty

These are concept demos, not real client case studies. Keep that distinction clear in the page copy. Add this inside each demo's HTML head so search engines do not index standalone demo pages:

```html
<meta name="robots" content="noindex, nofollow">
```

The main `/portfolio` page is indexable and is included in the XML sitemap.
