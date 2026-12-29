import test from 'node:test';
import assert from 'node:assert/strict';
import { indiaZoneOptions, matchesIndiaZone } from './indiaZones.js';
import { miceDetailPath } from './miceNavigation.js';
import { normalizeCatalog } from './tourCatalog.js';

const packages = [
  { title: 'Kerala Escape', image: 'kerala.webp', visits: [{ city: 'Munnar', state: 'Kerala' }], departureDates: ['2030-05-20'] },
  { title: 'Himachal Holiday', visits: [{ city: 'Manali', state: 'Himachal Pradesh' }], departureDate: '2030-12-10' },
];

test('Region, City and State selections filter the actual tour destinations', () => {
  assert.equal(matchesIndiaZone(packages[0], { region: 'south' }), true);
  assert.equal(matchesIndiaZone(packages[1], { region: 'south' }), false);
  assert.equal(matchesIndiaZone(packages[0], { city: 'Munnar', state: 'Kerala' }), true);
  assert.equal(matchesIndiaZone(packages[0], { city: 'Manali' }), false);
  assert.deepEqual(indiaZoneOptions(packages, 'City').map((item) => item.label), ['Manali', 'Munnar']);
  assert.equal(indiaZoneOptions(packages, 'States').find((item) => item.label === 'Kerala').count, 1);
  assert.equal(indiaZoneOptions(packages, 'Region').find((item) => item.value === 'south').href, '/india-tours?region=south');
});

test('season filters use published dates, validity windows or season tags', () => {
  assert.equal(matchesIndiaZone(packages[0], { season: 'mar-jun', today: '2026-11-05' }), true);
  assert.equal(matchesIndiaZone(packages[1], { season: 'mar-jun', today: '2026-11-05' }), false);
  assert.equal(matchesIndiaZone({ departureDate: '2024-05-01' }, { season: 'mar-jun', today: '2026-11-05' }), false);
  assert.equal(matchesIndiaZone({ validFrom: '2026-11-01', validTo: '2027-03-31' }, { season: 'mar-jun', today: '2026-11-05' }), true);
  assert.equal(matchesIndiaZone({ tags: ['Winter'] }, { season: 'nov-feb' }), true);
});

test('every MICE gallery image opens the shared detail layout even without a linked package', () => {
  assert.equal(miceDetailPath({ _id: 'gallery1' }), '/mice-tour/gallery-gallery1');
  assert.equal(miceDetailPath({ _id: 'gallery1', tourPackage: { published: false, slug: 'draft' } }), '/mice-tour/gallery-gallery1');
  assert.equal(miceDetailPath({ _id: 'gallery1', tourPackage: { published: true, slug: 'goa-team-trip' } }), '/mice-tour/goa-team-trip');
});

test('all-package catalog includes MICE gallery experiences and avoids duplicating linked tours', () => {
  const catalog = normalizeCatalog([], [{ _id: 'm1', title: 'Goa Team', slug: 'goa-team', packageType: 'mice' }], [{ _id: 'g1', tourPackage: { _id: 'm1', published: true, slug: 'goa-team' } }, { _id: 'g2', label: 'Corporate Events', active: true }]);
  assert.equal(catalog.length, 2);
  assert.equal(catalog[1].title, 'Corporate Events');
  assert.equal(catalog[1].href, '/mice-tour/gallery-g2');
  assert.deepEqual(catalog[1].groups, ['mice']);
});
