import test from "node:test";
import assert from "node:assert/strict";
import { minuteSchedule } from "../preview/mp06-dev/clock.mjs";
import { O01 } from "../preview/mp06-dev/profile.mjs";
import { generateDivineTerritory, maxAttempts, openDivineTerritory } from "../preview/j01/territory.mjs";
import { snapshot as snapshotJ01, prepare as prepareJ01, birth as birthJ01 } from "../preview/j01/story.mjs";
import { branches, cycle, projectsFor } from "../preview/j02/economy.mjs";
import { restore, snapshot } from "../preview/j02/story.mjs";
import { createLedger } from "../preview/j02/ledger.mjs";
import { openPrayers } from "../preview/j02/prayers.mjs";
import { gameFor, seeds, trajectory } from "./j02-viability.mjs";

const step = (world, n) => { for (let i = 0; i < n; i++) world.step(); };
const totals = (world, available, invested, held, total = 100) =>
  assert.deepEqual(world.divine.power(), { total, invested, held, available });

test("T01 · six fondateurs, quatre sites distribués et génération bornée sur douze graines", () => {
  for (const seed of seeds) {
    const { territory, world } = gameFor(seed);
    assert.deepEqual(openDivineTerritory(territory.data).data, territory.data);
    assert.equal(new Set(world.state.people.map(({ pos }) => pos)).size, 6);
    assert.deepEqual(territory.sites.map(({ type }) => type), ["spring", "spring", "shrub", "shrub"]);
    assert.equal(new Set(territory.sites.map(({ cell }) => cell)).size, 4);
    assert.ok(territory.sites.every(({ cell }) => territory.passable(cell)));
    step(world, 1);
    for (const person of world.state.people) {
      for (const type of ["spring", "shrub"]) assert.ok(Object.values(person.memory.places).some((place) => place.type === type));
    }
  }
  let attempts = 0;
  assert.throws(() => generateDivineTerritory(1, undefined, () => { attempts++; return null; }), /Aucun territoire viable/);
  assert.equal(attempts, maxAttempts);
});

test("T02 · 48 heures d’autonomie et sept jours avec l’activation à J+1", () => {
  for (const seed of seeds) {
    const natural = trajectory(seed, false, false, true);
    const evolved = trajectory(seed, true, false, true);
    assert.equal(natural.at48, 6, "autonomie · " + seed);
    assert.equal(evolved.at7, 6, "intervention · " + seed);
    assert.equal(natural.gains.length, 0);
    assert.ok(evolved.gains.length > 0, "une ration supplémentaire réellement consommée · " + seed);
    assert.ok(evolved.gains.every((proof) => proof.minute > cycle && proof.ration.causes.includes("renewal")));
    assert.ok(Object.values(evolved.discoveries).every((count) => count === 6));
    assert.ok(Object.values(evolved.visits).every((count) => count > 0));
    assert.deepEqual(natural.samples[1].people, evolved.samples[1].people);
    assert.ok(evolved.samples.some(({ stocks }, index) => stocks.some(({ stock }, i) =>
      stock !== natural.samples[index].stocks[i].stock)));
  }
});

test("T02 · une route vitale accessible reste stable sur la graine du décès reproduit", () => {
  const { world } = gameFor(10);
  world.divine.command("arbuste-1/renewal", "allocate", 60);
  step(world, cycle);
  world.divine.command("arbuste-1/renewal", "activate");
  step(world, 6 * cycle + 360);
  const actor = world.state.people.find(({ name }) => name === "Éloïse");
  assert.ok(world.state.people.every(({ death }) => death === null));
  assert.ok(actor.body.health > 1);
});

