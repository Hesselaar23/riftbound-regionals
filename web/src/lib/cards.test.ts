import { test } from "node:test";
import assert from "node:assert/strict";
import { artUrl, needsRotation } from "./cards.ts";

test("artUrl asks Riot's CDN for a resized webp", () => {
  assert.equal(artUrl("abc-744x1039.png", 200), "https://cmsassets.rgpub.io/sanity/images/dsfx7636/game_data_live/abc-744x1039.png?accountingTag=RB&w=200&fm=webp");
});

test("a landscape card stored as an upright file needs rotating; others don't", () => {
  assert.equal(needsRotation("x-744x1039.png", true), true);
  assert.equal(needsRotation("x-1039x744.png", true), false);
  assert.equal(needsRotation("x-744x1039.png", false), false);
  assert.equal(needsRotation("no-dimensions.png", true), false);
});
