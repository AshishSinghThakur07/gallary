import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { pageMetadata, pagePaths } from './src/config/pageMetadata.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Emit route-specific HTML for link crawlers that do not execute the SPA.
function cataloguePreviews(): Plugin {
  return {
    name: 'catalogue-previews',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const home = bundle['index.html'];
        if (home?.type !== 'asset') return;
        const template = home.source.toString();
        for (const route of pagePaths) {
          const fields = pageMetadata(route);
          const escaped = (key: keyof typeof fields) => fields[key]
            .replaceAll('&', '&amp;').replaceAll('"', '&quot;')
            .replaceAll('<', '&lt;').replaceAll('>', '&gt;');
          const source = template
            .replace('</head>', route === '/style-guide' ? '<meta name="robots" content="noindex, nofollow" /></head>' : '</head>')
            .replace(/<title>.*?<\/title>/, () => '<title>' + escaped('title') + '</title>')
            .replace(/(data-share="(title|description|image)" content=")[^"]*"/g,
              (_, prefix, key: keyof typeof fields) => prefix + escaped(key) + '"');
          if (route === '/') home.source = source;
          else this.emitFile({ type: 'asset', fileName: route.slice(1) + '/index.html', source });
        }
        // Emit sitemap.xml only when a real production origin is supplied via VITE_SITE_URL.
        const siteUrl = process.env.VITE_SITE_URL?.replace(/\/+$/, '');
        if (siteUrl) {
          const urls = pagePaths
            .filter((route) => route !== '/style-guide')
            .map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`)
            .join('\n');
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
          });
        }
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cataloguePreviews()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
