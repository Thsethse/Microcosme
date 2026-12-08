import { pathToFileURL } from "node:url";
import { cycle } from "../preview/j02/economy.mjs";
import { birth, prepare, restore, snapshot } from "../preview/j03/story.mjs";
import { seeds } from "./j02-viability.mjs";

export { seeds };

export function gameFor(seed) {
  let index = 0;
  return birth(prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++index).toString(16).padStart(32, "0") }));
}

export function trajectory(seed, intervention) {
  const game = gameFor(seed);
  const { world, territory } = game;
  const { divine, guidance, state, autonomy } = world;
  const tree = territory.trees[0].id;
  const source = territory.sites.filter(({ type }) => type === "spring")
    .sort((a, b) => Math.abs(a.cell - territory.data.sanctuary) - Math.abs(b.cell - territory.data.sanctuary))[0].id;
  const founder = state.people[0].id;
  let beacon;
  const actions = [];
  if (intervention) {
    beacon = guidance.create("beacon", tree, "material");
    divine.command(beacon, "allocate", 20);
    guidance.create("dream", tree, "material", founder);
    actions.push({ minute: 0, beacon, dream: tree, founder });
  }
  let cursor = 0;
  let progress;
  let at48;
  const counts = { sleep: 0, discoveries: 0, transmitted: 0, received: 0, failedReceipt: 0,
    refused: 0, deferred: 0, recognition: 0 };
  const deaths = [];
  const alive = () => state.people.filter(({ death }) => death === null).length;
  const minima = { water: 100, food: 100, energy: 100, health: 100 };
  for (let minute = 1; minute <= 7 * cycle; minute++) {
    world.step();
    if (intervention && minute === cycle) {
      divine.command(beacon, "activate");
      guidance.create("sign", source, "hydration");
      const place = guidance.objects().find((object) => object.type === "rest");
      if (place) {
        progress = place.id + "/recovery";
        divine.command(progress, "allocate", 40);
      }
      actions.push({ minute, activate: beacon, sign: source, allocate: progress ?? null });
    }
    if (intervention && minute === 2 * cycle && progress) {
      divine.command(progress, "activate");
      actions.push({ minute, activate: progress });
    }
    const { events, nextEvent } = autonomy;
    for (let index = Math.max(0, cursor + 1 - events[0].id); index < events.length; index++) {
      const { type, actor, at, facts } = events[index];
      if (type === "death") deaths.push({ actor, minute: at - autonomy.startedAt, ...facts });
      if (type === "sleep-start") counts.sleep++;
      if (type === "property-discovered") counts.discoveries++;
      if (type === "property-transmitted" || type === "social-transmission") counts.transmitted++;
      if (type === "guidance-attempt") counts[facts.accepted ? "received" : "failedReceipt"]++;
      if (type === "guidance-status" && facts.status === "refusé") counts.refused++;
      if (type === "guidance-status" && facts.status === "reporté") counts.deferred++;
      if (type === "guidance-recognition" || type === "divine-recognition") counts.recognition++;
    }
    cursor = nextEvent - 1;
    for (const person of state.people) for (const need of Object.keys(minima)) {
      minima[need] = Math.min(minima[need], person.body[need]);
    }
    if (minute === 2 * cycle) at48 = alive();
  }
  const raw = snapshot(game);
  const restored = snapshot(restore(raw)) === raw;
  return { seed, intervention, at48, at7: alive(), minima: Object.fromEntries(Object.entries(minima)
    .map(([need, value]) => [need, Number(value.toFixed(2))])), ...counts,
  places: guidance.objects().filter(({ type }) => type === "rest").length, deaths, actions, restored };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const seed of seeds) for (const intervention of [false, true]) {
    console.log(JSON.stringify(trajectory(seed, intervention)));
  }
}
