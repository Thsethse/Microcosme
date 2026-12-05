import { minuteMs, P01 } from "../mp05-dev/profile.mjs";

export const O01 = Object.freeze({
  speeds: P01.speeds,
  candidateSpeed: 10,
  stepMs: minuteMs,
  fadeMinutes: 12,
  notificationMs: 4800,
  recentLimit: 5,
  maxCatchUp: 4,
});
