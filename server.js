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


function getBlogSearchText(blog) {
  const file = path.join(BLOGS_DIR, String(blog.slug) + '.html');
  const html = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const plainText = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#39;|&apos;/gi, "'").replace(/&quot;/gi, '"');
  return [blog.title, blog.description, ...(blog.keywords || []), plainText].join(' ').toLowerCase();
}

function getServices() {
  const services = JSON.parse(fs.readFileSync(path.join(ROOT, 'services.json'), 'utf8'));
  if (!Array.isArray(services)) throw new Error('services.json must contain an array');
  return services.filter(service => service && typeof service.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service.slug));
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
    author: { '@type': 'Organization', name: 'WebGork Team' }, publisher: { '@id': `${SITE_URL}/#organization` }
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
          description: 'WebGork provides custom web development, SEO, AI development and automation, website maintenance, speed optimization, hosting and server solutions.',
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

app.get('/reviews', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.status(410).type('text/plain').send('This page has been removed.');
});

app.get('/reviews/:slug', (req, res) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  res.status(410).type('text/plain').send('This page has been removed.');
});


function getShowcase() {
  const projects = JSON.parse(fs.readFileSync(path.join(ROOT, 'showcase.json'), 'utf8'));
  if (!Array.isArray(projects)) throw new Error('showcase.json must contain an array');
  return projects.filter(project => project && typeof project.slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug));
}

app.get('/portfolio', (req, res, next) => {
  try {
    const projects = getShowcase();
    renderPage(res, 'showcase-index', {
      title: 'Website Design Portfolio & Demo Projects | WebGork',
      description: 'Explore website design and development concepts by WebGork for restaurants, clinics, real estate, and other businesses. View live demos and request a similar website.',
      keywords: ['WebGork portfolio', 'website design portfolio', 'website development examples', 'business website demos', 'web design Pakistan'],
      canonical: SITE_URL + '/portfolio',
      projects,
      type: 'website'
    });
  } catch (error) { next(error); }
});

app.get('/blogs', (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim().slice(0, 120);
    let blogs = getBlogs().sort((a, b) => String(b.datePublished || '').localeCompare(String(a.datePublished || '')));
    if (query) {
      const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
      blogs = blogs.filter(blog => terms.every(term => getBlogSearchText(blog).includes(term)));
    }
    renderPage(res, 'blog-index', {
      title: query ? 'Search results for "' + query + '" | WebGork Blog' : 'Blog | WebGork',
      description: query ? 'Blog search results for ' + query + ' on WebGork.' : 'Practical guides and insights from WebGork on custom web development, SEO, AI, website performance and digital growth.',
      keywords: ['WebGork blog', 'web development', 'SEO', 'AI development'],
      canonical: SITE_URL + '/blogs', blogs, query, noindex: Boolean(query), type: 'website'
    });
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
       .filter(blog => fs.existsSync(path.join(BLOGS_DIR, String(blog.slug) + '.html')))
      .map(blog => '<url><loc>' + escapeXml(SITE_URL) + '/blogs/' + encodeURIComponent(blog.slug) + '</loc>' + (blog.dateModified || blog.datePublished ? '<lastmod>' + escapeXml(blog.dateModified || blog.datePublished) + '</lastmod>' : '') + '</url>')
      .join('');
    const portfolioEntry = '<url><loc>' + escapeXml(SITE_URL) + '/portfolio</loc></url>';
    res.type('application/xml').send(manualSitemap.replace('</urlset>', portfolioEntry + blogEntries + '</urlset>'));
  } catch (error) { next(error); }
});

if (require.main === module) {
  app.listen(PORT, () => console.log(`WebGork is running at http://localhost:${PORT}`));
}

module.exports = app;
