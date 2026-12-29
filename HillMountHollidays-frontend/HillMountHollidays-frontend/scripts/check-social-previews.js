import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SOCIAL_PAGES, getSocialMetadata } from '../seo/socialMetadata.js';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
for (const route of Object.keys(SOCIAL_PAGES)) {
  const html = await fs.readFile(path.join(root, route.slice(1), 'index.html'), 'utf8');
  const metadata = getSocialMetadata(route);
  assert.equal((html.match(/property="og:title"/g) || []).length, 1, `${route}: one preview title`);
  assert.ok(html.includes(`content="${metadata.image}"`), `${route}: absolute image URL`);
  assert.ok(html.includes(`property="og:url" content="${metadata.url}"`), `${route}: correct URL`);
  assert.ok(html.includes('name="description"'), `${route}: description`);
  assert.ok(html.includes('<div id="root"></div>'), `${route}: React application preserved`);
  assert.ok(/src="\/assets\/index-[^\"]+\.js"/.test(html), `${route}: application entry preserved`);
  assert.ok(html.includes(metadata.title.replaceAll('&', '&amp;')), `${route}: page title`);
  const imageFile = path.join(root, new URL(metadata.image).pathname.slice(1));
  const image = await sharp(imageFile).metadata();
  assert.equal(image.format, 'jpeg');
  assert.equal(image.width, 1200);
  assert.equal(image.height, 630);
  assert.ok((await fs.stat(imageFile)).size < 300000, `${route}: small preview image`);
}
console.log(`Verified initial HTML, React entry and JPEG previews for ${Object.keys(SOCIAL_PAGES).length} pages.`);