test("T03 · foi, difficulté réelle, seuil, clôture, décès et nouvel épisode à six heures", () => {
  const { world } = gameFor(6);
  assert.ok(world.state.people.every(({ id }) => world.divine.faith(id) === 80));
  step(world, 2 * cycle);
  assert.ok(world.divine.prayers().some(({ close }) => close?.facts.reason === "satisfied"));
  assert.ok(world.state.people.every(({ id }) => world.divine.faith(id) === 80));
  totals(world, 100, 0, 0);

  const person = { id: "habitant", body: { food: 45.01, energy: 90, water: 85 } };
  const state = { time: 1, actors: [person], divine: { prayers: [] } };
  let id = 100;
  const prayers = openPrayers(state, (event) => ({ id: ++id, at: state.time, ...event }));
  prayers.settle();
  assert.equal(state.divine.prayers.length, 0);
  person.body.food = 45;
  prayers.settle();
  prayers.settle();
  assert.equal(state.divine.prayers.length, 1);
  person.body.food = 70;
  state.time = 2;
  prayers.settle();
  assert.equal(state.divine.prayers[0].close.facts.reason, "satisfied");
  person.body.food = 44;
  state.time = 361;
  prayers.settle();
  assert.equal(state.divine.prayers.length, 1);
  person.body.food = 76;
  state.time = 362;
  prayers.finished(person, { id: 33, target: "arbuste-1", facts: {
    task: "eat", need: "food", status: "failed", outcome: "Portion indisponible",
  } });
  prayers.settle();
  assert.equal(state.divine.prayers[1].open.because, 33);
  prayers.settle();
  assert.equal(state.divine.prayers[1].close, null);
  person.death = { event: 88 };
  state.time++;
  prayers.settle();
  assert.equal(state.divine.prayers[1].close.facts.resolution, 88);
  assert.equal(state.divine.prayers[1].close.facts.reason, "death");
});

test("T04 · effet réellement reçu, preuve unique et ration récoltée avant désactivation", () => {
  const domain = generateDivineTerritory(2);
  const ledger = createLedger(domain, 0);
  const allocate = (key, amount) => ledger.command({ key, action: "allocate", amount });
  const switchEffect = (key, active) => ledger.command({ key, action: active ? "activate" : "deactivate", amount: null });
  const drink = (before, received, event, grant = null) =>
    ledger.consume({ actor: "témoin", source: "source-1", event, at: cycle, harvest: null, before, received, grant });
  assert.equal(drink(50, 40, 1), null);
  allocate("source-1/effect", 50);
  allocate("arbuste-1/effect", 50);
  ledger.advance(cycle);
  switchEffect("source-1/effect", true);
  switchEffect("arbuste-1/effect", true);
  assert.equal(drink(60, 40, 2), null);
  assert.equal(drink(56, 44, 3), null);
  assert.equal(drink(55, 45, 4, 5).extra, 5);
  assert.throws(() => drink(100, 0, 6, 7), /sans bénéfice/);

  ledger.harvest({ source: "arbuste-1", event: 11 });
  switchEffect("arbuste-1/effect", false);
  assert.deepEqual(ledger.effects("arbuste-1", 11), { food: 30 });
  const eaten = { actor: "témoin", source: "arbuste-1", event: 12, at: cycle, harvest: 11,
    before: 50, received: 30, grant: 13 };
  assert.equal(ledger.consume(eaten).extra, 10);
  assert.throws(() => ledger.consume(eaten), /déjà traitée/);
  assert.equal(ledger.recognitions.length, 2);

  const stocked = createLedger(domain, 0);
  const evolve = (branch, action, amount = null) =>
    stocked.command({ key: "source-1/" + branch, action, amount });
  evolve("capacity", "allocate", 40);
  evolve("renewal", "allocate", 60);
  stocked.advance(cycle);
  evolve("capacity", "activate");
  evolve("renewal", "activate");
  evolve("effect", "allocate", 50);
  stocked.advance(2 * cycle);
  evolve("effect", "activate");
  const use = (event, before, received, grant = null) =>
    stocked.consume({ actor: "témoin", source: "source-1", event, at: 2 * cycle, harvest: null, before, received, grant });
  for (let event = 1; event <= 6; event++) assert.equal(use(event, 60, 40), null);
  assert.equal(use(7, 100, 0), null, "une ration divine sans bénéfice ne donne aucun gain");
  const cumulative = use(8, 40, 60, 9);
  assert.deepEqual(cumulative.ration.causes, ["capacity", "renewal"]);
  assert.equal(cumulative.extra, 20);
  assert.equal(stocked.recognitions.length, 1, "une consommation, trois effets, un seul gain");
  evolve("capacity", "deactivate");
  evolve("renewal", "deactivate");
  evolve("effect", "deactivate");
  assert.deepEqual(use(10, 50, 40, 11).ration.causes, ["capacity"]);

  const { world } = gameFor(3);
  world.divine.command("arbuste-1/effect", "allocate", 50);
  step(world, cycle);
  world.divine.command("arbuste-1/effect", "activate");
  step(world, 6 * cycle);
  assert.ok(world.divine.recognitions().length >= 10);
  const counts = new Map();
  for (const proof of world.divine.recognitions()) counts.set(proof.actor, (counts.get(proof.actor) ?? 0) + 1);
  for (const actor of world.state.people) assert.equal(world.divine.faith(actor.id),
    Math.min(100, 80 + 2 * (counts.get(actor.id) ?? 0)));
  const richest = [...counts].sort((a, b) => b[1] - a[1])[0];
  assert.ok(richest[1] >= 10, "plafond atteint par consommation réelle");
  assert.equal(world.divine.faith(richest[0]), 100);
});

