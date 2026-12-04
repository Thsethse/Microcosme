import { P01 } from "./profile.mjs";

export const clamp = (value) => Math.min(100, Math.max(0, value));
const band = (value) => {
  const match = P01.thresholds.findIndex((lower) => value >= lower);
  return match < 0 ? P01.thresholds.length : match;
};

export const degree = (value) => P01.levels[band(value)];
const vital = Object.keys(P01.deprivation);
export const vitalCritical = (body) => vital.filter((need) => body[need] < P01.thresholds.at(-1));
export const capacity = (body) => body.health === 0 ? 0
  : P01.capacity[Math.max(band(body.health), band(body.energy))];

export function regulate(body, activity, restEffects = {}) {
  const [water, food, energy] = P01.activity[activity] ?? P01.activity.idle;
  const before = { ...body };
  const deltas = { water: P01.hourly.water * water / 60, food: P01.hourly.food * food / 60,
    energy: P01.hourly.energy * energy / 60 };
  for (const need of P01.needs) {
    deltas[need] += (restEffects[need] ?? 0) / 60;
    body[need] = clamp(body[need] + deltas[need]);
  }
  let damage = 0;
  for (const [need, rate] of Object.entries(P01.deprivation)) {
    if (body[need] > 0) continue;
    const depleted = deltas[need] < 0 ? Math.max(0, 1 + before[need] / deltas[need])
      : Number(before[need] === 0);
    const loss = depleted * rate / 60;
    body.deprivation[need] += loss;
    damage += loss;
  }
  let recoverFrom = 0;
  let recoverUntil = 1;
  for (const need of P01.needs) {
    const threshold = P01.healthyMinimum;
    if (before[need] < threshold && body[need] < threshold) {
      recoverUntil = 0;
    } else if (before[need] < threshold) {
      recoverFrom = Math.max(recoverFrom, (threshold - before[need]) / deltas[need]);
    } else if (body[need] < threshold) {
      recoverUntil = Math.min(recoverUntil, (threshold - before[need]) / deltas[need]);
    }
  }
  body.health = clamp(body.health - damage + Math.max(0, recoverUntil - recoverFrom) * P01.recovery / 60);
  // Avoid a residual binary floating-point fraction delaying a causal death.
  if (body.health < 1e-10) body.health = 0;
  if (body.health === 100) body.deprivation = { water: 0, food: 0 };
  return restEffects.energy ? Math.max(0, body.energy - before.energy) : 0;
}

export function satisfy(body, effects) {
  const observed = {};
  for (const need of P01.needs) {
    if (!effects[need]) continue;
    const before = body[need];
    body[need] = clamp(before + effects[need]);
    observed[need] = body[need] - before;
  }
  return observed;
}
