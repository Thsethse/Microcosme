import { O01 } from "./profile.mjs";
import { ambientEvent, resultText } from "./projection.mjs";

// A render-only window. Restored events remain in the history and each newly
// received notice gets the same reading time even when several ticks catch up.
export function createNotices(refresh) {
  const local = new Map();
  const results = new Map();
  const deaths = new Map();
  let nextEvent = 0;
  let timer;

  function reset(next) {
    nextEvent = next;
    clearTimeout(timer);
    local.clear();
    results.clear();
    deaths.clear();
  }

  function update(events, now = performance.now()) {
    for (const event of events) {
      if (event.id < nextEvent) continue;
      nextEvent = event.id + 1;
      const until = now + O01.notificationMs;
      const text = ambientEvent(event);
      if (text) local.set(event.actor, { id: event.id, text, until });
      if (event.type === "harvest" || event.type === "outcome" &&
        !["explore", "wait"].includes(event.facts.task) &&
        (event.facts.status !== "interrupted" || event.facts.effect?.energy > 0)) {
        results.set(event.actor, { id: event.id, text: resultText(event), until });
      }
      if (event.type === "death") deaths.set(event.actor, { until });
    }
    clearTimeout(timer);
    let nextExpiry = Infinity;
    for (const bucket of [local, results, deaths]) {
      for (const [actor, { until }] of bucket) {
        if (until <= now) bucket.delete(actor);
        else nextExpiry = Math.min(nextExpiry, until);
      }
    }
    if (nextExpiry < Infinity) timer = setTimeout(refresh, Math.max(1, nextExpiry - now));
  }
  return { reset, update, local, results, deaths };
}
