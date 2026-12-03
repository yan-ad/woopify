import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve, relative, extname, sep } from 'node:path';
import type { Plugin } from 'vite';

/** Publish only the trusted, locally built standalone map app, never the rest of dist. */
export function mapPickerIframeDocsPlugin(): Plugin {
  let directory: string;
  let base = '/';
  const mime: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
  };
  function contained(path: string) {
    const local = relative(realpathSync(directory), realpathSync(path));
    return local !== '..' && !local.startsWith(`..${sep}`) && !local.startsWith(sep);
  }
  return {
    name: 'map-picker-iframe-docs',
    configResolved(config) {
      directory = resolve(config.root, 'dist/map-picker-iframe');
      base = config.base;
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        let pathname: string;
        try {
          pathname = decodeURIComponent((request.url ?? '').split('?')[0]);
        } catch {
          next();
          return;
        }
        const prefixes = [`${base}map-picker-iframe/`, '/map-picker-iframe/'];
        const prefix = prefixes.find((candidate) => pathname.startsWith(candidate));
        if (!prefix) return next();
        const path = resolve(directory, pathname.slice(prefix.length) || 'index.html');
        const local = relative(directory, path);
        if (local.startsWith('..') || local.startsWith(sep)) {
          response.statusCode = 403;
          response.end('Forbidden');
          return;
        }
        try {
          if (!contained(path) || !statSync(path).isFile()) throw new Error('Missing asset');
          response.setHeader('Content-Type', mime[extname(path)] ?? 'application/octet-stream');
          response.setHeader('X-Content-Type-Options', 'nosniff');
          response.setHeader('Cache-Control', 'no-cache');
          response.end(request.method === 'HEAD' ? undefined : readFileSync(path));
        } catch {
          response.statusCode = 404;
          response.setHeader('Content-Type', 'text/plain; charset=utf-8');
          response.end('Map Picker Iframe assets are missing. Run npm run build first.');
        }
      });
    },
    generateBundle() {
      if (!existsSync(resolve(directory, 'index.html'))) {
        this.warn('Map Picker Iframe preview unavailable: run npm run build before build:docs.');
        return;
      }
      const emit = (folder: string) => {
        for (const entry of readdirSync(folder, { withFileTypes: true })) {
          const path = resolve(folder, entry.name);
          // Do not follow links out of the build tree (or recurse through linked directories).
          if (entry.isSymbolicLink()) continue;
          if (entry.isDirectory()) emit(path);
          else if (entry.isFile() && contained(path))
            this.emitFile({
              type: 'asset',
              fileName: `map-picker-iframe/${relative(directory, path).split(sep).join('/')}`,
              source: readFileSync(path),
            });
        }
      };
      emit(directory);
    },
  };
}
