import archives from "./archives.json" with { type: "json" };
import calendars from "./calendars.json" with { type: "json" };
import profiles from "./profiles.json" with { type: "json" };
import sessions from "./sessions.json" with { type: "json" };
import standings from "./standings.json" with { type: "json" };
import scenarios from "./scenarios.json" with { type: "json" };

const scenario = process.env.CLEAN_LAP_FIXTURE_SCENARIO;
if (!Object.hasOwn(scenarios, scenario)) {
  throw new Error(`Scénario f1api.dev inconnu : ${scenario}`);
}

// Le build et le serveur doivent rendre la même saison que le navigateur.
const now = Date.parse(scenarios[scenario]);
const RealDate = Date;
globalThis.Date = new Proxy(RealDate, {
  apply: () => new RealDate(now).toString(),
  construct: (target, args, newTarget) =>
    Reflect.construct(target, args.length ? args : [now], newTarget),
  get: (target, property, receiver) =>
    property === "now" ? () => now : Reflect.get(target, property, receiver),
});

const responses = new Map(
  Object.entries({ ...calendars, ...profiles, ...sessions, ...standings }),
);
const missing = new Set([
  "/1955/constructors-championship",
  "/2024/1/sprint/race",
  "/2024/5/fp2",
  "/2024/5/fp3",
  "/2024/999/race",
  "/2024/999/qualy",
  "/2024/999/fp1",
  "/2024/999/fp2",
  "/2024/999/fp3",
  "/2024/999/sprint/race",
  "/2026/2/race",
  "/2026/drivers/pilote-inexistant",
  "/teams/ecurie-inexistante",
  "/2026/teams/ecurie-inexistante/drivers",
  "/2026/teams/sauber/drivers",
  "/circuits/circuit-inexistant",
]);

for (const [season, { rounds, driver, team }] of Object.entries(archives)) {
  if (!responses.has(`/${season}`)) {
    responses.set(`/${season}`, { season: Number(season), races: rounds });
  }
  responses.set(`/${season}/drivers-championship?limit=1`, {
    drivers_championship: driver ? [driver] : [],
  });
  responses.set(`/${season}/constructors-championship?limit=1`, {
    constructors_championship: team ? [team] : [],
  });
}

if (scenario === "season") {
  responses.set("/current/last/race", sessions["/2026/1/race"]);
}

const fetchFromNetwork = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.origin !== "https://f1api.dev") return fetchFromNetwork(input, init);

  const path = url.pathname.replace(/^\/api\//, "/") + url.search;
  const key = responses.has(path)
    ? path
    : path.replace(/^\/current(?=\/|$)/, "/2026");
  if (responses.has(key)) return Response.json(responses.get(key));

  if (missing.has(key)) {
    return Response.json(
      { message: "Resource not found" },
      { status: 404, statusText: "Not Found" },
    );
  }
  if (key === "/circuits/api-saturee") {
    return Response.json(
      { error: "Too Many Requests" },
      { status: 429, statusText: "Too Many Requests" },
    );
  }

  const error = new Error(`Fixture f1api.dev manquante pour ${path}`);
  console.error(error.message);
  throw error;
};
