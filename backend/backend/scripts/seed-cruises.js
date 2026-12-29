const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
const mongoose = require('mongoose');
const Holiday = require('../src/models/CustomizedHoliday');

const packages = [
  { title: 'Mediterranean Discovery', destination: 'Mediterranean', nights: 7,
    cruise: { company: 'Royal Caribbean', departureMonth: '2027-05', embarkation: 'Barcelona, Spain', route: ['Barcelona', 'Marseille', 'Rome', 'Naples', 'Barcelona'] } },
  { title: 'Singapore Sea Escape', destination: 'Asia', nights: 4,
    cruise: { company: 'Royal Caribbean', departureMonth: '2027-03', embarkation: 'Singapore', route: ['Singapore', 'Penang', 'Singapore'] } },
  { title: 'Alaska Glacier Explorer', destination: 'Alaska', nights: 7,
    cruise: { company: 'Norwegian Cruise Line', departureMonth: '2027-06', embarkation: 'Seattle, USA', route: ['Seattle', 'Alaska ports', 'Seattle'] } },
  { title: 'Caribbean Island Escape', destination: 'Caribbean', nights: 7,
    cruise: { company: 'Royal Caribbean', departureMonth: '2027-04', embarkation: 'Miami, USA', route: ['Miami', 'Nassau', 'CocoCay', 'Miami'] } },
  { title: 'Mediterranean Coastal Gems', destination: 'Mediterranean', nights: 7,
    cruise: { company: 'MSC Cruises', departureMonth: '2027-07', embarkation: 'Genoa, Italy', route: ['Genoa', 'Marseille', 'Barcelona', 'Genoa'] } },
  { title: 'Dubai and Arabian Gulf', destination: 'Middle East', nights: 7,
    cruise: { company: 'MSC Cruises', departureMonth: '2027-02', embarkation: 'Dubai, UAE', route: ['Dubai', 'Abu Dhabi', 'Doha', 'Dubai'] } },
  { title: 'Norwegian Fjords Discovery', destination: 'Northern Europe', nights: 10,
    cruise: { company: 'Norwegian Cruise Line', departureMonth: '2027-08', embarkation: 'Southampton, UK', route: ['Southampton', 'Bergen', 'Geiranger', 'Stavanger', 'Southampton'] } },
  { title: 'Mumbai Coastal Getaway', destination: 'India', nights: 2,
    cruise: { company: 'Cordelia Cruises', departureMonth: '2027-01', embarkation: 'Mumbai, India', route: ['Mumbai', 'At sea', 'Mumbai'] } },
  { title: 'Lakshadweep Island Journey', destination: 'India', nights: 5,
    cruise: { company: 'Cordelia Cruises', departureMonth: '2027-03', embarkation: 'Mumbai, India', route: ['Mumbai', 'At sea', 'Lakshadweep', 'At sea', 'Mumbai'] } },
];

async function seed() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('Database is not configured');
  const folder = path.join(__dirname, '../uploads/custom-holidays');
  fs.mkdirSync(folder, { recursive: true });
  const image = path.join(folder, 'cruise-holidays.webp');
  if (!fs.existsSync(image)) fs.copyFileSync(path.join(__dirname, '../../HillMountHollidays-frontend/src/assets/cruise-hero.webp'), image);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  let added = 0;
  for (const item of packages) {
    const slug = item.title.toLowerCase().replaceAll(' ', '-');
    const heroImage = `/uploads/custom-holidays/${item.destination === 'Asia' ? 'singapore-cruise' : ['Alaska', 'Northern Europe'].includes(item.destination) ? 'alaska-cruise' : 'cruise-holidays'}.webp`;
    const result = await Holiday.updateOne({ slug }, { $setOnInsert: {
      ...item, slug, packageType: 'cruise', published: true, sample: true,
      days: item.nights + 1, price: 0, heroImage,
      tourInfo: 'Sample cruise holiday. Contact HillMount Holidays for current availability and a personalised quotation.',
      needToKnow: 'Sample route and departure month are illustrative and subject to confirmation. Fare on request.',
    } }, { upsert: true, runValidators: true });
    added += result.upsertedCount;
    if (heroImage !== '/uploads/custom-holidays/cruise-holidays.webp') await Holiday.updateOne({ slug, packageType: 'cruise', sample: true, heroImage: '/uploads/custom-holidays/cruise-holidays.webp' }, { $set: { heroImage } });
  }
  console.log(`Cruise seed complete: ${added} added; existing packages preserved.`);
  const saved = await Holiday.find({ packageType: 'cruise', published: true, slug: { $in: packages.map((item) => item.title.toLowerCase().replaceAll(' ', '-')) } }).select('cruise.company').lean();
  console.log(`Verified ${saved.length} published sample cruises across ${new Set(saved.map((item) => item.cruise.company)).size} cruise companies.`);
}
if (require.main === module) {
  const deadline = setTimeout(() => { console.error('Cruise seed timed out: database could not be reached.'); process.exit(1); }, 25000);
  seed().catch(() => { console.error('Cruise seed failed: check database configuration and connectivity.'); process.exitCode = 1; })
    .finally(async () => { clearTimeout(deadline); await mongoose.disconnect(); });
}
module.exports = { packages, seed };
