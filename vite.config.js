import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (p) => fileURLToPath(new URL(p, import.meta.url));

// "/create" -> "/create/" in dev and preview, matching what static hosts do.
const pages = ['create', 'inventory', 'privacy', 'terms'];
const cleanUrls = (server) => {
  server.middlewares.use((req, _res, next) => {
    const [path, query] = req.url.split('?');
    if (pages.includes(path.slice(1))) req.url = `${path}/${query ? `?${query}` : ''}`;
    next();
  });
};

export default defineConfig({
  appType: 'mpa',
  plugins: [{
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
