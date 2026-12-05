import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (p) => fileURLToPath(new URL(p, import.meta.url));

// "/create" -> "/create/" in dev and preview, matching what static hosts do.
const pages = ['create', 'inventory', 'privacy', 'terms'];
const cleanUrls = (server) => {
  server.middlewares.use((req, _res, next) => {
    const [path, query] = req.url.split('?');
    if (path.startsWith(base) && pages.includes(path.slice(base.length))) req.url = `${path}/${query ? `?${query}` : ''}`;
    next();
  });
};

// GitHub Pages serves a project site from a folder; the deploy workflow passes it in.
const base = `${process.env.BASE_PATH ?? ''}/`.replace(/\/+/g, '/');
const siteUrl = process.env.SITE_URL?.replace(/\/$/, '');

// Vite adds the folder to scripts and files, but not to page links.
const hostPaths = {
  name: 'host-paths',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => {
      const linked = html.replace(/(<a\s[^>]*?href=")\/(?!\/)/g, `$1${base}`);
      return siteUrl ? linked.replace(/(property="og:image" content=")[^"]*"/, `$1${siteUrl}/og-image.jpg"`) : linked;
    },
  },
};

export default defineConfig({
  base,
  appType: 'mpa',
  plugins: [hostPaths, {
    name: 'clean-urls',
    configureServer: (server) => cleanUrls(server),
    configurePreviewServer: (server) => cleanUrls(server),
  }],
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      input: {
        home: page('index.html'),
        create: page('create/index.html'),
        inventory: page('inventory/index.html'),
        privacy: page('privacy/index.html'),
        terms: page('terms/index.html'),
      },
    },
  },
});
