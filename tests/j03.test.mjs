import test from "node:test";
import assert from "node:assert/strict";
import { cycle, renewalKey } from "../preview/j02/economy.mjs";
import { createLedger } from "../preview/j02/ledger.mjs";
import { mechanics } from "../preview/j02/mechanics.mjs";
import { neighbors, distance } from "../preview/mp05-dev/ecology.mjs";
import { generateGuidedTerritory, maxAttempts } from "../preview/j01/territory.mjs";
import { guidance } from "../preview/j03/guidance.mjs";
import { J03 } from "../preview/j03/profile.mjs";
import { natural, night } from "../preview/j03/rest.mjs";
import { receiptChance } from "../preview/j03/interventions.mjs";
import { categories } from "../preview/j03/knowledge.mjs";
import { birth, prepare, restore, snapshot } from "../preview/j03/story.mjs";
import { gameFor, seeds, trajectory } from "./j03-viability.mjs";

const step = (world, n = 1) => { while (n-- > 0) world.step(); };
const until = (world, condition, limit = cycle) => {
  for (let n = 0; n < limit && !condition(); n++) world.step();
  assert.ok(condition(), "événement attendu dans la fenêtre");
};
const places = (world) => world.guidance.objects().filter(({ type }) => type === "rest");
const personData = (world, person) => world.autonomy.guidance.people[person.id];
const exactReload = (game) => {
  const raw = snapshot(game);
  assert.equal(snapshot(restore(raw)), raw);
  return raw;
};
function deterministicSleeper(seed = 2) {
  const game = gameFor(seed);
  const { world } = game;
  step(world, J03.night - world.state.time - 1);
  const person = world.state.people[0];
  Object.assign(person.body, { energy: 55, water: 95, food: 95 });
  until(world, () => personData(world, person).sleep?.place);
  return { game, world, person, place: places(world).find(({ id }) => id === personData(world, person).sleep.place) };
}

test("T01 · placement reproductible, territoire accessible, profil de stocks et douze évolutions J02", () => {
  const remote = new Set();
  for (const seed of seeds) {
    const { territory, world } = gameFor(seed);
    assert.deepEqual(territory.data, gameFor(seed).territory.data);
    assert.equal(world.state.people.length, 6);
    assert.equal(places(world).length, 0);
    assert.equal(Object.keys(world.divine.projects()).length, 12);
    assert.equal(new Set(territory.data.locations).size, 6);
    assert.deepEqual(world.guidance.objects().map(({ type }) => type), ["spring", "spring", "shrub", "shrub", "tree", "tree"]);
    assert.ok(territory.sites.every(({ cell }) => territory.passable(cell)));
    for (const { cell } of territory.trees) {
      assert.equal(territory.passable(cell), false);
      assert.ok(neighbors(cell).some((near) => territory.passable(near) && world.visibleCells(near).has(cell)));
    }
    if (territory.sites.some(({ cell }) => distance(cell, territory.data.sanctuary) > J03.openingRadius)) remote.add(seed);
  }
  assert.ok(remote.size >= 8);
  let attempts = 0;
  assert.throws(() => generateGuidedTerritory(1, mechanics, guidance, J03, () => { attempts++; return null; }),
    /Aucun territoire viable/);
  assert.equal(attempts, maxAttempts);

});

const command = (ledger, key, action, amount = null) => ledger.command({ key, action, amount });
const consumeWater = (ledger, source, at, event, emitRecognition) => ledger.consume({
  source, actor: "habitant", at, event, harvest: null, before: 30, received: 40, grant: null,
}, emitRecognition);

