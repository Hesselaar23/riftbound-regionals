import { test } from "node:test";
import assert from "node:assert/strict";

test("fmtDate shows the calendar date from the data, even west of UTC (review #3)", async () => {
  process.env.TZ = "America/Los_Angeles";
  const { fmtDate } = await import("./format.ts");
  const s = fmtDate("2026-06-04");
  assert.match(s, /\b4\b/, s);
  assert.doesNotMatch(s, /\b3\b/, s);
  assert.equal(fmtDate(null), "Date unknown");
});
