const express = require('express');
const fs = require('node:fs');
const path = require('node:path');

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const BLOGS_DIR = path.join(ROOT, 'blogs');
const PUBLIC_DIR = path.join(ROOT, 'public');
const SITE_URL = (process.env.SITE_URL || 'https://webgork.online').replace(/\/$/, '');

app.disable('x-powered-by');
app.set('view engine', 'ejs');
app.set('views', path.join(ROOT, 'views'));
// Keep deploy-only files (source, data, templates) out of the public web root.
app.use(express.static(PUBLIC_DIR, { index: 'index.html', dotfiles: 'ignore' }));

function getBlogs() {
  const blogs = JSON.parse(fs.readFileSync(path.join(ROOT, 'blogs.json'), 'utf8'));
  if (!Array.isArray(blogs)) throw new Error('blogs.json must contain an array');
  return blogs.filter(blog => blog && typeof blog.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blog.slug));
}

function getServices() {
  const services = JSON.parse(fs.readFileSync(path.join(ROOT, 'services.json'), 'utf8'));
  if (!Array.isArray(services)) throw new Error('services.json must contain an array');
  return services.filter(service => service && typeof service.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service.slug));
}

function getReviews() {
  const reviews = JSON.parse(fs.readFileSync(path.join(ROOT, 'reviews.json'), 'utf8'));
  if (!Array.isArray(reviews)) throw new Error('reviews.json must contain an array');
  return reviews.filter(review => review && typeof review.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(review.slug));
}

function isPublishableReview(review) {
  return review.status === 'published' && review.consent === true &&
    typeof review.name === 'string' && review.name.trim() &&
    typeof review.content === 'string' && review.content.trim() &&
    typeof review.service === 'string' && review.service.trim() &&
    Number.isInteger(review.stars) && review.stars >= 1 && review.stars <= 5;
}

function escapeXml(value = '') {
  return String(value).replace(/[<>&"']/g, char => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[char]));
}

function renderPage(res, page, data, status = 200) {
  res.status(status).render('layout', {
    page,
    ...data,
    siteUrl: SITE_URL,
    articleSchema: data.type === 'article' ? JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: data.blog.title, description: data.description,
    datePublished: data.published, dateModified: data.updated || data.published, url: data.canonical,
    mainEntityOfPage: data.canonical, image: data.image ? new URL(data.image, SITE_URL).href : undefined,
    author: { '@id': `${SITE_URL}/#organization` }, publisher: { '@id': `${SITE_URL}/#organization` }
  }) : '',
    serviceSchema: data.type === 'service' ? JSON.stringify({
      '@context': 'https://schema.org', '@type': 'Service', name: data.service.title,
      description: data.description, url: data.canonical, image: data.image,
      provider: { '@id': `${SITE_URL}/#organization` }
    }) : '',
    websiteSchema: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'WebGork',
          url: `${SITE_URL}/`,
          logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
          email: 'info@webgork.online',
          telephone: '+923107454676',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Allama Shabbir Ahmed Usmani Rd, Block 2, Gulshan-e-Iqbal',
            addressLocality: 'Karachi',
            postalCode: '75300',
            addressRegion: 'Sindh',
            addressCountry: 'PK'
          },
          description: 'WebGork provides web development, SEO, website speed optimization, hosting, server management and digital solutions.',
          contactPoint: {
            '@type': 'ContactPoint',
            telephone: '+923107454676',
            contactType: 'customer support',
            availableLanguage: ['English', 'Urdu']
          },
          sameAs: ['https://wa.me/923107454676']
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: 'WebGork',
          publisher: { '@id': `${SITE_URL}/#organization` },
          inLanguage: 'en'
        },
        {
          '@type': 'WebPage',
          '@id': `${data.canonical}#webpage`,
          url: data.canonical,
          name: data.title,
          description: data.description,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@id': `${SITE_URL}/#organization` },
          inLanguage: 'en'
        },
        ...(new URL(data.canonical).pathname.split('/').filter(Boolean).length > 1 ? [{
          '@type': 'BreadcrumbList',
          itemListElement: (() => {
            const parts = new URL(data.canonical).pathname.split('/').filter(Boolean);
            const section = parts[0];
            const sectionLabel = section === 'blogs' ? 'Blog' : section === 'reviews' ? 'Reviews' : section === 'services' ? 'Services' : section;
            const sectionUrl = section === 'services' ? `${SITE_URL}/#services` : `${SITE_URL}/${section}`;
            return [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: sectionLabel, item: sectionUrl },
              { '@type': 'ListItem', position: 3, name: data.title, item: data.canonical }
            ];
          })()
        }] : [])
      ]
    })
  });
}

