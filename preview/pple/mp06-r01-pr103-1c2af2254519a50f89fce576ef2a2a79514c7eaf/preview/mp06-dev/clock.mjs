import { O01 } from "./profile.mjs";

// A delayed callback leaves its remaining steps due, including across an
// inspection scene. Paused wall time is never added to the accumulator.
export function minuteSchedule(interval, started, remaining = interval) {
  let next = started + remaining;
  return {
    due(now) {
      const count = Math.max(0, Math.min(O01.maxCatchUp, Math.floor((now - next) / interval) + 1));
      next += count * interval;
      return count;
    },
    remaining(now) { return next - now; },
  };
}

export function startClock(interval, advance, remaining) {
  const schedule = minuteSchedule(interval, performance.now(), remaining);
  let timer;
  function pulse() {
    const now = performance.now();
    const count = schedule.due(now);
    timer = setTimeout(pulse, Math.max(0, schedule.remaining(now)));
    if (count) advance(count);
  }
  timer = setTimeout(pulse, Math.max(0, remaining ?? interval));
  return () => {
    clearTimeout(timer);
    return schedule.remaining(performance.now());
  };
}