test("R02 T04 · une portion naturelle par site et par jour, mêmes plafonds et effets", () => {
  const { territory } = gameFor(6);
  const start = 360;
  const ledger = createLedger(territory, start);
  let event = 0;
  for (const site of territory.sites) {
    const source = ledger.sources[site.id];
    const spring = source.type === "spring";
    assert.equal(source.rule.renewalAmount, 1);
    assert.equal(source.rule.renewalMinutes, 1440);
    assert.equal(source.rule.maxStock, spring ? 6 : 12);
    assert.deepEqual(source.rule.effects, spring ? { water: 40 } : { food: 20 });
    for (let n = 0; n < 2; n++) {
      if (spring) consumeWater(ledger, source.id, start, ++event);
      else ledger.harvest({ source: source.id, event: ++event });
    }
  }
  ledger.advance(start + cycle - 1);
  for (const source of Object.values(ledger.sources)) assert.equal(source.stock, source.rule.maxStock - 2);
  ledger.advance(start + cycle);
  for (const source of Object.values(ledger.sources)) {
    assert.equal(source.stock, source.rule.maxStock - 1);
    assert.equal(source.nextRenewal, start + 2 * cycle);
  }
  ledger.advance(start + 3 * cycle);
  for (const source of Object.values(ledger.sources)) assert.equal(source.stock, source.rule.maxStock);
  assert.equal(ledger.recognitions.length, 0);
  assert.ok(territory.trees.every(({ id }) => !Object.hasOwn(ledger.sources, id)));
});

test("R02 T05 · rendement 2, 3 et 4 par jour, niveaux indépendants sur source et buisson", () => {
  for (const id of ["source-1", "arbuste-1"]) {
    const { territory, world } = gameFor(6);
    const ledger = createLedger(territory, 0);
    assert.equal(world.divine.power().total, 100);
    ledger.recognitions.push(...Array.from({ length: 10 }, () => ({})));
    assert.throws(() => command(ledger, renewalKey(id, 3), "allocate", 60), /inconnue/);
    for (let level = 1; level <= 3; level++) {
      const key = renewalKey(id, level);
      command(ledger, key, "allocate", 60);
      ledger.advance(level * cycle);
      assert.equal(ledger.sources[id].rule.renewalAmount, level);
      command(ledger, key, "activate");
      assert.equal(ledger.sources[id].rule.renewalAmount, level + 1);
      assert.deepEqual(ledger.balance(), { total: 110, invested: 0, held: 25 * level, available: 110 - 25 * level });
    }
    command(ledger, renewalKey(id, 1), "deactivate");
    assert.equal(ledger.sources[id].rule.renewalAmount, 3);
    assert.equal(ledger.projects[renewalKey(id, 3)].active, true);
    command(ledger, renewalKey(id, 1), "activate");
    assert.equal(ledger.sources[id].rule.renewalAmount, 4);
    assert.equal(ledger.projects[renewalKey(id, 1)].allocation, 0);
    command(ledger, renewalKey(id, 1), "deactivate");
    command(ledger, renewalKey(id, 4), "allocate", 60);
    ledger.advance(4 * cycle);
    command(ledger, renewalKey(id, 4), "activate");
    assert.equal(ledger.sources[id].rule.renewalAmount, 4);
  }
});

test("R02 T06 · crédit journalier, maintien et reconnaissance après utilisation du supplément", () => {
  const { territory } = gameFor(6);
  const ledger = createLedger(territory, 0);
  const id = "source-1";
  const key = renewalKey(id, 1);
  const source = ledger.sources[id];
  for (let event = 1; event <= source.rule.maxStock; event++) consumeWater(ledger, id, 0, event);
  command(ledger, key, "allocate", 40);
  ledger.advance(cycle / 2);
  command(ledger, key, "allocate", 80);
  ledger.advance(cycle - 1);
  assert.equal(source.stock, 0);
  assert.equal(ledger.projects[key].progress, 0);
  assert.throws(() => command(ledger, key, "activate"), /acquise/);
  ledger.advance(cycle);
  assert.equal(source.stock, 1);
  assert.equal(ledger.projects[key].progress, 60 * cycle);
  command(ledger, key, "activate");
  assert.deepEqual(ledger.balance(), { total: 100, invested: 0, held: 25, available: 75 });
  assert.throws(() => command(ledger, renewalKey(id, 2), "allocate", 76), /impossible/);
  assert.equal(Object.hasOwn(ledger.projects, renewalKey(id, 2)), false);
  consumeWater(ledger, id, cycle, 7);
  ledger.advance(2 * cycle);
  assert.equal(source.stock, 2);
  assert.equal(ledger.recognitions.length, 0);
  consumeWater(ledger, id, 2 * cycle, 8);
  source.stock--; // The live engine commits the stock before invoking the ledger.
  const proof = consumeWater(ledger, id, 2 * cycle, 9, () => 10);
  assert.deepEqual(proof.ration, { at: 2 * cycle, source: id, causes: ["renewal"] });
  assert.equal(proof.extra, 0);
  assert.equal(proof.received, 40);
  assert.throws(() => consumeWater(ledger, id, 2 * cycle, 9), /déjà/);
  assert.deepEqual(ledger.balance(), { total: 101, invested: 0, held: 25, available: 76 });
  command(ledger, key, "deactivate");
  assert.equal(command(ledger, key, "deactivate"), false);
  assert.equal(ledger.balance().available, 101);
  ledger.advance(3 * cycle);
  assert.equal(source.stock, 1);
  command(ledger, key, "activate");
  assert.equal(ledger.balance().held, 25);
  assert.equal(ledger.projects[key].progress, 60 * cycle);
});

