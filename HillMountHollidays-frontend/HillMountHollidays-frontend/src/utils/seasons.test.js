import test from "node:test";
import assert from "node:assert/strict";
import { seasonMonths, seasonDepartures } from "./seasons.js";

test("season labels map to the right months, including year wrap", () => {
  assert.deepEqual(seasonMonths("March - June"), [3, 4, 5, 6]);
  assert.deepEqual(seasonMonths("July - October"), [7, 8, 9, 10]);
  assert.deepEqual(seasonMonths("November - February"), [11, 12, 1, 2]);
  assert.deepEqual(seasonMonths("Nov-Feb"), [11, 12, 1, 2]);
  assert.deepEqual(seasonMonths("Year round"), []);
});

test("only upcoming departures inside the season are kept", () => {
  const product = { departureDates: [{ departureDate: "2026-12-05" }, { departureDate: "2027-01-10" }, { departureDate: "2027-04-02" }, { departureDate: "2025-12-01" }] };
  assert.deepEqual(seasonDepartures(product, [11, 12, 1, 2], "2026-11-08"), ["2026-12-05", "2027-01-10"]);
  assert.deepEqual(seasonDepartures(product, [3, 4, 5, 6], "2026-11-08"), ["2027-04-02"]);
});
