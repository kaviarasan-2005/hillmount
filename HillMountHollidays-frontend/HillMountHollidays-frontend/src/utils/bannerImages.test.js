import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveBannerImages } from './bannerImages.js';

const banner = { _id: 'europe', title: 'Europe', mobileImage: '/uploads/mobile/europe.webp', desktopImage: '/uploads/desktop/europe.webp' };

test('a banner with missing original files is excluded instead of rendering a blank carousel slide', async () => {
  assert.equal(await resolveBannerImages(banner, async () => false, 'https://backend.example'), null);
});

test('a surviving banner image can serve both screen sizes without substituting another photo', async () => {
  const resolved = await resolveBannerImages(banner, async (url) => url.includes('/mobile/'), 'https://backend.example');
  assert.equal(resolved.mobile, 'https://backend.example/uploads/mobile/europe.webp');
  assert.equal(resolved.desktop, resolved.mobile);
  assert.equal(resolved.id, 'europe');
});

test('valid mobile and desktop originals retain their individual images and destination link', async () => {
  const resolved = await resolveBannerImages({ ...banner, linkUrl: '/world-tours' }, async () => true, 'https://backend.example');
  assert.notEqual(resolved.mobile, resolved.desktop);
  assert.equal(resolved.linkUrl, '/world-tours');
});
