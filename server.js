const path = require('path');
const express = require('express');
const compression = require('compression');

const site = require('./data/site');
const { materials, products } = require('./data/products');
const articles = require('./data/articles');

const app = express();
const PORT = process.env.PORT || 3000;
// Cache-busting: berubah setiap kali server di-restart (deploy), aman dengan static maxAge 7 hari
const ASSET_VERSION = Date.now().toString(36);

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.use(compression());
// Header keamanan. Sumber luar yang diizinkan:
//  - Google Fonts (fonts.googleapis.com / fonts.gstatic.com)
//  - Google Maps embed di halaman Kontak (www.google.com / maps.google.com)
//  - Cloudflare: email-decode (/cdn-cgi, domain sendiri) + Web Analytics beacon (static.cloudflareinsights.com)
// style 'unsafe-inline' dibutuhkan karena template & SVG memakai atribut style="...".
// HSTS sengaja diatur di Cloudflare (SSL/TLS → Edge Certificates), bukan di sini.
const CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-src https://www.google.com https://maps.google.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  'upgrade-insecure-requests',
].join('; ');

app.use((req, res, next) => {
  res.set({
    'Content-Security-Policy': CSP,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  });
  next();
});

// Hanya domain utama (site.url) yang boleh diindeks mesin pencari.
// Host lain (domain lama sonindografika.com, domain sementara Hostinger, akses langsung ke IP/origin)
// mendapat X-Robots-Tag: noindex. localhost dikecualikan untuk pengembangan.
const PRIMARY_HOST = new URL(site.url).hostname.toLowerCase();
app.use((req, res, next) => {
  const host = String(req.hostname || '').toLowerCase();
  if (!process.env.STATIC_BUILD && host && host !== PRIMARY_HOST && !['localhost', '127.0.0.1', '::1'].includes(host)) {
    res.set('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));

const nav = [
  { href: '/', label: 'Home' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/produk', label: 'Produk' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/kontak', label: 'Kontak' },
];

const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

app.use((req, res, next) => {
  res.locals.site = site;
  res.locals.nav = nav;
  res.locals.currentPath = req.path;
  res.locals.formatDate = formatDate;
  res.locals.canonical = site.url + (req.path === '/' ? '' : req.path);
  res.locals.year = new Date().getFullYear();
  res.locals.assetVersion = ASSET_VERSION;
  res.locals.ogImage = site.url + '/img/og-image.jpg';
  // Mirror GitHub Pages (NOINDEX=1 di workflow) tidak boleh diindeks: hanya limaplastik.com.
  if (process.env.NOINDEX === '1') res.locals.noindex = true;

  // Cache-busting gambar: tambahkan ?v=<versi> ke setiap src/href="/img/..." di HTML yang dirender,
  // supaya gambar yang diganti langsung tampil (tidak tertahan cache Cloudflare / browser).
  const render = res.render.bind(res);
  res.render = (view, options, callback) => {
    if (typeof options === 'function') { callback = options; options = {}; }
    render(view, options, (err, html) => {
      if (err) return callback ? callback(err) : next(err);
      html = html.replace(/((?:src|href)="\/img\/[^"?#]+)"/g, `$1?v=${ASSET_VERSION}"`);
      html = html.replace(/srcset="[^"]*"/g, (attr) => attr.replace(/(\/img\/[^\s,?"]+)/g, `$1?v=${ASSET_VERSION}`));
      return callback ? callback(null, html) : res.send(html);
    });
  };
  next();
});

// ---------------- Mode maintenance (lihat data/maintenance.js) ----------------
const crypto = require('crypto');
const maintenance = require('./data/maintenance');
const PREVIEW_COOKIE = 'lp_preview';

const maintenanceOn = () => {
  const env = String(process.env.MAINTENANCE || '').toLowerCase();
  if (['on', '1', 'true', 'yes'].includes(env)) return true;
  if (['off', '0', 'false', 'no'].includes(env)) return false;
  return Boolean(maintenance.enabled);
};
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
const validPreviewKey = (key) => {
  if (!key || !maintenance.previewKeySha256) return false;
  const a = Buffer.from(sha256(key), 'hex');
  const b = Buffer.from(maintenance.previewKeySha256, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};
const readCookie = (req, name) => {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
};

app.use((req, res, next) => {
  if (process.env.STATIC_BUILD) return next(); // build GitHub Pages tidak terpengaruh

  // Aktif/nonaktifkan pratinjau pemilik lewat ?preview=<kunci> atau ?preview=off
  if (typeof req.query.preview === 'string') {
    const back = req.path; // buang query dari URL setelah set cookie
    if (req.query.preview === 'off') {
      res.set('Set-Cookie', `${PREVIEW_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
      return res.redirect(302, back);
    }
    if (validPreviewKey(req.query.preview)) {
      res.set('Set-Cookie', `${PREVIEW_COOKIE}=${encodeURIComponent(req.query.preview)}; Path=/; Max-Age=${7 * 24 * 3600}; HttpOnly; Secure; SameSite=Lax`);
      return res.redirect(302, back);
    }
  }

  if (!maintenanceOn()) return next();
  if (['/robots.txt', '/sitemap.xml'].includes(req.path)) return next();

  if (validPreviewKey(readCookie(req, PREVIEW_COOKIE))) {
    res.locals.maintenancePreview = true; // tampilkan label kecil "Mode pratinjau"
    res.set('Cache-Control', 'no-store');
    return next();
  }

  res.status(503).set({
    'Retry-After': String(maintenance.retryAfterSeconds || 3600),
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  });
  return res.render('maintenance', { m: maintenance, title: `${maintenance.title} – ${site.name}` });
});

// Schema.org Organization / LocalBusiness (dipakai di semua halaman)
const orgSchema = {
  '@context': 'https://schema.org',
  '@type': ['Organization', 'LocalBusiness'],
  name: site.name,
  description: 'Penyedia plastik laundry PP Kantong dan HD Jinjing 3 Jari, polos maupun sablon motif laundry, untuk usaha laundry di Jabodetabek.',
  slogan: site.tagline,
  url: site.url,
  logo: site.url + '/img/logo-icon.png',
  telephone: site.phone,
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.mapsUrl,
  // Sesuai data/site.js → hours (Senin–Jumat 09.00–17.00, Sabtu 09.00–14.00, Minggu & tanggal merah tutup)
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '14:00' },
  ],
  areaServed: site.areas.map((a) => ({ '@type': 'City', name: a })),
  sameAs: site.socials.map((s) => s.url),
  makesOffer: Object.values(materials).map((m) => ({
    '@type': 'Offer',
    itemOffered: { '@type': 'Product', name: m.name + ' – ' + m.fullName },
  })),
};

app.get('/', (req, res) => {
  res.render('home', {
    title: 'LIMA PLASTIK – Plastik Laundry PP Kantong & HD Jinjing Jabodetabek',
    description:
      'Plastik laundry murah: PP Kantong untuk membungkus cucian dan HD Jinjing 3 Jari untuk dibawa pulang. Polos & sablon, dijual per kg. Melayani Jabodetabek.',
    products,
    materials,
    articles: articles.slice(0, 3),
    schemas: [orgSchema, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }],
  });
});

app.get('/tentang', (req, res) => {
  res.render('tentang', {
    title: 'Tentang Kami – LIMA PLASTIK',
    description:
      'Kenali LIMA PLASTIK, penyedia plastik laundry PP Kantong dan HD Jinjing 3 Jari untuk usaha laundry di Jabodetabek. Kualitas terjaga, harga ramah, pengiriman cepat.',
    schemas: [orgSchema],
  });
});

app.get('/produk', (req, res) => {
  res.render('produk', {
    title: 'Plastik Laundry PP Kantong & HD Jinjing 3 Jari – LIMA PLASTIK',
    description:
      'Ukuran dan isi per kg Plastik PP Kantong (30x50 s/d 60x100) dan Plastik HD Jinjing 3 Jari (laundry 1–8 kg & bed cover). Polos & sablon motif laundry.',
    products,
    materials,
    schemas: [
      orgSchema,
      {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: products.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Product',
            name: p.name,
            description: p.desc,
            image: site.url + p.image,
            material: materials[p.material].fullName,
            brand: { '@type': 'Brand', name: site.name },
          },
        })),
      },
    ],
  });
});

app.get('/artikel', (req, res) => {
  res.render('artikel', {
    title: 'Artikel & Panduan Plastik Laundry – LIMA PLASTIK',
    description:
      'Panduan plastik laundry: perbedaan PP dan HD, memilih ukuran sesuai berat cucian, tips packing rapi, pesan plastik sablon, dan tips hemat biaya.',
    articles,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Artikel LIMA PLASTIK',
        url: site.url + '/artikel',
        blogPost: articles.map((a) => ({
          '@type': 'BlogPosting',
          headline: a.title,
          url: site.url + '/artikel/' + a.slug,
          datePublished: a.date,
        })),
      },
    ],
  });
});

app.get('/artikel/:slug', (req, res, next) => {
  const moved = articles.redirects && articles.redirects[req.params.slug];
  if (moved) return res.redirect(301, '/artikel/' + moved); // artikel lama yang diganti topiknya
  const article = articles.find((a) => a.slug === req.params.slug);
  if (!article) return next();
  const related = articles.filter((a) => a.slug !== article.slug).slice(0, 3);
  const url = site.url + '/artikel/' + article.slug;
  res.render('artikel-detail', {
    title: article.title + ' – LIMA PLASTIK',
    description: article.description,
    ogType: 'article',
    article,
    related,
    schemas: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        abstract: article.summary,
        keywords: article.keywords.join(', '),
        datePublished: article.date,
        dateModified: article.updated || article.date,
        inLanguage: 'id-ID',
        mainEntityOfPage: url,
        author: { '@type': 'Organization', name: site.name, url: site.url },
        publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: site.url + '/img/logo-icon.png' } },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
          { '@type': 'ListItem', position: 2, name: 'Artikel', item: site.url + '/artikel' },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  });
});

app.get('/kontak', (req, res) => {
  res.render('kontak', {
    title: 'Kontak – LIMA PLASTIK',
    description:
      'Hubungi LIMA PLASTIK via WhatsApp, telepon, atau email untuk pesan plastik laundry PP Kantong dan HD Jinjing 3 Jari. Melayani Jabodetabek.',
    schemas: [orgSchema],
  });
});

// ---------- SEO / AIO helpers ----------
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...nav.map((n) => ({ loc: site.url + (n.href === '/' ? '' : n.href), lastmod: today })),
    ...articles.map((a) => ({ loc: `${site.url}/artikel/${a.slug}`, lastmod: a.updated || a.date })),
  ];
  res.type('application/xml').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n') +
      `\n</urlset>\n`
  );
});

// llms.txt – ringkasan situs untuk mesin AI (AIO)
app.get('/llms.txt', (req, res) => {
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.name} adalah penyedia plastik laundry: Plastik PP Kantong (membungkus cucian terlipat) dan Plastik HD Jinjing 3 Jari (kantong jinjing), polos maupun sablon motif laundry, dijual per kg, dengan fokus area layanan Jabodetabek (${site.areas.join(', ')}).`,
    '',
    `- Alamat: ${site.fullAddress}`,
    `- WhatsApp: ${site.whatsappDisplay}`,
    `- Email: ${site.email}`,
    '',
    '## Halaman',
    ...nav.map((n) => `- [${n.label}](${site.url}${n.href === '/' ? '' : n.href})`),
    '',
    '## Produk',
    ...products.map((p) => `- ${p.name} (${materials[p.material].name}): ${p.desc}`),
    '',
    '## Artikel',
    ...articles.map((a) => `- [${a.title}](${site.url}/artikel/${a.slug}): ${a.summary}`),
  ];
  res.type('text/plain').send(lines.join('\n') + '\n');
});

// 404
app.use((req, res) => {
  res.status(404).render('404', { title: 'Halaman tidak ditemukan – LIMA PLASTIK', description: '', schemas: [], noindex: true });
});

module.exports = { app, nav, articles };

// Selalu listen, KECUALI saat dipakai build.js (STATIC_BUILD=1).
// Jangan pakai `require.main === module`: Hostinger (LiteSpeed lsnode/Passenger) memuat file ini
// lewat pembungkus, sehingga kondisi itu false dan server tidak pernah menyala (503).
if (!process.env.STATIC_BUILD) {
  app.listen(PORT, () => {
    console.log(`LIMA PLASTIK berjalan di http://localhost:${PORT}`);
  });
}