app.get('/services/:slug', (req, res, next) => {
  try {
    const service = getServices().find(item => item.slug === req.params.slug);
    if (!service) return renderPage(res, 'not-found', { title: 'Service not found | WebGork', description: 'The requested service page could not be found.', canonical: `${SITE_URL}/services/${encodeURIComponent(req.params.slug)}`, type: 'website' }, 404);
    renderPage(res, 'service-page', {
      title: service.metaTitle,
      description: service.description,
      keywords: service.keywords,
      canonical: `${SITE_URL}/services/${service.slug}`,
      image: service.image,
      service,
      type: 'service'
    });
  } catch (error) { next(error); }
});

app.get('/reviews', (req, res, next) => {
  try {
    const reviews = getReviews().filter(isPublishableReview)
      .sort((a, b) => String(b.datePublished || '').localeCompare(String(a.datePublished || '')));
    renderPage(res, 'review-list', {
      title: 'Client Reviews | WebGork',
      description: 'Read client feedback about WebGork web development, SEO, performance, and hosting services.',
      keywords: ['WebGork reviews', 'client reviews', 'web development reviews', 'SEO services reviews'],
      canonical: `${SITE_URL}/reviews`, reviews, type: 'website', fontAwesome: true
    });
  } catch (error) { next(error); }
});

app.get('/reviews/:slug', (req, res, next) => {
  try {
    const review = getReviews().find(item => item.slug === req.params.slug && isPublishableReview(item));
    if (!review) return renderPage(res, 'not-found', {
      title: 'Review not found | WebGork', description: 'The requested client review could not be found.',
      canonical: `${SITE_URL}/reviews/${encodeURIComponent(req.params.slug)}`, type: 'website'
    }, 404);
    const description = review.description || `${review.stars}-star client review of WebGork ${review.service} services.`;
    renderPage(res, 'review-detail', {
      title: review.metaTitle || `${review.name} on ${review.service} | WebGork Reviews`,
      description, keywords: review.keywords || ['WebGork client review', review.service],
      canonical: `${SITE_URL}/reviews/${encodeURIComponent(review.slug)}`,
      review, type: 'website', fontAwesome: true
    });
  } catch (error) { next(error); }
});

app.get('/blogs', (req, res, next) => {
  try {
    const blogs = getBlogs().sort((a, b) => String(b.datePublished || '').localeCompare(String(a.datePublished || '')));
    renderPage(res, 'blog-index', { title: 'Blog | WebGork', description: 'Guides and practical advice from WebGork on web development, SEO, performance and digital growth.', keywords: ['WebGork blog', 'web development', 'SEO'], canonical: `${SITE_URL}/blogs`, blogs, type: 'website' });
  } catch (error) { next(error); }
});

app.get('/blogs/:slug', (req, res, next) => {
  try {
    const blog = getBlogs().find(item => item.slug === req.params.slug);
    if (!blog) return renderPage(res, 'not-found', { title: 'Article not found | WebGork', description: 'The requested article could not be found.', canonical: `${SITE_URL}/blogs/${encodeURIComponent(req.params.slug)}`, type: 'website' }, 404);
    const file = path.join(BLOGS_DIR, `${blog.slug}.html`);
    if (!fs.existsSync(file)) return res.status(404).send('Article content file not found');
    const html = fs.readFileSync(file, 'utf8');
    renderPage(res, 'blog-article', { title: blog.metaTitle || `${blog.title} | WebGork`, description: blog.description, keywords: blog.keywords || [], canonical: `${SITE_URL}/blogs/${encodeURIComponent(blog.slug)}`, blog, bodyHtml: html, type: 'article', published: blog.datePublished, updated: blog.dateModified, image: blog.image });
  } catch (error) { next(error); }
});

app.get('/sitemap.xml', (req, res, next) => {
  try {
    const manualSitemap = fs.readFileSync(path.join(ROOT, 'data', 'manual-sitemap.xml'), 'utf8')
      .replaceAll('{{SITE_URL}}', escapeXml(SITE_URL));
    const blogEntries = getBlogs()
      .filter(blog => fs.existsSync(path.join(BLOGS_DIR, `${blog.slug}.html`)))
      .map(blog => `<url><loc>${escapeXml(SITE_URL)}/blogs/${encodeURIComponent(blog.slug)}</loc>${blog.dateModified || blog.datePublished ? `<lastmod>${escapeXml(blog.dateModified || blog.datePublished)}</lastmod>` : ''}</url>`)
      .join('');
    const reviewEntries = getReviews().filter(isPublishableReview)
      .map(review => `<url><loc>${escapeXml(SITE_URL)}/reviews/${encodeURIComponent(review.slug)}</loc>${review.datePublished ? `<lastmod>${escapeXml(review.datePublished)}</lastmod>` : ''}</url>`)
      .join('');
    res.type('application/xml').send(manualSitemap.replace('</urlset>', `${blogEntries}${reviewEntries}</urlset>`));
  } catch (error) { next(error); }
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`WebGork is running at http://localhost:${PORT}`));
}

module.exports = app;
