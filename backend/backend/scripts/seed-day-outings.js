const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
const mongoose = require('mongoose');
const sharp = require('sharp');
const CustomizedHoliday = require('../src/models/CustomizedHoliday');

const packages = [
  ['Palm Grove Retreat', 'Coimbatore', 'Family', 1499, 899, true, ['Swimming', 'Indoor games', 'Lawn games', 'Nature walk']],
  ['Green Valley Escape', 'Pollachi', 'Corporate', 1899, 999, true, ['Team games', 'Swimming', 'Cricket', 'Volleyball', 'Indoor games', 'Nature walk', 'Team challenges']],
  ['Nature Trails Resort', 'Anaikatti', 'Adventure', 1199, 699, false, ['Nature walk', 'Trail exploration', 'Birdwatching', 'Outdoor games', 'Team games', 'Photography']],
];

async function seed() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('Database is not configured');
  const folder = path.resolve(__dirname, '../uploads/custom-holidays');
  fs.mkdirSync(folder, { recursive: true });
  const target = path.join(folder, 'day-outing-example.webp');
  if (!fs.existsSync(target)) await sharp(path.resolve(__dirname, '../../HillMountHollidays-frontend/src/assets/dayOuting.png')).webp().toFile(target);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  let added = 0;
  for (const [title, destination, experience, price, childPrice, pool, activities] of packages) {
    const slug = title.toLowerCase().replaceAll(' ', '-');
    const result = await CustomizedHoliday.updateOne({ slug }, { $setOnInsert: {
      title, slug, destination, price, sample: true, published: true, packageType: 'day-outing', days: 1, nights: 0,
      heroImage: '/uploads/custom-holidays/day-outing-example.webp',
      tourInfo: 'Illustrative day outing package. The resort name, location, rates and facilities are examples; our team will confirm available options before booking.',
      highlights: activities,
      inclusions: ['Day-use access during the stated hours', 'Welcome refreshment', 'Lunch', 'Evening tea and light snacks', 'Listed common facilities and selected activities'],
      needToKnow: 'Example package only. Confirm the actual resort, rates, age bands, timings and final inclusions with our team.',
      dayOuting: { experience, pool, meals: true, childPrice, infantPrice: 0, checkIn: '09:00 AM', checkOut: '05:00 PM', lunch: '01:00 PM - 02:00 PM', hiTea: '04:00 PM - 04:30 PM', pricingNote: 'Illustrative amount only - not a quotation' },
    } }, { upsert: true, runValidators: true });
    added += result.upsertedCount || 0;
  }
  process.stdout.write(`Added ${added} example Day Outing cards; existing records were preserved.\n`);
}
seed().catch(() => { process.stderr.write('Could not seed Day Outings. Check database connectivity.\n'); process.exitCode = 1; }).finally(() => mongoose.disconnect());
