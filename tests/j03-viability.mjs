import { pathToFileURL } from "node:url";
import { cycle } from "../preview/j02/economy.mjs";
import { birth, prepare, restore, snapshot } from "../preview/j03/story.mjs";
import { seeds } from "./j02-viability.mjs";

export { seeds };

export function gameFor(seed, edition = { birth, prepare }) {
  let index = 0;
  return edition.birth(edition.prepare({ seed, rngState: seed + 1, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++index).toString(16).padStart(32, "0") }));
}

export function trajectory(seed, intervention, { edition = { birth, prepare, restore, snapshot },
  compose = null, afterStep = null, measure = null } = {}) {
  const game = gameFor(seed, edition);
  const { world, territory } = game;
  const { divine, guidance, state, autonomy } = world;
  const tree = territory.trees[0].id;
  const source = territory.sites.filter(({ type }) => type === "spring")
    .sort((a, b) => Math.abs(a.cell - territory.data.sanctuary) - Math.abs(b.cell - territory.data.sanctuary))[0].id;
  const founder = state.people[0].id;
  const renewal = source + "/renewal";
  let beacon;
  const actions = [];
  if (intervention) {
    beacon = guidance.create("beacon", tree, "material");
    divine.command(beacon, "allocate", 20);
    divine.command(renewal, "allocate", 60);
    guidance.create("dream", tree, "material", founder);
    actions.push({ minute: 0, beacon, dream: tree, founder, allocate: renewal });
  }
  let cursor = 0;
  let progress;
  let at48;
  const counts = { sleep: 0, discoveries: 0, transmitted: 0, received: 0, failedReceipt: 0,
    refused: 0, deferred: 0, recognition: 0 };
  const deaths = [];
  const proofs = [];
  const production = Object.fromEntries(territory.sites.map(({ id }) => [id, []]));
  const audit = autonomy.divine.audit;
  const alive = () => state.people.filter(({ death }) => death === null).length;
  const minima = { water: 100, food: 100, energy: 100, health: 100 };
  const rounded = () => Object.fromEntries(Object.entries(minima)
    .map(([need, value]) => [need, Number(value.toFixed(2))]));
  for (let minute = 1; minute <= 7 * cycle && !autonomy.extinction; minute++) {
    const auditStart = audit.length;
    const due = minute % cycle === 0;
    const before = due && territory.sites.map(({ id }) => {
      const { stock, rule } = state.resources[id];
      return { id, stock, rate: rule.renewalAmount };
    });
    world.step();
    if (due) {
      const entries = audit.slice(auditStart);
      for (const { id, stock, rate } of before) {
        const netUsage = entries.filter((entry) => entry.source === id).reduce((sum, entry) =>
          sum + (entry.kind === "harvest" || entry.kind === "consume" && entry.harvest === null ? 1 :
            entry.kind === "return" ? -1 : 0), 0);
        production[id].push({ day: minute / cycle, rate, actual: state.resources[id].stock - stock + netUsage });
      }
    }
    if (intervention && minute === cycle && !autonomy.extinction) {
      divine.command(beacon, "activate");
      divine.command(renewal, "activate");
      if (compose) compose(game, source, founder, actions);
      else guidance.create("sign", source, "hydration");
      const place = guidance.objects().find((object) => object.type === "rest");
      if (place) {
        progress = place.id + "/recovery";
        if (divine.power().available >= 40) divine.command(progress, "allocate", 40);
        else if (compose) {
          actions.push({ minute, skipped: progress, available: divine.power().available });
          progress = null;
        } else divine.command(progress, "allocate", 40);
      }
      actions.push({ minute, activate: [beacon, renewal], sign: source, allocate: progress ?? null });
    }
    if (intervention && minute === 2 * cycle && progress && !autonomy.extinction) {
      divine.command(progress, "activate");
      actions.push({ minute, activate: progress });
    }
    if (intervention && afterStep && !autonomy.extinction) afterStep(game, actions);
    const { events, nextEvent } = autonomy;
    for (let index = Math.max(0, cursor + 1 - events[0].id); index < events.length; index++) {
      const { type, actor, at, facts } = events[index];
      if (type === "death") deaths.push({ actor, minute: at - autonomy.startedAt, ...facts });
      if (type === "sleep-start") counts.sleep++;
      if (type === "property-discovered") counts.discoveries++;
      if (type === "property-transmitted" || type === "social-transmission") counts.transmitted++;
      if (type === "cl-receive" || type === "guidance-attempt") counts[facts.accepted ? "received" : "failedReceipt"]++;
      if (type === "guidance-status" && facts.status === "refusé") counts.refused++;
      if (type === "guidance-status" && facts.status === "reporté") counts.deferred++;
      if (type === "cl-benefit" || type === "guidance-recognition" || type === "divine-recognition") {
        counts.recognition++;
        const proof = divine.recognitions().find(({ id }) => id === events[index].id);
        proofs.push(proof);
      }
    }
    cursor = nextEvent - 1;
    for (const person of state.people) for (const need of Object.keys(minima)) {
      minima[need] = Math.min(minima[need], person.body[need]);
    }
    if (minute === 2 * cycle || minute < 2 * cycle && autonomy.extinction) {
      at48 = { alive: alive(), minima: rounded() };
    }
  }
  const raw = edition.snapshot(game);
  const restored = edition.snapshot(edition.restore(raw)) === raw;
  return { seed, intervention, at48: at48.alive, minima48: at48.minima, at7: alive(), minima: rounded(),
    ...counts, places: guidance.objects().filter(({ type }) => type === "rest").length,
    elapsed: state.time - autonomy.startedAt, deaths, actions, production, proofs, restored, ...(measure?.(game) ?? {}) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const seed of seeds) for (const intervention of [false, true]) {
    console.log(JSON.stringify(trajectory(seed, intervention)));
  }
}
