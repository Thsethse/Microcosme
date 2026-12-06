import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";
import { position } from "../preview/mp03-dev/territory.mjs";
import { references } from "../preview/mp08-dev/history.mjs";
import * as mp08 from "../preview/mp08-dev/story.mjs";
import * as reference from "../preview/mp07-dev/story.mjs";
import { draft, founderIDs } from "./mp05-fixture.mjs";

const days = Number(process.argv[2] ?? 7);
const digest = (raw) => createHash("sha256").update(raw).digest("hex");
const cases = [{ seed: 17, site: "lisiere" }, { seed: 1984, site: "lisiere", anchor: "edge" },
  { seed: 91, site: "gue" }, { seed: 531, site: "lisiere" }];
const tally = (counts, key) => { counts[key] = (counts[key] ?? 0) + 1; };
const stats = (samples) => {
  const sorted = samples.sort((a, b) => a - b);
  const round = (n) => Math.round(n * 10000) / 10000;
  return { n: sorted.length, medianMs: round(sorted[Math.floor(sorted.length / 2)]),
    p95Ms: round(sorted[Math.ceil(.95 * sorted.length) - 1]), maxMs: round(sorted.at(-1)) };
};

function run(condition) {
  const referenceEvents = [];
  const events = [];
  const current = mp08.incarnate(draft(condition), founderIDs(), (event) => events.push(event));
  const legacy = reference.incarnate(draft(condition), founderIDs(), (event) => referenceEvents.push(event));
  const initial = JSON.parse(mp08.snapshot(current));
  const minutes = days * 1440;
  const retention = [];
  const proof = {};
  const cumulative = {};
  const decisions = {};
  const outcomes = {};
  const currentTimes = [];
  const baseTimes = [];
  function track(session, times) {
    const start = performance.now();
    session.world.step();
    times.push(performance.now() - start);
  }
  let checkpoint;
  let checkpointAt;
  let resumeOffset;
  for (let elapsed = 1; elapsed <= minutes; elapsed++) {
    const before = events.length;
    track(legacy, baseTimes);
    track(current, currentTimes);
    for (const fact of events.slice(before)) {
      if (fact.type === "social-result") tally(outcomes, fact.facts.kind + "/" + fact.facts.status);
      const entry = current.history.get(fact.id);
      if (fact.type !== "decision") continue;
      for (const { id, kind, factor } of references(entry)) {
        if (kind !== "contribution historique") continue;
        const origin = current.history.get(id);
        const key = factor === "observation" ? null : factor;
        if (!key || !origin) continue;
        tally(decisions, key);
        const prior = (origin.acquisitions ?? []).filter(({ actor }) => actor === entry.actor)
          .flatMap(({ origins }) => origins.map((originId) => current.history.get(originId)).filter(Boolean));
        if (!proof[key] || prior.length && !cumulative[key]) {
          const sample = { decision: entry, origin, sourceFacts: references(origin)
            .map(({ id: source }) => current.history.get(source)).filter(Boolean), prior };
          proof[key] ??= sample;
          if (prior.length) cumulative[key] ??= sample;
        }
      }
    }
    if (!checkpoint && elapsed > 120 && Object.keys(current.world.autonomy.social.episodes).length) {
      checkpoint = mp08.snapshot(current);
      checkpointAt = elapsed;
      resumeOffset = events.length;
    }
    if (elapsed % 1440 === 0) {
      const save = mp08.snapshot(current);
      const parsed = JSON.parse(save);
      const entries = parsed.heritage.events;
      const all = new Set(entries.map(({ id }) => id));
      const links = entries.flatMap(references);
      retention.push({ day: elapsed / 1440, heritageBytes: Buffer.byteLength(JSON.stringify(parsed.heritage)),
        simulationBytes: Buffer.byteLength(JSON.stringify(parsed.simulation)), records: entries.length,
        groups: parsed.heritage.groups.length, journal: current.history.journal().length,
        missingOrigins: links.filter(({ id }) => !all.has(id)).length, references: links.length });
      assert.equal(mp08.snapshot(mp08.restore(save)), save);
      assert.deepEqual(parsed.simulation, JSON.parse(reference.snapshot(legacy)));
    }
  }
  assert.deepEqual(events, referenceEvents);
  assert(checkpoint);
  const resumedEvents = [];
  const resumed = mp08.restore(checkpoint, (event) => resumedEvents.push(event));
  for (let n = checkpointAt; n < minutes; n++) resumed.world.step();
  assert.deepEqual(resumedEvents, events.slice(resumeOffset));
  const final = mp08.snapshot(current);
  assert.equal(mp08.snapshot(resumed), final);
  const facts = {};
  for (const { type } of events) tally(facts, type);
  const { world } = current;
  return { ...condition, anchor: position(current.base.anchor), initialSha256: digest(JSON.stringify(initial)),
    startingMinute: world.autonomy.startedAt, founders: 6, days, interventions: [],
    referenceSimulationSha256: digest(reference.snapshot(legacy)), finalSha256: digest(final),
    identicalSimulationAndEvents: true, exactResume: true, checkpointAt, facts, outcomes, decisions,
    deaths: world.state.people.filter(({ death }) => death).map(({ id, name, death }) => ({ id, name, ...death })),
    relationshipOrigins: world.state.people.map(({ id, name, social }) => ({ id, name,
      relationCount: Object.keys(social.relations).length, rememberedEvents: social.memories.length,
      finalDispositions: social.traits })),
    proof, cumulative, retention, timing: { mp07: stats(baseTimes), mp08: stats(currentTimes) } };
}

console.log(JSON.stringify({ experiment: "MP08-P01", runtime: process.version,
  territory: "Forêt des Sources", cases: cases.map(run) }, null, 2));
