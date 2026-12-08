import { P01 } from "../mp05-dev/profile.mjs";

export const J03 = Object.freeze({
  production: Object.freeze({
    minutes: P01.minutesPerDay, natural: 1, perLevel: 1,
    project: Object.freeze({ label: "Régénération", work: 60, upkeep: 25 }),
  }),
  openingRadius: 16,
  day: 6 * 60, night: 20 * 60, anticipation: 18 * 60, prudenceLead: 60,
  critical: 25, nightRange: 3, influence: 10,
  rest: Object.freeze({ base: 12, cover: 2, tree: 2, recovery: 6, receptivity: 20, benefit: 5 }),
  projects: Object.freeze({
    beacon: Object.freeze({ label: "Balise", work: 20, upkeep: 10 }),
    recovery: Object.freeze({ label: "Récupération", work: 40, upkeep: 15 }),
    reception: Object.freeze({ label: "Réception des rêves", work: 50, upkeep: 20 }),
  }),
  dream: Object.freeze({ reserve: 10, duration: P01.minutesPerDay }),
  sign: Object.freeze({ reserve: 5, duration: 60 }),
});
