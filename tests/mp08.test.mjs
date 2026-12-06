import assert from "node:assert/strict";
import test from "node:test";
import { advance, draft, founderIDs } from "./mp05-fixture.mjs";
import { incarnate as legacyIncarnate, snapshot as legacySnapshot } from "../preview/mp07-dev/story.mjs";
import { incarnate, restore, snapshot } from "../preview/mp08-dev/story.mjs";
import { families, limits, references } from "../preview/mp08-dev/history.mjs";
import { consequencesOf, eventPlace, eventStage, motive, perspective, titleOf, transformations } from "../preview/mp08-dev/projection.mjs";

const rawEvent = ({ importance, critical, acquisitions, choice, group, ...event }) => JSON.parse(JSON.stringify(event));

test("MP08 · faits uniques, genèse, sélection, regroupement et perspectives", () => {
  const events = [];
  const session = incarnate(draft({ seed: 1984 }), founderIDs(), (event) => events.push(event));
  advance(session.world, 2200);
  const known = session.history.events();
  const byID = new Map(events.map((event) => [event.id, event]));
  assert.equal(known.length, new Set(known.map(({ id }) => id)).size);
  for (const event of known.filter(({ id }) => Number.isInteger(id))) {
    assert.deepEqual(rawEvent(event), JSON.parse(JSON.stringify(byID.get(event.id))));
  }
  const born = session.history.get("premier-souffle");
  assert.deepEqual(born.facts.participants, session.world.state.people.map(({ id }) => id));
  assert.deepEqual(families(born), ["existence"]);
  const journal = session.history.journal();
  assert(journal.some(({ count, from, at }) => count > 1 && from < at));
  assert(!journal.some(({ importance }) => importance === "ordinaire"));
  assert(session.history.snapshot().groups.length <= limits.groups);
  assert(known.length <= limits.total + limits.overflow);
  assert(journal.every((entry, i) => i === 0 || journal[i - 1].at >= entry.at));
  const [person, peer] = session.world.state.people.map(({ id }) => id);
  const common = perspective(journal, { person, peer, scope: "relations" }, session.world);
  assert(common.length);
  assert.deepEqual(common, perspective(journal, { person: peer, peer: person, scope: "relations" }, session.world));
  assert.notDeepEqual(session.world.state.people[0].social.memories, session.world.state.people[1].social.memories);
  assert(perspective(journal, { scope: "collectif" }, session.world).some(({ id }) => id === born.id));
  assert(perspective(journal, { scope: "milieu" }, session.world).some(({ type }) => type === "discovery"));
});

test("MP08 · reprise identique, sélection sans effet et isolation des versions", () => {
  const start = () => draft({ seed: 17 });
  const a = incarnate(start(), founderIDs());
  const mp07 = legacyIncarnate(start(), founderIDs());
  advance(a.world, 720);
  const saved = snapshot(a);
  const events = [];
  const b = restore(saved, (event) => events.push(event));
  assert.deepEqual(events, []);
  assert.equal(snapshot(b), saved);
  a.history.journal();
  a.history.events().flatMap(references);
  assert.equal(snapshot(a), saved);
  advance(a.world, 1440);
  advance(b.world, 1440);
  advance(mp07.world, 2160);
  assert.equal(snapshot(b), snapshot(a));
  assert.deepEqual(JSON.parse(snapshot(a)).simulation, JSON.parse(legacySnapshot(mp07)));
  assert.equal(new Set(events.map(({ id }) => id)).size, events.length);
  assert.throws(() => restore(legacySnapshot(mp07)), /version/);
  const corrupt = JSON.parse(saved);
  corrupt.heritage.events.push(corrupt.heritage.events[0]);
  assert.throws(() => restore(JSON.stringify(corrupt)), /Patrimoine/);
  const future = JSON.parse(saved);
  const event = future.heritage.events.find(({ choice }) => choice?.factors.length);
  event.choice.factors[0].event = future.simulation.autonomy.nextEvent;
  assert.throws(() => restore(JSON.stringify(future)), /Patrimoine/);
  const draftSave = snapshot({ story: start(), world: null });
  assert.equal(snapshot(restore(draftSave)), draftSave);
});