test("T02 · individualité stable et découverte par perception individuelle", () => {
  const { world, territory } = gameFor(9);
  const repeat = gameFor(9).world;
  const person = world.state.people[0];
  assert.deepEqual(world.guidance.profile(person), repeat.guidance.profile(repeat.state.people[0]));
  const profile = world.guidance.profile(person);
  assert.equal(Object.keys(profile).length, 7);
  assert.equal(profile.traits.length, 5);
  assert.equal(Object.keys(categories).length, 10);
  assert.equal(profile.spirituality.faith, 80);
  assert.ok(world.state.people.some((member) => world.guidance.profile(member).spirituality.receptivity !== 80));
  assert.deepEqual(profile.skills, []);
  const tree = territory.trees[0];
  person.pos = neighbors(tree.cell).find((cell) => territory.passable(cell));
  const others = world.state.people.slice(1).filter((other) => !world.visibleCells(other.pos).has(tree.cell));
  assert.ok(others.length);
  step(world);
  const learned = personData(world, person).knowledge[tree.id + "/material"];
  assert.equal(learned.value, "Bois");
  assert.equal(learned.status, "confirmed");
  assert.equal(learned.source, "observation");
  assert.ok(others.every((other) => !personData(world, other).knowledge[tree.id + "/material"]));
  assert.deepEqual(world.guidance.profile(person).skills, []);
});

test("T02 · une conversation réelle transmet un seul fait et une observation le confirme", () => {
  const { territory, world } = gameFor(9);
  const [speaker, receiver] = world.state.people;
  const tree = territory.trees[0];
  speaker.pos = neighbors(tree.cell).find((cell) => territory.passable(cell));
  step(world);
  const cell = territory.data.sanctuary;
  speaker.pos = receiver.pos = cell;
  step(world);
  const proposal = { kind: "communication", peer: receiver.id, cell, key: "communication:" + receiver.id,
    motive: "transmettre une propriété observée" };
  const id = world.autonomy.events.find(({ actor, type }) => actor === speaker.id && type === "decision").id;
  speaker.intention = { task: "social", need: "company", target: receiver.id, cell, score: 100,
    evidence: { knowledge: "personne perçue", social: proposal }, cause: proposal.motive, status: "active",
    at: world.state.time, event: id, from: cell, travelled: 0, distance: 0,
    socialEpisode: null, action: { phase: "social", elapsed: 0 } };
  speaker.nextDecision = world.state.time + 5;
  step(world);
  const episode = speaker.intention.socialEpisode;
  assert.ok(episode);
  receiver.intention = { ...speaker.intention, target: speaker.id, event: episode, action: { phase: "social", elapsed: 0 },
    evidence: { knowledge: "sollicitation entendue", social: { kind: "communication", peer: speaker.id,
      cell, key: "answer:" + episode, motive: "répondre", episode, answer: "accepted" } } };
  receiver.nextDecision = world.state.time + 5;
  until(world, () => world.autonomy.events.some((event) => event.type === "property-transmitted" && event.actor === receiver.id), 5);
  const remembered = Object.values(personData(world, receiver).knowledge)
    .filter((fact) => fact.subject === tree.id);
  assert.equal(remembered.length, 1);
  assert.equal(remembered[0].status, "reported");
  receiver.pos = neighbors(tree.cell).find((near) => territory.passable(near));
  step(world);
  assert.equal(personData(world, receiver).knowledge[tree.id + "/" + remembered[0].property].status, "confirmed");
  assert.equal(world.divine.recognitions().length, 0);
});

