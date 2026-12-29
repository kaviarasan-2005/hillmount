const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env'), quiet: true });
const mongoose = require('mongoose');
const Holiday = require('../src/models/CustomizedHoliday');
const Banner = require('../src/models/AdBanner');
const { packages } = require('./seed-cruises');

function sampleCosts(item) {
  const standard = Math.round((15000 + item.nights * 8500) / 500) * 500;
  return [
    { category: 'Standard 3 Star', starRating: 3, pricePerAdult: standard, occupancy: 'double', minimumGuests: 2, notes: 'Illustrative cruise and hotel package cost only. Confirm cabin, hotel stays, taxes and availability with HillMount Holidays before booking.', rows: [{ stay: item.cruise.embarkation, hotel: '3-star hotel to be confirmed', alternativeHotel: 'or Similar', rooms: 'Standard double room', meals: 'As confirmed in your quotation' }] },
    { category: 'Premium 4 Star', starRating: 4, pricePerAdult: standard + 12000, occupancy: 'double', minimumGuests: 2, notes: 'Illustrative cruise and hotel package cost only. Confirm cabin, hotel stays, taxes and availability with HillMount Holidays before booking.', rows: [{ stay: item.cruise.embarkation, hotel: '4-star hotel to be confirmed', alternativeHotel: 'or Similar', rooms: 'Premium double room', meals: 'As confirmed in your quotation' }] },
  ];
}

async function sync() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error('Database is not configured');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  let updated = 0;
  for (const item of packages) {
    const doc = await Holiday.findOne({ slug: item.title.toLowerCase().replaceAll(' ', '-'), packageType: 'cruise', sample: true });
    if (!doc) continue;
    let changed = false;
    if (!doc.hotelOptions?.length) { doc.hotelOptions = sampleCosts(item); changed = true; }
    const knownPrices = doc.hotelOptions.map((group) => group.pricePerAdult).filter((value) => value > 0);
    if (!(doc.price > 0) && knownPrices.length) { doc.price = Math.min(...knownPrices); changed = true; }
    if (!doc.itinerary?.length) {
      doc.itinerary = Array.from({ length: item.nights + 1 }, (_, index) => ({ dayLabel: `Day ${index + 1}`, title: item.cruise.route[Math.round(index * (item.cruise.route.length - 1) / item.nights)], summary: 'Illustrative itinerary. The cruise line will confirm the final ports, sailing schedule and shore excursions.' }));
      changed = true;
    }
    if (changed) {
      doc.needToKnow = 'Sample cruise and hotel package. All displayed prices are illustrative amounts per adult on double occupancy, not confirmed quotations. Final itinerary, cabin, hotel category, taxes and availability must be confirmed before booking.';
      await doc.save(); updated++;
    }
  }
  const defaults = [
    { placement: 'home-hero', source: '../../HillMountHollidays-frontend/src/assets/home/banner.webp', file: 'main-hero-default.webp', title: 'More Than a Journey - Welcome Home.', tagline: 'Where Travel Feels Like Home.', description: "We don't just plan trips. We craft moments that stay with you forever.", linkUrl: '/explore-destinations' },
    { placement: 'cruise-hero', source: '../../HillMountHollidays-frontend/src/assets/Curisebg.png', file: 'cruise-hero-default.png', title: 'Explore More. Sail Beyond Ordinary.', tagline: 'Discover the world by sea', description: 'From tropical islands to glacier-filled fjords, find the perfect cruise holiday with personalised guidance from HillMount Holidays.', linkUrl: '/cruise' },
  ];
  for (const item of defaults) {
    if (await Banner.exists({ placement: item.placement })) continue;
    for (const device of ['mobile', 'desktop']) {
      const folder = path.join(__dirname, `../uploads/${device}`);
      fs.mkdirSync(folder, { recursive: true });
      fs.copyFileSync(path.resolve(__dirname, item.source), path.join(folder, item.file));
    }
    await Banner.create({ placement: item.placement, title: item.title, tagline: item.tagline, description: item.description, linkUrl: item.linkUrl, mobileImage: `/uploads/mobile/${item.file}`, desktopImage: `/uploads/desktop/${item.file}`, active: true, order: 0 });
  }
  console.log(`Updated ${updated} sample cruise packages with prices, 3-star/4-star cost options and itineraries.`);
  console.log('Main and cruise banner records are ready in admin. Packages content is managed in Services. Existing edits are preserved.');
}
if (require.main === module) {
  const deadline = setTimeout(() => { console.error('Content sync timed out. Check database connectivity.'); process.exit(1); }, 30000);
  sync().catch(() => { console.error('Content sync failed. Check database configuration and data validation.'); process.exitCode = 1; }).finally(async () => { clearTimeout(deadline); await mongoose.disconnect(); });
}
module.exports = { sampleCosts, sync };
