import test from "node:test";
import assert from "node:assert/strict";
import { formatServiceHtml } from "./serviceContent.js";

test("first bold line becomes the main heading and empty spacing is removed", () => {
  const html = "<p><strong>Passport Assistance in Coimbatore</strong></p><p><br></p><p><strong>Planning your first holiday?</strong></p><p>&nbsp; A passport is more than a document.</p>";
  assert.equal(formatServiceHtml(html), "<h1>Passport Assistance in Coimbatore</h1><h3>Planning your first holiday?</h3><p>A passport is more than a document.</p>");
});

test("paragraphs mixing bold and normal text stay paragraphs", () => {
  const html = "<p>Intro</p><p><strong>1. New Passport:</strong> Applying for your first passport?</p>";
  assert.equal(formatServiceHtml(html), html);
});

test('first heading wrapped in editor spans loses inline alignment and font sizing', () => {
  assert.equal(formatServiceHtml('<p style="text-align:left"><span style="font-size:14px"><strong>Passport Assistance</strong></span></p><p>Details</p>'), '<h1>Passport Assistance</h1><p>Details</p>');
  assert.equal(formatServiceHtml('<h2 style="font-size:12px"><span style="font-size:12px">Passport Assistance</span></h2>'), '<h1>Passport Assistance</h1>');
});
