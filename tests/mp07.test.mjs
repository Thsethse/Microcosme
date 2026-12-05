import test from "node:test";
import assert from "node:assert/strict";
import { initial as legacy, advance, draft, founderIDs } from "./mp05-fixture.mjs";
import { snapshot as legacySnapshot } from "../preview/mp05-dev/story.mjs";
import { choose } from "../preview/mp05-dev/cognition.mjs";
import { visibleCells } from "../preview/mp05-dev/ecology.mjs";
import { P01 } from "../preview/mp05-dev/profile.mjs";
import { incarnate, importStory, restore, snapshot } from "../preview/mp07-dev/story.mjs";
import { dispositions, P01S } from "../preview/mp07-dev/profile.mjs";
import { adjust, knownOptions, response, socialCandidate, stability } from "../preview/mp07-dev/cognition.mjs";
import { explain } from "../preview/mp07-dev/observation.mjs";

function start(options, modelage) {
  const events = [];
  const founders = draft(options);
  founders.modelage = modelage;
  const session = incarnate(founders, founderIDs(), (event) => events.push(event));
  return { session, world: session.world, events };
}

function until(world, predicate, limit) {
  for (let n = 0; n <= limit; n++) {
    const found = predicate();
    if (found) return found;
    if (n < limit) world.step();
  }
  assert.fail("Condition non atteinte en " + limit + " minutes");
}

const candidateExtension = { candidates: () => [], adjust, knownOptions, stability };
const balance = { curiosity: 50, sociability: 50, prudence: 50, altruism: 50, perseverance: 50 };
const byType = (events, type) => events.filter((event) => event.type === type);

test("V01 · modelage reproductible, préférences acquises et cinq dispositions utiles à l’arbitrage", () => {
  const customized = { ...balance, curiosity: 15 };
  const { world } = start({ seed: 1984 }, [customized, null, null, null, null, null]);
  const [person, peer] = world.state.people;
  assert.deepEqual(person.social.initial, customized);
  assert.deepEqual(peer.social.initial, dispositions(1984, 1));
  assert.notDeepEqual(dispositions(1984, 1), dispositions(1984, 2));
  assert.deepEqual(dispositions(1984, 1), dispositions(1984, 1));
  assert.deepEqual(person.body, peer.body);

  const high = { ...person, social: { ...person.social, traits: Object.fromEntries(
    Object.keys(balance).map((key) => [key, 100])) } };
  const social = (kind) => ({ kind, peer: peer.id, cell: person.pos, motive: "Fixture de score" });
  assert(socialCandidate(high, social("contact")).score > socialCandidate(person, social("contact")).score);
  assert(socialCandidate(high, social("share")).score > socialCandidate(person, social("share")).score);
  assert(stability(high, {}) > stability(person, {}));
  const options = [{ task: "explore", need: "curiosity", cell: person.pos, score: 50,
    evidence: { unknownEdges: 1 } }, { task: "eat", need: "food", cell: person.pos, score: 50,
    evidence: { knowledge: "transmis, non confirmé" } }];
  high.memory.terrain[person.pos] = { kind: "land" };
  adjust(high, options);
  assert(options[0].score > 50);
  assert(options[1].score < 50);
  delete person.memory.terrain[person.pos];
  advance(world, 500);
  assert(world.state.people.some((actor) => Object.keys(actor.social.preferences.places).length));
});

test("V02 · reconnaissance locale et identité connue seulement après un échange", () => {
  const { world, events } = start({ seed: 1984 });
  const visibility = new Map(world.state.people.map((person) => [person.id, visibleCells(person.pos)]));
  for (const person of world.state.people) {
    assert.deepEqual(person.social.identities, {});
    assert.deepEqual(person.social.relations, {});
  }
  world.step();
  for (const person of world.state.people) {
    for (const other of world.state.people) {
      if (other === person) continue;
      const seen = visibility.get(person.id).has(other.pos);
      assert.equal(Boolean(person.social.identities[other.id]), seen);
      if (seen) {
        assert.equal(person.social.identities[other.id].name, null);
        assert.equal(person.social.relations[other.id].familiarity, 5);
        assert.equal(person.social.relations[other.id].trust, 0);
      }
    }
  }
  const offered = until(world, () => byType(events, "social-introduction")[0], 40);
  const learner = world.state.people.find((person) => person.id === offered.target);
  assert.equal(learner.social.identities[offered.actor].name, offered.facts.name);
  for (const person of world.state.people.filter(({ id }) => id !== offered.target && id !== offered.actor)) {
    assert(!person.social.identities[offered.actor]?.name);
  }
  const subject = world.state.people[0];
  const options = () => world.autonomy.actors.map(({ id, social }) => [id, Object.keys(social.knowledge)]);
  const before = options();
  subject.social.traits.prudence = 99;
  assert.deepEqual(options(), before);
});

