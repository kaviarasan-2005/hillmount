import test from 'node:test';
import assert from 'node:assert/strict';
import { loadHolidaySources } from './holidaySources.js';

test('tailor made, weekend getaway and cruise load only their backend source', async () => {
  for (const type of ['customized', 'short-stay', 'cruise']) {
  const results = await loadHolidaySources(type, {
    loadLocal: async () => ({ success: true, data: [{ title: 'Admin holiday' }] }),
    loadPartner: () => { throw new Error('Partner API must not be called'); },
  });
  assert.equal(results[0].value.data[0].title, 'Admin holiday');
  assert.deepEqual(results[1].value.products, []);
  assert.deepEqual(results[2].value.products, []);
  }
});

test('an empty or failed backend holiday source never triggers a partner request', async () => {
  for (const type of ['customized', 'short-stay', 'cruise']) {
  for (const loadLocal of [async () => ({ success: true, data: [] }), async () => { throw new Error('Offline'); }]) {
    const results = await loadHolidaySources(type, {
      loadLocal,
      loadPartner: () => { throw new Error('Partner API must not be called'); },
    });
    assert.deepEqual(results[1].value.products, []);
    assert.deepEqual(results[2].value.products, []);
  }
  }
});

test('speciality group links request only group tours', async () => {
  const calls = [];
  await loadHolidaySources('speciality', { travelType: 'GIT', loadLocal: async () => ({ data: [] }), loadPartner: async (params) => { calls.push(params.TravelType); return { products: [] }; } });
  assert.deepEqual(calls, ['GIT']);
});

test('speciality tours retain their existing FIT and GIT sources', async () => {
  const calls = [];
  await loadHolidaySources('speciality', { loadLocal: async () => ({ data: [] }), loadPartner: async (params) => { calls.push(params.TravelType); return { products: [] }; } });
  assert.deepEqual(calls, ['FIT', 'GIT']);
});
