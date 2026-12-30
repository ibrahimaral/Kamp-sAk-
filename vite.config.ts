import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MEDIA_SRC_DIR = path.resolve(__dirname, '360 ve kroki');
const MEDIA_URL_PREFIX = '/media-360/';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * Serves real 360° panoramas & official BŞEÜ floor plans directly from `360 ve kroki/`
 * during dev/preview and copies them into `dist/media-360/` on production build.
 */
function bseuMediaPlugin(): Plugin {
  const createMiddleware = () => {
    return (
      req: { url?: string },
      res: {
        statusCode: number;
        setHeader: (name: string, value: string) => void;
        end: () => void;
      },
      next: () => void
    ) => {
      if (!req.url || !req.url.startsWith(MEDIA_URL_PREFIX)) {
        next();
        return;
      }

      const rawPath = req.url.split('?')[0].slice(MEDIA_URL_PREFIX.length);
      let fileName: string;
      try {
        fileName = decodeURIComponent(rawPath);
      } catch {
        res.statusCode = 400;
        res.end();
        return;
      }

      const resolved = path.resolve(MEDIA_SRC_DIR, fileName);
      if (!resolved.startsWith(MEDIA_SRC_DIR + path.sep)) {
        res.statusCode = 403;
        res.end();
        return;
      }

      if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
        next();
        return;
      }

      const ext = path.extname(resolved).toLowerCase();
      res.setHeader('Content-Type', MIME_BY_EXT[ext] ?? 'application/octet-stream');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      fs.createReadStream(resolved).pipe(res as unknown as NodeJS.WritableStream);
    };
  };

  return {
    name: 'bseu-media-360',
    configureServer(server) {
      server.middlewares.use(createMiddleware());
    },
    configurePreviewServer(server) {
      server.middlewares.use(createMiddleware());
    },
    closeBundle() {
      if (!fs.existsSync(MEDIA_SRC_DIR)) return;
      const outDir = path.resolve(__dirname, 'dist', 'media-360');
      fs.mkdirSync(outDir, { recursive: true });
      for (const entry of fs.readdirSync(MEDIA_SRC_DIR)) {
        const srcPath = path.join(MEDIA_SRC_DIR, entry);
        if (fs.statSync(srcPath).isFile()) {
          fs.copyFileSync(srcPath, path.join(outDir, entry));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), bseuMediaPlugin()],
  server: {
    port: 5173,
    host: true,
  },
  build: {
    target: 'esnext',
  },
});
