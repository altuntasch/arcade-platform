import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Televole Wars is a prebuilt static export in public/. Vite does not resolve
// its folder or extensionless routes on its own, so map them to the HTML files.
const televoleRoutes = (server) => {
  server.middlewares.use((req, _res, next) => {
    const [path, query] = req.url.split("?");
    const match = path.match(/^\/games\/televole-wars(?:\/(draft|result)?)?\/?$/);
    if (match) req.url = `/games/televole-wars/${match[1] || "index"}.html${query ? `?${query}` : ""}`;
    next();
  });
};

// The Arcade portal and Canvas games are separate HTML entry points.
// Keeping them in one build lets Render publish the complete arcade from dist/.
export default defineConfig({
  plugins: [
    { name: "televole-routes", configureServer: televoleRoutes, configurePreviewServer: televoleRoutes },
  ],
  build: {
    rollupOptions: {
      input: {
        arcade: resolve(import.meta.dirname, 'index.html'),
        'kurye-rush': resolve(import.meta.dirname, 'games/kurye-rush/index.html'),
        'depo-blok': resolve(import.meta.dirname, 'games/depo-blok/index.html'),
        'neon-slots': resolve(import.meta.dirname, 'games/neon-slots/index.html'),
        'nebula-escape': resolve(import.meta.dirname, 'games/nebula-escape/index.html'),
      },
    },
  },
});
