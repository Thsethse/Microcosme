import { cellWalkingMinutes, P01 } from "../mp05-dev/profile.mjs";

export const powers = Object.freeze(["sign", "vision", "gift", "exaltation"]);
export const capacities = Object.freeze(["speed", "receptivity", "perseverance"]);
export const parameters = Object.freeze({
  prayer: Object.freeze({ minimumHours: 2, faithPerHour: 10, delay: 360, threshold: 45, satisfied: 70 }),
  faith: Object.freeze({ initial: 80, reception: Object.freeze({ difficult: -1, neutral: 0, favorable: 1 }),
    experience: Object.freeze({ adverse: -1, neutral: 0, beneficial: 2 }) }),
  practice: Object.freeze([0, 3, 8, 15]),
  sign: Object.freeze({ radius: P01.sightWalkingMinutes / cellWalkingMinutes, gap: 3, hours: 6,
    minimum: 5, perMarker: 2, durationBonus: 1, clarityBonus: 5, rangeBonus: 1, visibilityBonus: 1 }),
  vision: Object.freeze({ minHours: 1, maxHours: 6, costPerHour: 5, expiresHours: 24,
    clarityBonus: 5, durationBonus: 2, discount: 1 }),
  gift: Object.freeze({ step: 1, cost: Object.freeze([1, 0.9, 0.8, 0.7]) }),
  exaltation: Object.freeze({ step: 10, maxIntensity: 30, minHours: 1, maxHours: 6,
    costPerStepHour: 2, intensityBonus: 10, durationBonus: 2, discount: 0.9 }),
  following: Object.freeze({ baseline: 62, influence: 10, idleMinutes: 25, idlePerPoint: 2,
    revisitLimit: 2, revisitPerPoints: 25 }),
  recognition: 1,
});

export const levelOf = (count) => parameters.practice.findLastIndex((minimum) => count >= minimum);
export const costOf = (amount) => Math.max(1, Math.ceil(amount));
export const prayerMinutes = (faith) =>
  Math.max(parameters.prayer.minimumHours * 60, faith * 60 / parameters.prayer.faithPerHour);
