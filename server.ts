import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { initializeDatabase, db } from './server/db.ts';
import { apiRouter } from './server/routes.ts';

async function startServer() {
  initializeDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '4mb' }));

  // Basic security headers without interfering with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api', apiRouter);

  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /dashboard\nDisallow: /investor\nDisallow: /developer\n`);
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const projects = db.prepare('SELECT slug, updated_at FROM projects WHERE is_published = 1').all() as { slug: string; updated_at: string }[];
    const posts = db.prepare("SELECT slug, updated_at FROM blog_posts WHERE status = 'Published'").all() as { slug: string; updated_at: string }[];
    const services = db.prepare('SELECT slug FROM services WHERE is_published = 1').all() as { slug: string }[];
    const devs = db.prepare('SELECT username FROM developer_profiles WHERE public_visible = 1').all() as { username: string }[];

    const urls = [
      '/',
      '/about',
      '/projects',
      '/team',
      '/insights',
      '/contact',
      ...services.map((s) => `/services/${s.slug}`),
      ...projects.map((p) => `/projects/${p.slug}`),
      ...posts.map((b) => `/insights/${b.slug}`),
      ...devs.map((d) => `/developers/${d.username}`),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${baseUrl}${u}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CodaByte Technologies platform listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CodaByte server:', err);
  process.exit(1);
});
