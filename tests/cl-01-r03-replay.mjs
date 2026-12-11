// node tests/cl-01-r03-replay.mjs /path/to/checkout-of-delivered-r02
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import * as candidate from "../preview/cl-01-r02/story.mjs";

const root = process.argv[2];
if (!root) throw new Error("Indiquez le répertoire du SHA R02 livré.");
const reference = await import(pathToFileURL(resolve(root, "preview/cl-01-r02/story.mjs")).href);
const hash = (raw) => createHash("sha256").update(raw).digest("hex");
const seeds = [1, 2, 3, 5, 8, 12];
const days = [0, 1440, 2880];
const tempo = { speed: 10, paused: true, remaining: 50 };

function start(edition, seed) {
  let index = 0;
  return edition.birth(edition.prepare({ seed, rngState: seed + 1,
    id: seed.toString(16).padStart(32, "0"),
    allocate: () => (128 + ++index).toString(16).padStart(32, "0") }));
}

function inputs({ world, territory }) {
  const api = world.guidance.prayerWorkshop;
  const person = world.state.people.find((member) => !member.death && api.landmarks(member.id).length > 0);
  if (!person) return [];
  const { id } = person;
  const site = territory.sites.find(({ cell }) => cell !== person.pos);
  return [
    ["sign", { destination: site.cell }],
    ["vision", { landmark: api.landmarks(id)[0].id, direction: "S", hours: 2 }],
    ["gift", { need: "water", amount: 2 }],
    ["exaltation", { capacity: "speed", intensity: 30, hours: 2 }],
  ].flatMap(([mode, settings]) => {
    try { api.quote(id, mode, settings, null); }
    catch { return []; }
    return [{ id, mode, settings }];
  });
}

const editions = [reference, candidate];
const covered = new Set();
let restoredAll = false;
for (const seed of seeds) {
  for (const guided of [false, true]) {
    const games = editions.map((edition) => start(edition, seed));
    const checks = [];
    let orders = [];
    function compare(minute) {
      const [r02, r03] = editions.map((edition, index) => edition.snapshot(games[index], tempo));
      const message = `Graine ${seed}, ${guided ? "guidée" : "autonome"}, minute ${minute}`;
      assert.equal(hash(r03), hash(r02), message);
      assert.ok(r02 === r03, message);
      const restored = candidate.restore(r02);
      assert.ok(candidate.snapshot(restored) === r02, message + " · reprise R02 dans R03");
      const active = restored.world.guidance.prayerWorkshop.orders().filter(({ end }) => end === null)
        .map(({ mode }) => mode).sort();
      restoredAll ||= active.length === 4;
      games[1] = restored;
      checks.push({ minute, r02: hash(r02), r03: hash(r03), active });
    }

    for (let minute = 0; minute <= days.at(-1); minute++) {
      if (guided && minute >= 30 && minute <= 300 && !orders.length) {
        const planned = inputs(games[0]);
        if (planned.length === 4) {
          orders = planned.map(({ id, mode, settings }) => {
            const ids = games.map(({ world }) =>
              world.guidance.prayerWorkshop.create(id, mode, settings, null, `r03-replay-${mode}`));
            assert.equal(ids[0], ids[1]);
            covered.add(mode);
            return { minute, actor: id, order: ids[0], mode, settings };
          });
          compare(minute);
        }
      }
      if (days.includes(minute)) compare(minute);
      if (minute < days.at(-1)) games.forEach(({ world }) => world.step());
    }
    console.log(JSON.stringify({ seed, guided, orders, checks }));
  }
}
assert.deepEqual([...covered].sort(), ["exaltation", "gift", "sign", "vision"]);
assert.ok(restoredAll, "Une reprise doit garder les quatre pouvoirs actifs simultanément.");