test("T03 · nuit, sommeil, récupération et réveil à l’urgence sur la même horloge", () => {
  const { world, person, place } = deterministicSleeper();
  assert.equal(night(world.state.time), true);
  assert.ok(place.active);
  const energy = person.body.energy;
  step(world, 10);
  assert.ok(person.body.energy > energy + 1);
  const at = world.state.time;
  person.body.water = J03.critical;
  step(world);
  assert.equal(world.state.time, at + 1);
  assert.equal(personData(world, person).sleep, null);
  assert.equal(person.lastIntention.outcome, "Réveil pour un besoin vital");
  assert.equal(person.intention.need, "water");
  assert.equal(world.guidance.night(), true);
});

test("T04 · repos de secours, partage sans doublon et récupération indépendante", () => {
  const emergency = gameFor(1).world;
  const sick = emergency.state.people[0];
  sick.body.energy = 1;
  until(emergency, () => personData(emergency, sick).sleep, 30);
  assert.equal(personData(emergency, sick).sleep.place, null);
  assert.equal(places(emergency).length, 0);

  const { game, world, person, place } = deterministicSleeper();
  const other = world.state.people.find((member) => member !== person && !personData(world, member).sleep);
  if (other) other.pos = place.cell;
  const key = place.id;
  world.divine.command(key + "/recovery", "allocate", 40);
  world.divine.command(key + "/reception", "allocate", 50);
  step(world, 2 * cycle);
  world.divine.command(key + "/recovery", "activate");
  assert.equal(world.guidance.estimates(place).effective, natural(game.territory, place.cell) + 6);
  assert.equal(world.guidance.estimates(place).reception, 0);
  world.divine.command(key + "/reception", "activate");
  world.divine.command(key + "/recovery", "deactivate");
  assert.equal(world.guidance.estimates(place).effective, natural(game.territory, place.cell));
  assert.equal(world.guidance.estimates(place).reception, 20);
  assert.equal(places(world).filter(({ cell }) => cell === place.cell).length, 1);
  exactReload(game);
});

test("T04 · deux habitants entrent réellement en sommeil au même lieu", () => {
  const { world, territory } = gameFor(6);
  step(world, J03.night - world.state.time - 1);
  const cell = [...territory.data.tiles].findIndex((_, at) => territory.passable(at) && natural(territory, at) === 16);
  assert.ok(cell >= 0);
  const pair = world.state.people.slice(0, 2);
  for (const person of pair) {
    person.pos = cell;
    Object.assign(person.body, { energy: 55, water: 95, food: 95 });
    person.memory.visited[cell] = { at: world.state.time };
  }
  until(world, () => pair.every((person) => personData(world, person).sleep?.place === "repos:" + cell), 20);
  assert.equal(places(world).filter((place) => place.cell === cell).length, 1);
});

test("T04 · le support invalidé conserve l’histoire et libère une fois le maintien", () => {
  const group = prepare({ seed: 2 });
  const base = group.territory;
  let blocked = null;
  const territory = { ...base, passable: (cell) => cell !== blocked && base.passable(cell) };
  const game = birth({ ...group, territory });
  const { world } = game;
  until(world, () => places(world).length > 0);
  const place = places(world)[0];
  const key = place.id + "/recovery";
  world.divine.command(key, "allocate", 40);
  step(world, 2 * cycle);
  world.divine.command(key, "activate");
  assert.equal(world.divine.power().held, 15);
  blocked = place.cell;
  step(world);
  assert.equal(place.active, false);
  assert.equal(world.divine.power().held, 0);
  step(world, 2);
  assert.equal(world.divine.power().held, 0);
  assert.equal(world.autonomy.events.filter(({ type }) => type === "rest-invalidated").length, 1);
  assert.throws(() => world.divine.command(key, "activate"), /indisponible/);
});