test("T05 · crédits exacts, réallocation, maintien, pause et équivalence x1/x10", () => {
  const { world } = gameFor(1);
  const r = "arbuste-1/renewal", c = "source-1/capacity", f = "source-1/effect";
  world.divine.command(r, "allocate", 60);
  world.divine.command(c, "allocate", 40);
  totals(world, 0, 100, 0);
  step(world, 1);
  world.divine.command(c, "allocate", 39);
  world.divine.command(f, "allocate", 1);
  step(world, 719);
  world.divine.command(r, "allocate", 0);
  step(world, 719);
  assert.equal(world.divine.projects()[r].progress, 0);
  assert.equal(world.divine.projects()[r].pending, 43200);
  step(world, 1);
  assert.equal(world.divine.projects()[r].progress / cycle, 30);
  assert.equal(world.divine.projects()[c].progress, 39 * cycle + 1);
  assert.equal(world.divine.projects()[f].progress, 1439);
  world.divine.command(r, "allocate", 60);
  step(world, cycle);
  assert.equal(world.divine.projects()[r].progress / cycle, 60);
  assert.equal(world.divine.projects()[c].progress / cycle, 40);
  totals(world, 99, 1, 0);
  world.divine.command(f, "allocate", 95);
  assert.throws(() => world.divine.command(r, "activate"), /insuffisante/);
  world.divine.command(f, "allocate", 0);
  world.divine.command(r, "activate");
  totals(world, 75, 0, 25);
  world.divine.command(r, "deactivate");
  totals(world, 100, 0, 0);
  world.divine.command(r, "activate");
  totals(world, 75, 0, 25);

  function timed(speed) {
    const game = gameFor(6);
    const simulation = game.world;
    const interval = O01.stepMs / speed;
    let scheduler = minuteSchedule(interval, 0);
    simulation.divine.command(r, "allocate", 60);
    for (let minute = 1; minute <= 2 * cycle; minute++) {
      if (minute === 78) {
        const saved = snapshot(game);
        const remaining = scheduler.remaining((minute - 1) * interval);
        scheduler = minuteSchedule(interval, 12000 + (minute - 1) * interval, remaining);
        assert.equal(snapshot(game), saved);
      }
      step(simulation, scheduler.due(minute * interval + (minute >= 78 ? 12000 : 0)));
      if (minute === cycle) simulation.divine.command(r, "activate");
    }
    return snapshot(game);
  }
  assert.equal(timed(1), timed(10));
});