test("V03 · transmission attestée, preuve réutilisable en M4 et confirmation locale", () => {
  const { world, events } = start({ seed: 17 });
  const transmission = until(world, () => byType(events, "social-transmission")[0], 10080);
  const receiver = world.state.people.find(({ id }) => id === transmission.target);
  const source = world.state.resources[transmission.facts.resource];
  const record = receiver.social.knowledge[source.id];
  assert.equal(record.speaker, transmission.actor);
  assert.equal(record.observed, transmission.facts.observed);
  assert.equal(record.confirmation, null);
  assert((receiver.memory.places[source.id]?.at ?? -1) < record.observedAt);
  assert(world.state.people.every((actor) => actor === receiver || !actor.social.knowledge[source.id]));
  // Isoler l'information transmise et une forte motivation vitale dans cette preuve contrôlée.
  const need = source.type === "spring" ? "water" : "food";
  const task = P01.resources[source.type].task;
  receiver.body[need] = 9;
  receiver.memory.places = {};
  receiver.memory.failures = {};
  receiver.intention = null;
  receiver.portion = null;
  const intention = choose(receiver, new Set(), world.state.time, () => .5, true, candidateExtension);
  assert.equal(intention.task, task);
  assert.equal(intention.target, source.id);
  assert.equal(intention.evidence.transmission, transmission.id);
  assert.equal(intention.evidence.knowledge, "transmis, non confirmé");
  receiver.pos = source.cell;
  world.step();
  assert.equal(record.confirmation.status, "available");
  assert(receiver.memory.places[source.id].event >= transmission.id);
});

test("V04, V06, V08, V09 · aide, déplacement réel, causalité et vécus asymétriques", () => {
  const { world, events } = start({ seed: 1984 });
  const admitted = until(world, () => byType(events, "social-result").find(({ facts }) =>
    facts.kind === "help" && facts.effect?.type === "accès"), 10080);
  const { effect } = admitted.facts;
  assert(effect.steps > 0);
  assert.equal(world.state.resources[effect.resource].cell, admitted.facts.recipientCell);
  const giver = world.state.people.find(({ id }) => id === admitted.actor);
  const receiver = world.state.people.find(({ id }) => id === admitted.target);
  const delivered = receiver.social.memories.find(({ event }) => event === admitted.id);
  assert.equal(delivered.role, "bénéficiaire");
  assert(delivered.changes.trust > 0);
  assert.notEqual(giver.social.relations[receiver.id].trust, receiver.social.relations[giver.id].trust);
  assert(giver.social.memories.some(({ event, role }) => event === admitted.id && role === "initiateur"));
  assert.equal(giver.social.changes.altruism, admitted.id);
  assert.equal(giver.social.traits.altruism - giver.social.initial.altruism, 1);
  const request = events.find(({ id }) => id === admitted.because);
  assert.equal(request.type, "social-request");
  assert(byType(events, "social-response").some(({ because, facts }) => because === request.id && facts.answer === "accepted"));
  assert(admitted.at > request.at + P01S.duration.solicitation + P01S.duration.answer);
  const strategy = giver.social.strategies.help;
  assert.equal(strategy.event, admitted.id);
  const recurrence = socialCandidate(giver, { kind: "help", peer: receiver.id, cell: giver.pos, motive: "Fixture de réemploi" });
  assert.equal(recurrence.evidence.influences.strategie.event, admitted.id);
  assert(byType(events, "social-result").some(({ facts }) => facts.kind === "company" && facts.effect?.steps > 0));
  assert(world.state.people.some((actor) => Object.values(actor.social.encounters).some((families) =>
    Object.keys(families).length && actor.social.memories.length < events.length)));
});

test("V05 · acceptation, refus, report, délai maximal et interruption vitale", () => {
  const { world, events } = start({ seed: 17 });
  const { duration } = P01S;
  const refusal = until(world, () => byType(events, "social-result").find(({ facts }) => facts.status === "refused"), 10080);
  const first = byType(events, "social-request").find(({ id }) => id === refusal.because);
  advance(world, 60);
  assert(byType(events, "social-request").every((entry) => entry.actor !== refusal.actor ||
    entry.target !== refusal.target || entry.facts.kind !== first.facts.kind || entry.at <= refusal.at ||
    entry.at >= refusal.at + P01S.retry));
  const timeouts = byType(events, "social-result").filter(({ facts }) => facts.outcome === "Délai de réponse écoulé");
  assert(timeouts.length);
  assert(timeouts.every(({ facts }) => facts.duration === duration.responseLimit));
  const recipient = world.state.people.find(({ id }) => id === refusal.target);
  assert.equal(response({ ...recipient, body: { ...recipient.body, water: 8 } },
    { initiator: refusal.actor, kind: "company", content: {} }).answer, "deferred");

  const coordinated = until(world, () => Object.values(world.autonomy.social.episodes)
    .find(({ stage }) => stage === "coordination"), 10080);
  const participant = world.state.people.find(({ id }) => id === coordinated.recipient);
  participant.body.water = 8;
  world.step();
  assert(!world.autonomy.social.episodes[coordinated.id]);
  assert(byType(events, "social-result").some(({ because, facts }) => because === coordinated.id &&
    facts.status === "interrupted" && facts.outcome === "Priorité vitale"));
  assert.notEqual(participant.intention?.task, "social");
});

