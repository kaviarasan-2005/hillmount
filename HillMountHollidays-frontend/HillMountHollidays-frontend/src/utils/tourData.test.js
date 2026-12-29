import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DURATION_OPTIONS, matchesDuration, matchesWorldPackage } from "./tourFilters.js";
import { selectBlogs } from "./blogSelection.js";
import { upcomingDepartures, departureLabel } from "./departures.js";
import { startingLocations, travelWindows } from "./personalisedTours.js";

test("duration ranges include both ends and preserve the requested overlaps", () => {
  const expected = [[2, 3, 4, 5], [4, 5, 6, 7], [7, 8, 9, 10, 11], [12, 13, 14, 15]];
  DURATION_OPTIONS.forEach((option, index) => {
    const matchingDays = Array.from({ length: 16 }, (_, day) => day).filter((day) => matchesDuration(day, option));
    assert.deepEqual(matchingDays, expected[index]);
  });
  assert.equal(matchesDuration("11", "7-11 Days"), true);
  assert.equal(matchesDuration(30, "above 11 Days"), true);
});

test("Bali and Japan searches match their tours and exclude unrelated Asian tours", () => {
  const bali = { title: "Best of Bali", sectorName: "South East Asia", visits: [{ country: "Indonesia", city: "Ubud" }] };
  const japan = { title: "Marvels of Japan", sectorName: "Japan China Korea Taiwan", visits: [{ country: "Japan", city: "Tokyo" }] };
  const korea = { title: "Korea Taiwan", sectorName: "Japan China Korea Taiwan", visits: [{ country: "South Korea" }] };
  const thailand = { title: "Amazing Thailand", sectorName: "South East Asia" };
  assert.equal(matchesWorldPackage(bali, "Bali / Indonesia"), true);
  assert.equal(matchesWorldPackage(japan, "Japan"), true);
  assert.equal(matchesWorldPackage(japan, "Tokyo"), true);
  assert.equal(matchesWorldPackage(korea, "Japan"), false);
  assert.equal(matchesWorldPackage(thailand, "Bali / Indonesia"), false);
  assert.equal(matchesWorldPackage(thailand, "Japan"), false);
});

test("Vietnam region headings and Hiroshima use the live itinerary destinations", () => {
  const vietnam = { title: "Best of Vietnam", sectorName: "South East Asia", visits: [{ city: "Hanoi", country: "Vietnam" }] };
  const japan = { title: "Marvels of Japan", visits: [{ city: "Hiroshima", country: "Japan" }] };
  assert.equal(matchesWorldPackage(vietnam, "Vietnam & Cambodia"), true);
  assert.equal(matchesWorldPackage(vietnam, "Hanoi"), true);
  assert.equal(matchesWorldPackage(japan, "Hiroshima"), true);
  assert.equal(matchesWorldPackage(vietnam, "Hiroshima"), false);
});

test("personalised tours accept the FIT starting-location response and travel seasons", () => {
  const locations = [{ exLocationID: "5428", exLocationName: "Amritsar" }];
  assert.deepEqual(startingLocations(null, { exLocations: locations }), locations);
  assert.deepEqual(startingLocations(null, locations), locations);
  assert.deepEqual(startingLocations({ startingLocationsData: { exLocation: locations } }, []), locations);
  assert.deepEqual(startingLocations(null, {}), []);
  assert.deepEqual(travelWindows({ itineraryData: [{ validFrom: "2026-10-01T00:00:00Z", validTo: "2027-03-31T00:00:00Z" }] }), [{ from: "2026-10-01", to: "2027-03-31" }]);
});

const blogs = [
  { slug: "malaysia", destination: "Malaysia", createdAt: "2026-11-03" },
  { slug: "himachal", destination: "Himachal Pradesh", createdAt: "2026-10-01" },
  { slug: "paris", destination: "France", city: "Paris", createdAt: "2026-09-01" },
  { slug: "rome", destination: "Italy", createdAt: "2026-08-01" },
  { slug: "draft", destination: "Europe", published: false, createdAt: "2026-11-04" },
];
test("blogs prefer matching destinations and use one published fallback when none match", () => {
  assert.deepEqual(selectBlogs(blogs, { region: "India" }).map((b) => b.slug), ["himachal"]);
  assert.deepEqual(selectBlogs(blogs, { region: "World", destination: "Europe" }).map((b) => b.slug), ["paris", "rome"]);
  assert.deepEqual(selectBlogs(blogs, { region: "World", destination: "Paris" }).map((b) => b.slug), ["paris"]);
  assert.deepEqual(selectBlogs(blogs.slice(0, 2), { region: "World", destination: "Europe" }).map((b) => b.slug), ["malaysia"]);
  assert.deepEqual(selectBlogs([], { region: "India" }), []);
});

test("departures use only upcoming API dates across years, with India calendar boundaries", () => {
  const past = { departureDate: "2026-10-15", availableSeats: 25 };
  const today = { departureDate: "2026-11-04", availableSeats: 0, vacancyStatus: "Sold Out" };
  const next = { departureDate: "2027-01-01" };
  const data = { upcomingDeparturesByYear: { 2027: [{ departuresOfMonth: [next] }], 2026: [{ departuresOfMonth: [past, today, { departureDate: "invalid" }] }] } };
  assert.deepEqual(upcomingDepartures(data, new Date("2026-11-03T20:00:00Z")), [today, next]);
  assert.deepEqual(upcomingDepartures(null), []);
  assert.deepEqual(upcomingDepartures({ totalAvailableDepartures: 0 }), []);
  assert.equal(departureLabel(today), "2026-11-04 (Sold Out) - Seats Available: 0");
  assert.equal(departureLabel(next), "2027-01-01");
});

test("product loading follows capped API pages and stops if a page repeats", async () => {
  const source = await readFile(new URL("../services/veenaWorldApi.js", import.meta.url), "utf8");
  const { fetchAllProducts } = await import(`data:text/javascript;base64,${Buffer.from(source.replaceAll("import.meta.env", "({})")).toString("base64")}`);
  const originalFetch = globalThis.fetch;
  const requestedPages = [];
  try {
    globalThis.fetch = async (url, options) => {
      assert.deepEqual(options.headers, { Accept: "application/json" });
      const page = Number(new URL(url, "http://localhost").searchParams.get("PageNo"));
      requestedPages.push(page);
      return { ok: true, json: async () => ({ total: 3, products: page === 1 ? [{ code: "A" }, { code: "B" }] : [{ code: "C" }] }) };
    };
    assert.deepEqual((await fetchAllProducts({ ProductType: "World" })).products.map((p) => p.code), ["A", "B", "C"]);
    assert.deepEqual(requestedPages, [1, 2]);
    requestedPages.length = 0;
    globalThis.fetch = async (url) => {
      requestedPages.push(Number(new URL(url, "http://localhost").searchParams.get("PageNo")));
      return { ok: true, json: async () => ({ total: 3, products: [{ code: "A" }] }) };
    };
    assert.equal((await fetchAllProducts()).products.length, 1);
    assert.deepEqual(requestedPages, [1, 2]);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