test("T06 · douze évolutions, échéance, rations d’excédent, effet de l’eau et réservations", () => {
  const domain = generateDivineTerritory(1);
  const ledger = createLedger(domain, 0);
  const keys = Object.keys(projectsFor(domain.sites));
  assert.equal(keys.length, 12);
  for (const [site, expected] of [["source-1", [10, 2, 60]], ["arbuste-1", [20, 4, 30]]]) {
    const source = ledger.sources[site];
    const siteKeys = keys.filter((key) => key.startsWith(site + "/"));
    for (const key of siteKeys) {
      ledger.command({ key, action: "allocate", amount: branches[key.split("/")[1]].work });
      const current = source.nextRenewal;
      ledger.advance(current + 2 * cycle);
      const old = { ...source };
      ledger.command({ key, action: "activate", amount: null });
      assert.equal(source.stock, old.stock);
      assert.equal(source.nextRenewal, old.nextRenewal);
    }
    assert.deepEqual([source.rule.maxStock, source.rule.renewalAmount, Object.values(source.rule.effects)[0]], expected);
    assert.deepEqual(ledger.sources[site === "source-1" ? "source-2" : "arbuste-2"].rule,
      ledger.natural[site === "source-1" ? "source-2" : "arbuste-2"]);
    const next = source.nextRenewal;
    ledger.advance(next + 3000);
    assert.equal(source.stock, expected[0]);
    ledger.command({ key: site + "/capacity", action: "deactivate", amount: null });
    assert.ok(source.stock > source.rule.maxStock);
    ledger.advance(source.nextRenewal);
    assert.equal(source.stock, expected[0]);
    for (const key of siteKeys.slice(1)) ledger.command({ key, action: "deactivate", amount: null });
  }
  const game = gameFor(5);
  const { world } = game;
  const key = "source-1/effect";
  world.divine.command(key, "allocate", 50);
  step(world, cycle);
  const source = world.state.resources["source-1"];
  let person;
  for (let tick = 0; tick < cycle && !person; tick++) {
    step(world, 1);
    person = world.state.people.find((actor) => actor.intention?.target === source.id &&
      actor.intention.action?.phase === "consume" && actor.body.water < 54);
  }
  assert.ok(person);
  const original = person.intention.event;
  const reserved = { ...source.reservations };
  world.divine.command(key, "activate");
  assert.deepEqual(source.reservations, reserved);
  assert.equal(person.intention.event, original);
  step(world, source.rule.duration);
  const proof = world.divine.recognitions().find(({ actor, source: id }) => actor === person.id && id === source.id);
  assert.ok(proof?.extra > 5);
});

test("T07 · restauration exacte, registre compacté et rejets ciblés", () => {
  const game = gameFor(3);
  const { world } = game;
  const cap = "arbuste-1/capacity", regen = "arbuste-1/renewal", effect = "arbuste-2/effect";
  world.divine.command(cap, "allocate", 40);
  world.divine.command(regen, "allocate", 60);
  step(world, cycle);
  world.divine.command(cap, "activate");
  world.divine.command(regen, "activate");
  step(world, 2 * cycle);
  world.divine.command(effect, "allocate", 11);
  const source = world.state.resources["arbuste-1"];
  for (let i = 0; i < 2 * cycle; i++) {
    if (source.stock > 12 && world.state.people.some(({ portion }) => portion) &&
      world.divine.prayers().some(({ close }) => !close) && world.divine.recognitions().length &&
      world.divine.projects()[effect].pending % cycle !== 0) break;
    step(world, 1);
  }
  assert.ok(source.stock > 12 && world.state.people.some(({ portion }) => portion));
  assert.ok(world.divine.prayers().some(({ close }) => !close));
  const pending = world.divine.projects()[effect].pending;
  assert.ok(pending % cycle !== 0);
  world.divine.command(cap, "deactivate");
  assert.ok(source.stock > source.rule.maxStock);
  assert.ok(world.divine.recognitions()[0].id < world.autonomy.events[0].id);
  const tempo = { speed: 10, paused: true, remaining: 17 };
  const raw = snapshot(game, tempo);
  const copy = restore(raw);
  assert.equal(snapshot(copy), raw);
  step(world, cycle);
  step(copy.world, cycle);
  assert.equal(snapshot(copy), snapshot(game, tempo));

  const changed = (change) => {
    const data = JSON.parse(raw);
    change(data.game.simulation.autonomy);
    return JSON.stringify(data);
  };
  assert.throws(() => restore(changed((s) => { s.divine.projects[effect].pending++; })), /fractions/);
  assert.throws(() => restore(changed((s) => { s.divine.projects[effect].allocation = 101; })), /puissance/);
  assert.throws(() => restore(changed((s) => { s.resources["arbuste-1"].stock++; })), /stocks/);
  assert.throws(() => restore(changed((s) => { s.resources["arbuste-1"].nextRenewal++; })), /échéances/);
  assert.throws(() => restore(changed((s) => { s.resources["arbuste-1"].rule.effects.food = 50; })), /ressources/);
  assert.throws(() => restore(changed((s) => { s.divine.recognitions[0].ration.causes = []; })), /reconnaissances/);
  assert.throws(() => restore(changed((s) => { s.divine.recognitions.push(s.divine.recognitions[0]); })), /reconnaissances/);
  assert.throws(() => restore(changed((s) => { s.actors.find((p) => p.portion).portion.harvest++; })), /portions/);
  assert.throws(() => restore(snapshotJ01(birthJ01(prepareJ01({ seed: 3 })))), /Microcosme J02/);
});
