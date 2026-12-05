import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { position } from "../preview/mp03-dev/territory.mjs";
import { P01, cellWalkingMinutes } from "../preview/mp05-dev/profile.mjs";
import { walkingLeg } from "../preview/mp05-dev/mobility.mjs";
import { incarnate, restore, snapshot } from "../preview/mp07-dev/story.mjs";
import { families, P01S } from "../preview/mp07-dev/profile.mjs";
import { draft, founderIDs } from "./mp05-fixture.mjs";

const seeds = [1984, 17, 91];
const days = 7;
const minutes = days * P01.minutesPerDay;
const digest = (raw) => createHash("sha256").update(raw).digest("hex");
const increment = (record, key) => { record[key] = (record[key] ?? 0) + 1; };
const round = (value) => Math.round(value * 10_000) / 10_000;

function run(seed) {
  const events = [];
  const session = incarnate(draft({ seed, site: "lisiere" }), founderIDs(), (event) => events.push(event));
  const { world } = session;
  const initial = snapshot(session);
  const started = world.state.time;
  const mobility = Object.fromEntries(world.state.people.map(({ id }) => [id, 0]));
  const memories = [];
  const timings = [];
  let checkpoint;
  let cursor;
  let checkpointAt;
  for (let minute = 1; minute <= minutes; minute++) {
    const positions = world.state.people.map(({ pos }) => pos);
    const begin = performance.now();
    world.step();
    timings.push(performance.now() - begin);
    for (const [i, person] of world.state.people.entries()) {
      if (person.pos !== positions[i]) mobility[person.id] += walkingLeg(positions[i], person.pos).length;
    }
    const phase = Object.values(world.autonomy.social.episodes).some(({ stage }) => stage === "coordination");
    if (!checkpoint && phase) {
      checkpoint = snapshot(session);
      cursor = events.length;
      checkpointAt = minute;
    }
    if (minute % P01.minutesPerDay === 0) {
      const raw = snapshot(session);
      assert.equal(snapshot(restore(raw)), raw);
      memories.push({ day: minute / P01.minutesPerDay, bytes: Buffer.byteLength(raw),
        perPerson: world.state.people.map((person) => person.social.memories.length) });
    }
  }
  assert(checkpoint);
  const recorded = [];
  const replay = restore(checkpoint, (event) => recorded.push(event));
  for (let minute = checkpointAt; minute < minutes; minute++) replay.world.step();
  const final = snapshot(session);
  assert.equal(snapshot(replay), final);
  assert.deepEqual(recorded, events.slice(cursor));

  const requests = {};
  const outcomes = {};
  const answers = {};
  const byId = new Map(events.map((event) => [event.id, event]));
  const firstResult = {};
  const transmissions = [];
  const effectiveAid = [];
  const decisionsWithPast = [];
  const totalByActor = Object.fromEntries(world.state.people.map(({ id }) => [id, {}]));
  for (const event of events) {
    const { type, facts } = event;
    if (type === "social-request") increment(requests, facts.kind);
    if (type === "social-response") increment(answers, facts.answer);
    if (type === "social-transmission") transmissions.push(event);
    if (type === "social-result") {
      increment(outcomes[facts.kind] ??= {}, facts.status);
      if (facts.status === "completed" && !firstResult[facts.kind]) firstResult[facts.kind] = event;
      if (["accès", "portion"].includes(facts.effect?.type)) effectiveAid.push(event);
    }
    if (type === "decision") {
      increment(totalByActor[event.actor], facts.task);
      const direct = facts.evidence.transmission;
      const indirect = Object.values(facts.evidence.influences ?? {})
        .map(({ event: cause }) => cause).filter((cause) => byId.get(cause)?.type === "social-result");
      if (direct || indirect.length) decisionsWithPast.push({ event, prior: [...new Set([direct, ...indirect].filter(Boolean))] });
    }
  }
  const life = world.state.people.map((person) => ({ id: person.id, name: person.name,
    initialDispositions: person.social.initial, finalDispositions: person.social.traits,
    decisions: totalByActor[person.id], distanceCells: round(mobility[person.id]), lastCell: person.pos,
    death: person.death, relationships: Object.keys(person.social.relations).length,
    relationshipChanges: Object.fromEntries(Object.entries(person.social.relations).map(([id, link]) => [
      id.slice(-2), [link.familiarity, link.trust, link.affinity, link.attachment],
    ])),
  }));
  const proofChain = (event) => event && [byId.get(event.because), ...events.filter(({ type, because }) =>
    because === event.because && ["social-response", "social-execution", "social-transmission"].includes(type)), event];
  timings.sort((a, b) => a - b);
  return { seed, territory: "Forêt des Sources", site: "lisiere", anchor: position(session.base.anchor), started,
    interventions: [], founders: 6, days, initialSha256: digest(initial), finalSha256: digest(final),
    resumedFromMinute: checkpointAt, exactReplay: true, requests, outcomes, answers,
    unobservedRequests: Object.keys(families).filter((name) => !requests[name]),
    transmissions: transmissions.length,
    directReuse: decisionsWithPast.filter(({ event }) => event.facts.evidence.transmission).length,
    decisionsWithPast: decisionsWithPast.length,
    firstTransmission: transmissions[0],
    firstPastDecision: decisionsWithPast[0],
    firstContact: proofChain(firstResult.contact),
    firstCompany: proofChain(firstResult.company),
    firstEffectiveAid: proofChain(effectiveAid[0]),
    effectiveAid: effectiveAid.length, life, memories,
    memoryWatch: memories.some(({ perPerson }) => perPerson.some((count) => count >= P01S.monitoring)),
    perf: { n: minutes, medianMs: round(timings[Math.ceil(minutes / 2) - 1]),
      p95Ms: round(timings[Math.ceil(minutes * .95) - 1]), maxMs: round(timings.at(-1)) },
  };
}

console.log(JSON.stringify({ experiment: "E01", profile: P01S.id, walkingMinutesPerCell: cellWalkingMinutes,
  environment: `Node ${process.version} · ${process.platform} ${process.arch}`, runs: seeds.map(run) }, null, 2));
