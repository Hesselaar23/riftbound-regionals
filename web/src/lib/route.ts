// Hash routes (no imports, so Node's type stripping can run the tests directly).
// Hash routing needs no server-side fallback, which suits a static Cloudflare deploy.
export type Route =
  | { name: "home" }
  | { name: "event"; slug: string }
  | { name: "players" }
  | { name: "events" }
  | { name: "player"; slug: string }
  | { name: "notFound" };

const SLUG = /^[a-z0-9][a-z0-9-]*$/;

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "").replace(/^\/+/, "");
  if (path === "") return { name: "home" };
  const parts = path.split("/");
  if (parts.length === 1 && parts[0] === "players") return { name: "players" };
  if (parts.length === 1 && parts[0] === "events") return { name: "events" };
  if (parts.length === 2 && SLUG.test(parts[1])) {
    if (parts[0] === "event") return { name: "event", slug: parts[1] };
    if (parts[0] === "player") return { name: "player", slug: parts[1] };
  }
  return { name: "notFound" };
}

export function href(r: Route): string {
  switch (r.name) {
    case "home": return "#/";
    case "event": return `#/event/${r.slug}`;
    case "players": return "#/players";
    case "events": return "#/events";
    case "player": return `#/player/${r.slug}`;
    case "notFound": return "#/404";
  }
}
