import { createHash } from "node:crypto";
import { cycle } from "../preview/j02/economy.mjs";
import { night } from "../preview/j03/rest.mjs";
import { J03 } from "../preview/j03/profile.mjs";
import { mechanics } from "../preview/j02/mechanics.mjs";
import { distance } from "../preview/mp05-dev/ecology.mjs";
import { openGuidedTerritory, generateGuidedTerritory } from "../preview/j01/territory.mjs";
import * as j01 from "../preview/j01/story.mjs";
import * as previous from "../preview/cl-01/story.mjs";
import { guidance as previousGuidance } from "../preview/cl-01/guidance.mjs";
import * as edition from "../preview/cl-01-r02/story.mjs";
import { seeds, trajectory } from "./j03-viability.mjs";

const densityGuidance = { ...previousGuidance, territory: edition.resourceProfile };
const densitySchema = "microcosme.cl-01.test-density";
const density = {
  birth: j01.birth,
  prepare: (input) => j01.prepare(input, (seed) => generateGuidedTerritory(seed, mechanics, densityGuidance, J03)),
  snapshot: (game) => j01.snapshot(game, game.tempo, densitySchema),
  restore: (raw) => j01.restore(raw, { schema: densitySchema, name: "Essai densité",
    open: (data) => openGuidedTerritory(data, mechanics, densityGuidance, J03) }),
};

function measure({ world, territory }) {
  const prayers = {};
  const closures = {};
  for (const { open, close } of world.divine.prayers()) {
    prayers[open.facts.situation] = (prayers[open.facts.situation] ?? 0) + 1;
    const reason = close?.facts.reason ?? "open";
    closures[reason] = (closures[reason] ?? 0) + 1;
  }
  const commands = world.guidance.prayerWorkshop.orders().filter(({ mode }) => ["sign", "vision"].includes(mode));
  return { prayers, closures, guidance: commands.map((order) => ({
    id: order.id, mode: order.mode, prayer: order.prayer, at: order.at, end: order.end, award: order.award,
    tracks: Object.fromEntries(Object.entries(order.tracks).map(([id, t]) => [id, {
      accepted: t.accepted, markers: t.seen.length, steps: t.steps, walked: t.walked, phase: t.phase,
      resumed: t.resumed, paused: t.paused, suspended: t.suspended, abandoned: t.abandoned, outcome: t.outcome,
    }])),
  })), sources: territory.sites.length / 2,
    terrain: createHash("sha256").update(territory.data.tiles).digest("hex") };
}

function compose(game, source, founder, actions) {
  const { world } = game;
  const api = world.guidance.prayerWorkshop;
  const target = world.state.resources[source].cell;
  const ask = api.prayers().find(({ open }) => open.facts.need === "water" &&
    world.state.people.some((person) => person.id === open.actor && !person.death && person.pos !== target))?.open;
  const recipient = world.state.people.find((person) => person.id === (ask?.actor ?? founder) && !person.death &&
    person.pos !== target) ?? world.state.people.find((person) => !person.death && person.pos !== target);
  if (!recipient) return;
  const settings = { destination: target };
  const id = api.create(recipient.id, "sign", settings, ask?.id ?? null, "comparaison-signe");
  actions.push({ minute: cycle, intervention: id, mode: "sign", actor: recipient.id, prayer: ask?.id ?? null });
}

function afterStep(game, actions) {
  const { world, territory } = game;
  const elapsed = world.divine.elapsed;
  if (elapsed < cycle * 2 || elapsed % 15 || night(world.state.time)) return;
  const api = world.guidance.prayerWorkshop;
  for (const { open } of api.prayers()) {
    const { actor, id: prayer } = open;
    const person = world.state.people.find(({ id }) => id === actor);
    const need = open.facts.need;
    const landmark = api.landmarks(actor)[0];
    const site = landmark && territory.sites.filter(({ id, type }) => type === (need === "water" ? "spring" : "shrub") &&
      !Object.hasOwn(person.memory.places, id))
      .toSorted((a, b) => distance(a.cell, landmark.cell) - distance(b.cell, landmark.cell))[0];
    const direction = site && site.cell % territory.W < landmark.cell % territory.W ? "O" : "E";
    const choices = [
      ["vision", { landmark: landmark?.id, direction, hours: 1 }, Boolean(landmark) && world.divine.power().available >= 5],
      ["gift", { need, amount: 10 }, api.limits(actor, "gift", need).max >= 10],
      ["exaltation", { capacity: "speed", intensity: 20, hours: 1 }, world.divine.power().available >= 4],
    ];
    const choice = choices.find(([mode, , valid]) => valid && !actions.some((entry) => entry.mode === mode));
    if (choice) {
      const [mode, settings] = choice;
      const id = api.create(actor, mode, settings, prayer, "comparaison-" + mode);
      actions.push({ minute: elapsed, intervention: id, mode, actor, prayer, settings });
    }
  }
}

for (const seed of seeds) {
  for (const [profile, app, intervention] of [
    ["r01", previous, false], ["density", density, false], ["r02", edition, false], ["r02-guided", edition, true],
  ]) {
    console.log(JSON.stringify({ profile, ...trajectory(seed, intervention, { edition: app, compose, afterStep, measure }) }));
  }
}
