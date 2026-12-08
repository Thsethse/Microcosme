import { pathToFileURL } from "node:url";
import { birth, prepare, restore, snapshot } from "../preview/j02/story.mjs";
import { cycle } from "../preview/j02/economy.mjs";

export const seeds = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

export function gameFor(seed) {
  let index = 0;
  return birth(prepare({ seed, rngState: 1 + seed, id: seed.toString(16).padStart(32, "0"),
    allocate: () => (seed * 64 + ++index).toString(16).padStart(32, "0") }));
}

export function trajectory(seed, intervention, detailed = false, verifySave = false) {
  const game = gameFor(seed);
  const { world, territory } = game;
  const { people, resources } = world.state;
  const { divine } = world;
  const bush = territory.sites.find(({ type, cell }) => type === "shrub" &&
    people.some((person) => world.visibleCells(person.pos).has(cell)));
  const key = bush.id + "/renewal";
  if (intervention) divine.command(key, "allocate", 60);
  const sites = territory.sites.map(({ id }) => id);
  const minima = { water: 100, food: 100, energy: 100, health: 100 };
  const low = { water: null, food: null, energy: null, health: null };
  const stockMin = Object.fromEntries(sites.map((id) => [id, resources[id].stock]));
  const visits = Object.fromEntries(sites.map((id) => [id, new Set()]));
  const discoveries = Object.fromEntries(sites.map((id) => [id, new Set()]));
  const samples = [];
  const facts = [];
  const deaths = [];
  const gains = [];
  const consumed = { food: 0, water: 0 };
  let at48;
  let dryMinutes = 0;
  let cursor = 0;
  let refusals = 0;
  const elapsed = () => world.state.time - world.autonomy.startedAt;
  const alive = () => people.filter(({ death }) => !death).length;
  function sample() {
    samples.push({ minute: elapsed(), alive: alive(), stocks: sites.map((id) => ({ id, stock: resources[id].stock,
      reserved: Object.keys(resources[id].reservations).length, nextRenewal: resources[id].nextRenewal })),
      people: people.map(({ id, name, body, pos, intention }) => ({
        id, name, body: { ...body, deprivation: { ...body.deprivation } }, pos,
        task: intention?.task, target: intention?.target, phase: intention?.action?.phase,
      })), power: divine.power(), prayers: divine.prayers().filter(({ close }) => !close).length });
  }

  sample();
  for (let tick = 1; tick <= 7 * cycle; tick++) {
    world.step();
    if (intervention && tick === cycle) divine.command(key, "activate");
    if (tick === 2 * cycle) at48 = alive();
    if (sites.filter((id) => resources[id].type === "shrub").every((id) => resources[id].stock === 0)) dryMinutes++;
    for (const id of sites) {
      stockMin[id] = Math.min(stockMin[id], resources[id].stock);
      for (const person of people) {
        if (person.memory.places[id]) discoveries[id].add(person.id);
        if (person.pos === resources[id].cell) visits[id].add(person.id);
      }
    }
    for (const person of people) {
      for (const need of Object.keys(minima)) {
        if (person.body[need] >= minima[need]) continue;
        minima[need] = person.body[need];
        low[need] = { minute: tick, actor: person.name, target: person.intention?.target ?? null,
          task: person.intention?.task ?? person.lastIntention?.task ?? null,
          deprivation: { ...person.body.deprivation } };
      }
    }
    const { events, nextEvent } = world.autonomy;
    for (let i = Math.max(0, cursor + 1 - events[0].id); i < events.length; i++) {
      const event = events[i];
      if (event.type === "death") deaths.push(event);
      if (["death", "discovery", "harvest", "divine-recognition", "prayer", "prayer-closed"].includes(event.type)) {
        if (detailed) facts.push(event);
      }
      if (event.type !== "outcome") continue;
      const { effect, status, task } = event.facts;
      if (status === "completed" && task === "eat") consumed.food++;
      if (status === "completed" && task === "drink") consumed.water++;
      if (status === "failed" && ["eat", "drink"].includes(task)) refusals++;
      if (detailed && (effect?.food > 0 || effect?.water > 0 || status === "failed" && ["eat", "drink"].includes(task))) {
        facts.push(event);
      }
    }
    cursor = nextEvent - 1;
    if (tick % (detailed ? 60 : cycle) === 0) sample();
  }
  for (const proof of divine.recognitions()) gains.push({ ...proof, minute: proof.at - world.autonomy.startedAt });
  if (verifySave) {
    const raw = snapshot(game);
    if (snapshot(restore(raw)) !== raw) throw new Error(`Reprise différente pour la graine ${seed}.`);
  }
  const firstPrayer = divine.prayers()[0]?.open.at;
  return { seed, intervention, bush: bush.id, at48, at7: alive(), minima, low, stockMin,
    visits: Object.fromEntries(sites.map((id) => [id, visits[id].size])),
    discoveries: Object.fromEntries(sites.map((id) => [id, discoveries[id].size])),
    consumed, refusals, dryMinutes, deaths, gains,
    prayers: divine.prayers().length, firstPrayer: firstPrayer === undefined ? null : firstPrayer - world.autonomy.startedAt,
    samples, ...(detailed ? { facts } : {}) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const detailed = process.argv.includes("--detailed");
  for (const seed of seeds) for (const intervention of [false, true]) {
    console.log(JSON.stringify(trajectory(seed, intervention, detailed)));
  }
}
