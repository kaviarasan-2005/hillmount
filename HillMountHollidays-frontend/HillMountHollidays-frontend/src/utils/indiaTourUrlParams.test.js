import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_INDIA_FILTERS,
  parseIndiaTourUrlParams,
  buildIndiaTourSearchParams,
  clearIndiaTourFilterParams,
  matchesIndiaBudget,
  matchesIndiaTour,
} from "./indiaTourUrlParams.js";

test("parseIndiaTourUrlParams reads destination, duration, budget, search, and sort from URL", () => {
  const parsed = parseIndiaTourUrlParams(
    "?destination=rajasthan&duration=4-7+days&budget=Under+%E2%82%B925%2C000&search=Jaipur&sort=price-low"
  );
  assert.deepEqual(parsed, {
    filters: {
      destination: "Rajasthan",
      duration: "4-7 Days",
      budget: "Under ₹25,000",
    },
    searchTerm: "Jaipur",
    sortOrder: "price-low",
  });
});

test("parseIndiaTourUrlParams maps matching sector params to destination and ignores invalid values", () => {
  const fromSector = parseIndiaTourUrlParams("?sector=kerala");
  assert.equal(fromSector.filters.destination, "Kerala");
  assert.equal(fromSector.searchTerm, "");

  const invalid = parseIndiaTourUrlParams("?destination=Unknown&duration=99&budget=free&sort=bad");
  assert.deepEqual(invalid, {
    filters: DEFAULT_INDIA_FILTERS,
    searchTerm: "",
    sortOrder: "popularity",
  });
});

test("buildIndiaTourSearchParams updates filter params while preserving travelType and zone params", () => {
  const initial = new URLSearchParams("travelType=GIT&region=north&sector=Rajasthan");
  const updated = buildIndiaTourSearchParams(initial, {
    filters: {
      destination: "Jammu & Kashmir",
      duration: "4-7 Days",
      budget: "₹25,000 - ₹50,000",
    },
    searchTerm: "Gulmarg",
    sortOrder: "price-low",
  });

  assert.equal(updated.get("travelType"), "GIT");
  assert.equal(updated.get("region"), "north");
  assert.equal(updated.get("sector"), null);
  assert.equal(updated.get("destination"), "Jammu & Kashmir");
  assert.equal(updated.get("duration"), "4-7 Days");
  assert.equal(updated.get("budget"), "₹25,000 - ₹50,000");
  assert.equal(updated.get("search"), "Gulmarg");
  assert.equal(updated.get("sort"), "price-low");

  const reset = buildIndiaTourSearchParams(updated, {
    filters: DEFAULT_INDIA_FILTERS,
    searchTerm: "",
    sortOrder: "popularity",
  });
  assert.equal(reset.toString(), "travelType=GIT&region=north");
});

test("clearIndiaTourFilterParams removes all filter and zone query parameters while preserving travelType", () => {
  const cleared = clearIndiaTourFilterParams(
    new URLSearchParams("travelType=GIT&destination=Kerala&duration=2-5+Days&budget=Above+%E2%82%B950%2C000&search=Munnar&sort=name&region=south")
  );
  assert.equal(cleared.toString(), "travelType=GIT");
});

test("matchesIndiaTour accurately filters Jammu & Kashmir, Leh-Ladakh, duration, budget, and search", () => {
  const kashmirTour = {
    title: "Kashmir Paradise",
    sectorName: "Kashmir",
    days: 6,
    price: [{ discountedAmount: 35000 }],
    visits: [{ city: "Srinagar", state: "Jammu and Kashmir" }],
  };
  const ladakhTour = {
    title: "Leh Ladakh Adventure",
    sectorName: "Leh Ladakh",
    days: 7,
    price: [{ discountedAmount: 55000 }],
    visits: [{ city: "Leh", state: "Ladakh" }],
  };
  const unpricedKerala = {
    title: "Kerala Backwaters",
    sectorName: "Kerala",
    days: 5,
    price: [{ discountedAmount: 0 }],
    visits: [{ city: "Munnar", state: "Kerala" }],
  };

  assert.equal(
    matchesIndiaTour(kashmirTour, {
      filters: { destination: "Jammu & Kashmir", duration: "4-7 Days", budget: "₹25,000 - ₹50,000" },
    }),
    true
  );
  assert.equal(
    matchesIndiaTour(ladakhTour, {
      filters: { destination: "Leh-Ladakh", duration: "7-11 Days", budget: "Above ₹50,000" },
    }),
    true
  );
  assert.equal(
    matchesIndiaTour(kashmirTour, {
      filters: { destination: "Leh-Ladakh", duration: "Any Duration", budget: "Any Budget" },
    }),
    false
  );
  assert.equal(matchesIndiaBudget(0, "Under ₹25,000"), false);
  assert.equal(
    matchesIndiaTour(unpricedKerala, {
      filters: { destination: "Kerala", duration: "Any Duration", budget: "Under ₹25,000" },
    }),
    false
  );
  assert.equal(
    matchesIndiaTour(kashmirTour, {
      filters: DEFAULT_INDIA_FILTERS,
      searchTerm: "Srinagar",
    }),
    true
  );
});
