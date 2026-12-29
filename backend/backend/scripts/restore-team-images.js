// Restore missing local uploads from the team's bundled original portraits.
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const portraitNames = { subbiah: 'Subbiah.svg', ram: 'Ram.svg', ramaswamysubbiah: 'Ram.svg', tharini: 'Tharini.svg', balajiv: 'Balaji.svg', balaji: 'Balaji.svg' };

async function restore() {
  let result;
  if (process.argv.includes('--from-stdin')) result = JSON.parse(fs.readFileSync(0, 'utf8').replace(/^\uFEFF/, ''));
  else {
    const response = await fetch('http://127.0.0.1:3000/api/team?all=1');
    if (!response.ok) throw new Error('Local team API is unavailable');
    result = await response.json();
  }
  const uploadRoot = path.resolve(__dirname, '../uploads/team');
  fs.mkdirSync(uploadRoot, { recursive: true });
  for (const member of result.data || []) {
    const portrait = portraitNames[member.name.toLowerCase().replace(/[^a-z0-9]/g, '')];
    if (!portrait || !/^\/uploads\/team\/[^/\\]+\.webp$/.test(member.image || '')) continue;
    const target = path.resolve(uploadRoot, path.basename(member.image));
    if (path.dirname(target) !== uploadRoot || fs.existsSync(target)) continue;
    const original = path.resolve(__dirname, '../../HillMountHollidays-frontend/src/assets/about', portrait);
    if (!fs.existsSync(original)) continue;
    await sharp(original).webp({ quality: 90 }).toFile(target);
    process.stdout.write(`Restored portrait: ${member.name}\n`);
  }
}
restore().catch((err) => { process.stderr.write(`${err.message}\n`); process.exitCode = 1; });