test("T05 · rêves et signes réservés jusqu’à la perception, essais uniques et annulation", () => {
  const { game, world, person } = deterministicSleeper();
  const tree = game.territory.trees[0].id;
  const dream = world.guidance.create("dream", tree, "material", person.id);
  assert.throws(() => world.guidance.create("dream", tree, null, person.id), /déjà/);
  assert.throws(() => world.guidance.create("sign", tree, "feu"), /invalide/);
  assert.equal(world.divine.power().held, 10);
  exactReload(game);
  step(world);
  assert.equal(world.divine.power().held, 0);
  assert.equal(world.autonomy.events.filter((event) => event.type === "guidance-attempt" && event.because === dream).length, 1);
  const cancel = world.guidance.create("sign", tree);
  assert.equal(world.divine.power().held, 5);
  assert.equal(world.guidance.cancel(cancel), true);
  assert.equal(world.guidance.cancel(cancel), false);
  assert.equal(world.divine.power().held, 0);
  const awake = gameFor(3);
  const seen = awake.world.state.people[0];
  const target = awake.territory.sites[0];
  seen.pos = target.cell;
  const sign = awake.world.guidance.create("sign", target.id);
  step(awake.world);
  assert.ok(awake.world.autonomy.events.some((event) => event.type === "guidance-attempt" &&
    event.actor === seen.id && event.because === sign));
  assert.ok(awake.world.autonomy.events.filter((event) => event.type === "guidance-attempt").every((event) =>
    awake.world.visibleCells(event.facts.cell).has(target.cell)));
  exactReload(awake);
});

test("T05 · un rêve expire sans sommeil et une attente libère au décès", () => {
  const { world, territory } = gameFor(6);
  const [wakeful, dying] = world.state.people;
  const target = territory.trees[0].id;
  const waiting = world.guidance.create("dream", target, null, wakeful.id);
  const doomed = world.guidance.create("dream", target, null, dying.id);
  dying.body.water = 0;
  dying.body.health = 0.001;
  step(world);
  assert.equal(world.guidance.pending().some(({ id }) => id === doomed), false);
  assert.equal(world.guidance.lastResolution().facts.reason, "Habitant décédé");
  for (let minute = 1; minute < J03.dream.duration; minute++) {
    // This fixture keeps the second person awake by simulating an immediate need.
    wakeful.body.water = J03.critical;
    step(world);
  }
  assert.equal(world.guidance.pending().some(({ id }) => id === waiting), false);
  assert.equal(world.guidance.lastResolution().facts.reason, "Délai écoulé");
  assert.equal(world.divine.power().held, 0);
});

test("T05 · balise acquise au cycle et réactivation manuelle", () => {
  const game = gameFor(1);
  const { world, territory } = game;
  const tree = territory.trees[0];
  const key = world.guidance.create("beacon", tree.id, "material");
  assert.throws(() => world.guidance.create("beacon", tree.id, "material"), /déjà/);
  assert.throws(() => world.divine.command(key, "activate"), /acquise/);
  world.divine.command(key, "allocate", J03.projects.beacon.work);
  step(world, cycle);
  world.divine.command(key, "activate");
  const person = world.state.people[0];

  step(world, 3);
  world.divine.command(key, "deactivate");
  assert.equal(world.divine.power().held, 0);
  world.divine.command(key, "activate");
  assert.equal(world.divine.power().held, 10);
  const dream = world.guidance.create("dream", key.split("/")[0], null, person.id);
  assert.equal(world.guidance.pending().find(({ id }) => id === dream).property, "material");
  exactReload(game);
});