test("MP08 · acquis pris en compte, origines et cause directe ont des liens distincts", () => {
  const session = incarnate(draft({ seed: 17 }), founderIDs());
  let decision;
  for (let minute = 0; minute < 10080 && !decision; minute++) {
    session.world.step();
    decision = session.history.events().slice(-32).find((event) => event.type === "decision" &&
      event.choice?.factors.some(({ kind, event: id }) => kind === "relation" && session.history.get(id)));
  }
  assert(decision);
  advance(session.world, 650);
  const entries = session.history.events();
  assert(decision.choice.reserves.food > 0);
  const link = references(decision).find(({ factor }) => factor === "relation");
  assert.equal(link.kind, "contribution historique");
  assert(session.history.get(link.id).acquisitions.some(({ actor }) => actor === decision.actor));
  assert(!decision.choice.available.includes(link.id));
  const knowledge = entries.find(({ acquisitions }) => acquisitions?.some(({ kind, origins }) =>
    kind === "familiarity" && origins.some((id) => session.history.get(id))));
  assert(knowledge);
  const result = entries.find((event) => references(event).some(({ kind }) => kind === "intention"));
  assert(result);
  assert(!references(result).some(({ kind }) => kind === "cause directe"));
  const learning = entries.find((event) => event.type === "learning" && session.history.get(event.because));
  const origin = session.history.get(learning.because);
  assert.equal(origin.type, "outcome");
  assert.equal(eventPlace(learning, session.world, session.history).cell, origin.facts.cell);
  assert(references(learning).some(({ kind }) => kind === "cause directe"));
});

test("MP08 · décès et premier souffle conservés au-delà de la fenêtre récente", () => {
  const session = incarnate(draft({ seed: 91, site: "gue" }), founderIDs());
  const person = session.world.state.people[0];
  person.body.water = 0;
  person.body.health = 0.001;
  session.world.step();
  const id = person.death.event;
  advance(session.world, 4200);
  assert(session.world.autonomy.events.every((event) => event.id !== id));
  const saved = restore(snapshot(session));
  const entry = saved.history.get(id);
  assert.equal(entry.actor, person.id);
  assert.deepEqual(entry.facts.causes, person.death.causes);
  assert(saved.history.get("premier-souffle").facts.participants.includes(person.id));
  assert.equal(entry.importance, "marquant");
  assert(references(entry).every(({ kind }) => kind !== "cause directe"));
});

test("MP08-R02 · intention, proposition, conséquences et perspectives gardent leurs propres preuves", () => {
  const session = incarnate(draft({ seed: 1984 }), founderIDs());
  const { world, history } = session;
  advance(world, 4800);
  const facts = history.events();
  const decision = facts.find(({ type, facts }) => type === "decision" && facts.evidence?.social?.kind === "company");
  assert.equal(eventStage(decision), "Intention");
  assert.match(titleOf(decision, world), /choisit de/);
  assert(motive(decision));
  assert.deepEqual(consequencesOf(decision, world), []);

  const request = facts.find(({ type, facts }) => type === "social-request" && facts.kind === "help");
  assert.equal(eventStage(request), "Tentative");
  assert.match(titleOf(request, world), /propose d’accompagner/);
  assert.deepEqual(consequencesOf(request, world), []);

  const failed = facts.find(({ type, facts }) => type === "social-result" && facts.status === "failed" && !facts.effect && !facts.roles.beneficiary);
  assert.equal(eventStage(failed), "Échec");
  assert(!consequencesOf(failed, world).some((line) => /atteint|reçoit/.test(line)));
  const help = facts.find(({ type, facts }) => type === "social-result" && facts.effect?.type === "accès");
  assert(consequencesOf(help, world).some((line) => /a atteint/.test(line)));
  assert(!consequencesOf(help, world).some((line) => /a bu|a mangé/.test(line)));

  const raw = snapshot(session);
  const selection = { scope: "collectif" };
  const journal = perspective(history.journal(), selection, world);
  const moments = transformations(journal, world, selection);
  assert(moments.length > 0 && moments.length <= 4);
  assert(moments.every(({ entry }) => journal.includes(entry)));
  assert.deepEqual(transformations([], world, selection), []);
  assert.equal(snapshot(session), raw);
});
