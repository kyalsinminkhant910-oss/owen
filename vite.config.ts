import { defineConfig, type Plugin } from 'vite';
import { existsSync, readdirSync } from 'node:fs';

/**
 * Lists which sample files really exist in /public, so the site can hide
 * anything that is missing (for example the video, until it is ready).
 */
function availableFiles(): string[] {
  const out: string[] = [];
  const walk = (dir: string, web: string) => {
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir, { withFileTypes: true })) {
      if (f.isDirectory()) walk(`${dir}/${f.name}`, `${web}${f.name}/`);
      else out.push(web + f.name);
    }
  };
  walk('public', '');
  return out;
}

// Puts the full site address into the sharing tags (og:image needs one).
const shareTags = (url: string): Plugin => ({
  name: 'share-tags',
  transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', url),
});

export default defineConfig(() => {
  const site = (process.env.SITE_URL ?? '').replace(/\/?$/, '/').replace(/^\/$/, '');
  return {
    base: './', // works on Vercel and in a GitHub Pages sub-folder
    define: { __FILES__: JSON.stringify(availableFiles()) },
    plugins: [shareTags(site)],
    build: { target: 'es2022', assetsInlineLimit: 0 },
  };
});
