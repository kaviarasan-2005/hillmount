import fs from 'node:fs/promises';
import path from 'node:path';
import { SOCIAL_PAGES, injectSocialMetadata } from '../seo/socialMetadata.js';

export default function socialPreviewPlugin() {
  let outDir;
  let isBuild;
  return {
    name: 'hillmount-social-previews',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
      isBuild = config.command === 'build';
    },
    transformIndexHtml(html, context) {
      return injectSocialMetadata(html, context.originalUrl || context.path || '/');
    },
    async closeBundle() {
      if (!isBuild) return;
      const indexFile = path.join(outDir, 'index.html');
      const html = await fs.readFile(indexFile, 'utf8');
      for (const route of Object.keys(SOCIAL_PAGES)) {
        if (route === '/') continue;
        const folder = path.join(outDir, route.slice(1));
        await fs.mkdir(folder, { recursive: true });
        await fs.writeFile(path.join(folder, 'index.html'), injectSocialMetadata(html, route));
      }
    },
  };
}
