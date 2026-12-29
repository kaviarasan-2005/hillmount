import test from "node:test";
import assert from "node:assert/strict";
import { filterOutings, groupTotal } from "./dayOutings.js";

const outings = [
  { title: "Palm Grove", destination: "Coimbatore", price: 1499, dayOuting: { experience: "Family", pool: true, childPrice: 899, infantPrice: 0 } },
  { title: "Nature Trails", destination: "Anaikatti", price: 1199, dayOuting: { experience: "Adventure", pool: false } },
  { title: "Unconfirmed Resort", destination: "Coimbatore", price: 0, dayOuting: {} },
];

test("day outing filters combine destination, experience, price and pool requirements", () => {
  assert.deepEqual(filterOutings(outings, { destination: "Coimbatore", experience: "Family", budget: "1500", pool: "yes" }), [outings[0]]);
  assert.deepEqual(filterOutings(outings, { pool: "no" }), [outings[1]]);
  assert.deepEqual(filterOutings(outings, { budget: "1200" }), [outings[1]]);
  assert.deepEqual(filterOutings(outings, { search: "  NATURE TRAILS  " }), [outings[1]]);
  assert.deepEqual(filterOutings(outings, { destination: "Coimbatore", experience: "Adventure" }), []);
  assert.equal(filterOutings(outings, {}).length, 3);
});

test("group estimates charge adult and child rates while complimentary infants add zero", () => {
  assert.equal(groupTotal(outings[0], 10), 14990);
  assert.equal(groupTotal(outings[0], 2, 2, 1), 4796);
  assert.equal(groupTotal(outings[0], 2, -3, 0), 2998);
});

test("budget filter supports 'Above' ranges and excludes unpriced outings", () => {
  const priced = [...outings, { title: "Luxury Lagoon", destination: "Ooty", price: 2999, dayOuting: { experience: "Friends" } }];
  assert.deepEqual(filterOutings(priced, { budget: "above-2500" }), [priced[3]]);
  assert.deepEqual(filterOutings(priced, { budget: "750" }), []);
  assert.deepEqual(filterOutings(priced, { experience: "Friends" }), [priced[3]]);
});
