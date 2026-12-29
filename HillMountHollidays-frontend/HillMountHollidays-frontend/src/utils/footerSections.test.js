import test from "node:test";
import assert from "node:assert/strict";
import { mergeFooterSections, builtInFooterLinks } from "./footerSections.js";

const sections = [
  { id: "explore", columns: [{ heading: "About", links: [{ label: "Our Company", href: "/about-us" }] }] },
  { id: "india", columns: [{ heading: "North India", links: [{ label: "Kashmir Tour Packages", href: "/india-tours?search=Kashmir" }] }] },
  { id: "tourism", columns: [{ heading: "International Tourism", links: [{ label: "Paris Tourism", href: "/tourism/paris" }, { label: "World Tourism", href: "/world-tours", pill: true }] }] },
];

test("admin links replace a tab's columns, grouped by heading; other tabs stay built-in", () => {
  const merged = mergeFooterSections(sections, [
    { tab: "india", heading: "North India", label: "Himachal Tour Packages", slug: "himachal-tour-packages" },
    { tab: "india", heading: "South India", label: "Kerala Tour Packages", slug: "kerala-tour-packages" },
    { tab: "india", heading: "North India", label: "Hidden", slug: "hidden", active: false },
  ]);
  assert.deepEqual(merged[1].columns, [
    { heading: "North India", links: [{ label: "Himachal Tour Packages", href: "/destinations/himachal-tour-packages" }] },
    { heading: "South India", links: [{ label: "Kerala Tour Packages", href: "/destinations/kerala-tour-packages" }] },
  ]);
  assert.equal(merged[0], sections[0]);
  assert.equal(merged[2], sections[2]);
});

test("built-in links import with tab, heading, order and region, skipping pills", () => {
  const rows = builtInFooterLinks(sections, (label) => label.split(" ")[0]);
  assert.deepEqual(rows.map((row) => [row.tab, row.heading, row.label, row.searchTerm, row.region]), [
    ["india", "North India", "Kashmir Tour Packages", "Kashmir", "india"],
    ["tourism", "International Tourism", "Paris Tourism", "Paris", "world"],
  ]);
});
