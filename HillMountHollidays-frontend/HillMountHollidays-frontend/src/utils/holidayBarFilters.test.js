import test from "node:test";
import assert from "node:assert/strict";
import { matchesNights, matchesExperience, packageNights } from "./tourFilters.js";

test("weekend getaway nights filter uses nights, falling back to days - 1", () => {
  assert.equal(packageNights({ nights: 2, days: 3 }), 2);
  assert.equal(packageNights({ days: 4 }), 3);
  assert.equal(matchesNights({ nights: 1 }, "1 Night"), true);
  assert.equal(matchesNights({ days: 3 }, "2 Nights"), true);
  assert.equal(matchesNights({ days: 3 }, "3 Nights"), false);
  assert.equal(matchesNights({ days: 3 }, ""), true);
});

test("experience filter matches interests, tags and title words", () => {
  assert.equal(matchesExperience({ title: "Kodai Break", interests: ["Family"] }, "Family"), true);
  assert.equal(matchesExperience({ title: "College trip to Ooty" }, "School & College"), true);
  assert.equal(matchesExperience({ title: "Team outing", tags: ["Corporate"] }, "Corporate"), true);
  assert.equal(matchesExperience({ title: "Honeymoon Munnar" }, "Friends"), false);
});
