const freeze = (object) => {
  for (const value of Object.values(object)) {
    if (value && typeof value === "object") freeze(value);
  }
  return Object.freeze(object);
};

export const P01 = freeze({
  id: "P01",
  minutesPerDay: 1440,
  dayMs: 720_000,
  speeds: [1, 2, 4],
  initial: { water: 85, food: 85, energy: 90, health: 100 },
  needs: ["water", "food", "energy"],
  thresholds: [70, 45, 25, 10],
  levels: ["satisfait", "léger", "significatif", "pressant", "critique"],
  capacity: [1, .9, .75, .6, .5],
  hourly: { water: -4, food: -2, energy: -5 },
  activity: {
    idle: [1, 1, 1],
    travel: [1.25, 1.15, 1.4],
    gather: [1.75, 1.5, 2],
    rest: [.65, .65, 0],
  },
  deprivation: { water: 4, food: 1.5 },
  recovery: 2,
  healthyMinimum: 45,
  perceptionMinutes: 1,
  sightWalkingMinutes: 15,
  decisionMinutes: 5,
  weights: { urgency: 55, efficacy: 20, feasibility: 15, ease: 10 },
  stability: 10,
  retryMinutes: 60,
  resources: {
    spring: { mode: "flow", task: "drink", duration: 5, effects: { water: 40 } },
    shrub: { mode: "stock", task: "eat", gather: 5, duration: 10, effects: { food: 20 },
      initialStock: 8, maxStock: 8, renewalMinutes: 360, renewalAmount: 1 },
    ground: { mode: "condition", task: "rest", effectsPerHour: { energy: 12 } },
  },
});

// MP04's one-cell/hour step was also its decision cadence. Keep the same grid
// and path authority, and define a separate MP05 walking scale.
export const cellWalkingMinutes = 5;
export const minuteMs = P01.dayMs / P01.minutesPerDay;
