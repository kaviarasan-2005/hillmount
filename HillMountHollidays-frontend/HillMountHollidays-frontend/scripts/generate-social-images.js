import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'public/social');
await fs.mkdir(output, { recursive: true });
await sharp(path.join(root, 'src/assets/home/banner.webp'))
  .resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 88, mozjpeg: true })
  .toFile(path.join(output, 'holidays.jpg'));

const overlay = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#edf6ff"/>
  <rect x="0" y="0" width="24" height="630" fill="#1e88e5"/>
  <text x="65" y="95" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#1e88e5">HillMount Holidays</text>
  <text x="65" y="245" font-family="Arial,sans-serif" font-size="62" font-weight="700" fill="#143454">Special moments.</text>
  <text x="65" y="320" font-family="Arial,sans-serif" font-size="62" font-weight="700" fill="#143454">Memorable journeys.</text>
  <text x="65" y="435" font-family="Arial,sans-serif" font-size="28" fill="#345774">Honeymoon · Senior · Women's Special</text>
  <text x="65" y="480" font-family="Arial,sans-serif" font-size="28" fill="#345774">Family Tours</text>
  <text x="65" y="575" font-family="Arial,sans-serif" font-size="23" fill="#345774">www.hillmountholidays.com</text>
</svg>`);
const people = await sharp(path.join(root, 'src/assets/special/honeymoon.svg'))
  .resize(440, 565, { fit: 'contain', background: '#00000000' }).png().toBuffer();
await sharp(overlay).composite([{ input: people, left: 745, top: 65 }])
  .jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(output, 'speciality.jpg'));
console.log('Created two 1200 × 630 JPEG sharing images.');
