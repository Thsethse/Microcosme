import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Pass the path to a checkout of R01 or R02. The fixture and edition are loaded from that revision.
const root = resolve(process.argv[2] ?? ".");
const load = (file) => import(pathToFileURL(resolve(root, file)));
const { draft, founderIDs, advance } = await load("tests/mp05-fixture.mjs");
const edition = process.argv[3] === "r01" ? "mp05-dev" : "mp06-dev";
const { incarnate } = await load(`preview/${edition}/story.mjs`);
const runs = [{ seed: 1984, site: "lisiere" }, { seed: 710, site: "gue" },
  { seed: 19, site: "lisiere", anchor: "edge" }];

for (const options of runs) {
  const events = [];
  const { world } = incarnate(draft(options), founderIDs(), (event) => events.push(event));
  const duration = 14_400;
  advance(world, duration);
  const learning = events.filter(({ type }) => type === "learning");
  const key = ({ actor, target, facts }) => `${actor}/${facts.category === "ground" ? facts.category : target}`;
  const rests = events.filter((event) => event.type === "outcome" && event.facts.task === "rest");
  const lengths = rests.map(({ facts }) => facts.duration).filter(Number.isFinite).sort((a, b) => a - b);
  const reasons = new Map(events.filter(({ type }) => type === "decision").map(({ because, facts }) => [because, facts.task]));
  const by = (records, group) => Object.fromEntries(Object.entries(Object.groupBy(records, group)).map(([k, v]) => [k, v.length]));
  console.log(JSON.stringify({ options, duration, events: events.length, learning: learning.length,
    distinctEffectKeys: new Set(learning.map(key)).size,
    confirmation: events.filter(({ type }) => type === "confirmation").length,
    rests: rests.length, durationMinutes: { min: lengths[0], median: lengths[Math.floor(lengths.length / 2)], max: lengths.at(-1) },
    shortRests: lengths.filter((length) => length <= 5).length,
    byOutcome: by(rests, ({ id, facts }) => `${facts.status} / ${reasons.get(id) ?? facts.outcome}`),
    sample: rests.slice(0, 1).map((outcome) => ({ outcome,
      observations: events.filter(({ because, type }) => because === outcome.id && ["learning", "confirmation", "decision"].includes(type)) })),
  }));
}
