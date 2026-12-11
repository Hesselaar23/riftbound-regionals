import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRoute, href, type Route } from "./route.ts";

test("parseRoute maps hashes to routes", () => {
  for (const h of ["", "#", "#/"]) assert.deepEqual(parseRoute(h), { name: "home" });
  assert.deepEqual(parseRoute("#/event/vegas-rc"), { name: "event", slug: "vegas-rc" });
  assert.deepEqual(parseRoute("#/players"), { name: "players" });
  assert.deepEqual(parseRoute("#/events"), { name: "events" });
  assert.deepEqual(parseRoute("#/player/collin-k"), { name: "player", slug: "collin-k" });
});

test("parseRoute sends malformed or unknown hashes to notFound", () => {
  for (const h of ["#/player/", "#/nope", "#/event/a/b", "#/event/"]) {
    assert.deepEqual(parseRoute(h), { name: "notFound" }, h);
  }
});

test("href round-trips through parseRoute", () => {
  const routes: Route[] = [
    { name: "home" },
    { name: "event", slug: "vegas-rc" },
    { name: "players" },
    { name: "events" },
    { name: "player", slug: "alanzq" },
  ];
  for (const r of routes) assert.deepEqual(parseRoute(href(r)), r);
});