test("V07, V10 · portion MP05 transférée une seule fois, consommée séparément après reprise", () => {
  const { session, world, events } = start({ seed: 1984 },
    [{ curiosity: 0, sociability: 0, prudence: 0, altruism: 100, perseverance: 0 }, null, null, null, null, null]);
  const [giver, receiver] = world.state.people;
  const source = world.state.resources["arbuste-lisiere-1"];
  giver.pos = source.cell;
  giver.body.food = 12;
  const portion = structuredClone(until(world, () => giver.portion, 25));
  const stock = source.stock;

  // Fixture · préparer une rencontre loin du stock, après un prélèvement réel.
  for (const person of world.state.people) {
    person.intention = null;
    person.nextDecision = world.state.time + P01.decisionMinutes;
  }
  for (const place of Object.values(world.state.resources)) place.reservations = {};
  giver.pos = receiver.pos = 60;
  Object.assign(giver.body, { food: 95, energy: 95, water: 95 });
  Object.assign(receiver.body, { food: 46, energy: 95, water: 95 });
  advance(world, 2);
  receiver.nextDecision = world.state.time;
  const transfer = until(world, () => byType(events, "social-transfer")[0], 12);
  assert.equal(transfer.facts.portion, portion.harvest);
  assert.equal(giver.portion, null);
  assert.deepEqual(receiver.portion, portion);
  assert.equal(source.stock, stock);
  assert(receiver.body.food < 46);
  const raw = snapshot(session);
  const resumedEvents = [];
  const resumed = restore(raw, (event) => resumedEvents.push(event));
  assert.equal(snapshot(resumed), raw);
  const duplicate = JSON.parse(raw);
  duplicate.autonomy.actors[0].portion = portion;
  assert.throws(() => restore(JSON.stringify(duplicate)), /invalide/);
  const consume = until(resumed.world, () => byType(resumedEvents, "outcome").find(({ facts }) =>
    facts.harvest === portion.harvest && facts.effect?.food > 0), 25);
  assert.equal(consume.actor, receiver.id);
  assert.equal(resumed.world.state.resources[source.id].stock, stock);
  assert.equal(byType(resumedEvents, "social-transfer").length, 0);
  assert.equal(resumed.world.autonomy.social.custody[portion.harvest], undefined);
  assert.equal(snapshot(restore(snapshot(resumed))), snapshot(resumed));
});

test("V10 · migration sans histoire fictive, réponse en cours et rejeu identique", () => {
  const old = legacy({ seed: 91 });
  advance(old.world, 40);
  const migrated = importStory(legacySnapshot(old));
  assert.equal(migrated.world.state.time, old.world.state.time);
  assert.equal(migrated.world.autonomy.rngState, old.world.autonomy.rngState);
  for (const [i, person] of migrated.world.state.people.entries()) {
    assert.deepEqual(person.body, old.world.state.people[i].body);
    assert.deepEqual(person.social.relations, {});
    assert.deepEqual(person.social.memories, []);
  }
  const { session, world, events } = start({ seed: 91 });
  const queued = until(world, () => Object.values(world.autonomy.social.episodes).find(({ stage }) => stage === "waiting"), 50);
  const raw = snapshot(session);
  const remaining = [];
  const resumed = restore(raw, (event) => remaining.push(event));
  assert.deepEqual(resumed.world.autonomy.social.episodes[queued.id], queued);
  const invalid = JSON.parse(raw);
  delete invalid.autonomy.social.episodes[queued.id];
  assert.throws(() => restore(JSON.stringify(invalid)), /orpheline/);
  const cursor = events.length;
  advance(world, 100);
  advance(resumed.world, 100);
  assert.equal(snapshot(resumed), snapshot(session));
  assert.deepEqual(remaining, events.slice(cursor));
});

test("V12 · projection du rôle et de l’état attestés, alerte vitale prioritaire", () => {
  const { world } = start({ seed: 1984 });
  const episode = until(world, () => Object.values(world.autonomy.social.episodes).find(({ stage }) => stage === "waiting"), 60);
  const actor = world.state.people.find(({ id }) => id === episode.initiator);
  const peer = world.state.people.find(({ id }) => id === episode.recipient);
  const result = explain(actor, world, { causal: [] });
  assert.match(result.intention, new RegExp(peer.name));
  assert.equal(result.action, "En attente de réponse");
  assert(result.causal.some(([, name]) => name === peer.name));
  actor.body.water = 8;
  assert.equal(explain(actor, world, { causal: [] }).family, null);
});