test("T06 · réserves, fractions, preuve causale réelle et déduplication après compaction", () => {
  const game = gameFor(1);
  const { world, territory } = game;
  const person = world.state.people[0];
  const site = territory.sites[0];
  assert.ok(receiptChance(1, world.autonomy.nextEvent, person.id) < personData(world, person).receptivity);
  person.pos = site.cell;
  person.body.water = 34;
  world.guidance.create("sign", site.id, "hydration");
  world.divine.command("source-1/capacity", "allocate", 90);
  assert.throws(() => world.guidance.create("dream", site.id, null, person.id), /insuffisante/);
  assert.deepEqual(world.divine.power(), { total: 100, invested: 90, held: 5, available: 5 });
  step(world);
  assert.equal(world.divine.recognitions().length, 0);
  world.divine.command("source-1/capacity", "allocate", 40);
  step(world, 12);
  assert.equal(world.divine.projects()["source-1/capacity"].pending, 90 + 40 * 12);
  const [proof] = world.divine.recognitions();
  assert.equal(proof.property, "hydration");
  assert.equal(world.divine.faith(person.id), 82);
  step(world, cycle);
  const reopened = restore(exactReload(game));
  assert.ok(reopened.world.divine.recognitions().find(({ key }) => key === proof.key));
  reopened.world.guidance.create("sign", site.id, "hydration");
  step(reopened.world, 60);
  assert.equal(reopened.world.divine.recognitions().filter(({ key }) => key === proof.key).length, 1);
});

test("T07 · sauvegarde exacte avec sommeil et intervention et validation J03", () => {
  const { game, world, place, person } = deterministicSleeper();
  world.guidance.create("dream", place.id, "quality", person.id);
  world.divine.command(place.id + "/recovery", "allocate", 39);
  const raw = exactReload(game);
  const run = restore(raw);
  step(world, 80);
  step(run.world, 80);
  assert.equal(snapshot(run), snapshot(game));
  assert.throws(() => restore(raw.replace("microcosme.j03.r02", "microcosme.j03")), /J03/);
  assert.throws(() => restore(raw.replace("microcosme.j03.r02", "microcosme.j02")), /J03/);
  for (const corrupt of [
    (state) => { Object.values(state.guidance.orders)[0].until++; },
    (state) => { state.guidance.places[place.id].cell++; },
    (state) => { state.divine.projects[place.id + "/recovery"].allocation = 99; },
    (state) => { state.guidance.people[person.id].sleep.extra = 50; },
    (state) => { state.resources["source-1"].nextRenewal++; },
  ]) {
    const broken = JSON.parse(raw);
    corrupt(broken.game.simulation.autonomy);
    assert.throws(() => restore(JSON.stringify(broken)), /invalide/);
  }
});

test("R02 T07 · reprise exacte des niveaux de production et rejet des niveaux falsifiés", () => {
  const game = gameFor(1);
  const { world } = game;
  const key = renewalKey("source-1", 1);
  const next = renewalKey("source-1", 2);
  world.divine.command(key, "allocate", 60);
  step(world, cycle);
  world.divine.command(key, "activate");
  world.divine.command(next, "allocate", 60);
  step(world, 20);
  const raw = exactReload(game);
  const resumed = restore(raw);
  step(resumed.world, 40);
  step(world, 40);
  assert.equal(snapshot(resumed), snapshot(game));
  for (const corrupt of [
    ({ projects }) => { projects[next].active = true; },
    ({ projects }) => { projects[renewalKey("source-1", 3)] = projects[next]; },
    ({ audit }) => { audit.find(({ key }) => key === next).key = renewalKey("source-1", 3); },
  ]) {
    const broken = JSON.parse(raw);
    corrupt(broken.game.simulation.autonomy.divine);
    assert.throws(() => restore(JSON.stringify(broken)), /invalide|Évolution inconnue/);
  }
});

test("R02 T07 · douze graines, deux trajectoires, bilans et reprise exacte", { timeout: 240_000 }, () => {
  for (const seed of seeds) for (const intervention of [false, true]) {
    const result = trajectory(seed, intervention);
    assert.equal(result.restored, true, JSON.stringify(result));
    assert.equal(result.at48, 6 - result.deaths.filter(({ minute }) => minute <= 2 * cycle).length);
    assert.equal(result.at7, 6 - result.deaths.length);
    assert.ok(result.deaths.every(({ causes }) => Object.values(causes).some((damage) => damage > 0)));
    assert.ok(Object.values(result.production).flat().every(({ rate, actual }) => actual >= 0 && actual <= rate));
    assert.equal(result.proofs.length, result.recognition);
    assert.ok(result.proofs.every(Boolean));
    if (!intervention) assert.equal(result.recognition, 0);
  }
});
