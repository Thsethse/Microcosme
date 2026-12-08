export const traits = Object.freeze({
  curiosity: "Curiosité", sociability: "Sociabilité", prudence: "Prudence",
  altruism: "Altruisme", perseverance: "Persévérance",
});

export const families = Object.freeze({
  contact: "Contact", communication: "Communication", solicitation: "Demande ou proposition",
  help: "Entraide", share: "Partage", company: "Activité commune",
});

export const P01S = Object.freeze({
  id: "P01-S",
  normal: Object.freeze({ mean: 50, deviation: 20 }),
  influence: Object.freeze({ traits: 10, preferences: 10, relations: 15, strategies: 10, total: 25 }),
  duration: Object.freeze({ contact: 1, communication: 2, solicitation: 1, answer: 1,
    share: 1, companyMin: 5, companyMax: 15, responseLimit: 10, coordinationLimit: 45 }),
  retry: 60,
  consolidation: 60,
  monitoring: 128,
  relationship: Object.freeze({ recognition: 5, encounter: 1, usefulEncounter: 3, familiar: 8,
    trustUseful: 5, trustMarked: 9, trustFailed: -4, attachment: 1, attachmentMarked: 2,
    sharedAffinity: 4, affinityOrdinary: 2, affinityWeariness: -2, markedNeed: 25 }),
  motivation: Object.freeze({ contact: 60, communication: 58, solicitation: 61, help: 62,
    share: 64, company: 58, answer: 65, continue: 56, unfamiliarDistance: 3,
    comfort: 65, discomfortCost: .45, distanceCost: 2,
    usefulResponse: 12, reportedFeasibility: .58, ownReserve: 18, shareReserve: 30,
    waterManifest: 45, foodManifest: 50, usefulNeed: 55, interruptibleReserve: 28,
    shareRefusal: 80, companyRefusal: 34, trustRefusal: -16, effortRefusal: 24,
    guideDistance: 6, companionFamiliarity: 6, searchAttachment: 3 }),
});

export const bounded = (value, limit) => Math.max(-limit, Math.min(limit, value));
export const level = (value) => Math.max(0, Math.min(100, value));

export const quality = (value) => ["très faible", "faible", "modérée", "marquée", "très marquée"]
  [Math.min(4, Math.floor(value / 20))];

export function reproducible(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.codePointAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let word = Math.imul(state ^ state >>> 15, state | 1);
    word ^= word + Math.imul(word ^ word >>> 7, word | 61);
    return ((word ^ word >>> 14) >>> 0) / 4294967296;
  };
}

export function disposition(key) {
  const { mean, deviation } = P01S.normal;
  const random = reproducible(JSON.stringify(key));
  let sample;
  do {
    const normal = Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
    sample = Math.round(mean + deviation * normal);
  } while (sample < 0 || sample > 100);
  return sample;
}

export function dispositions(seed, slot) {
  return Object.fromEntries(Object.keys(traits).map((trait) =>
    [trait, disposition(["P01-S", seed, slot, trait])]));
}

export const validDispositions = (value) => value && typeof value === "object" &&
  Object.keys(value).length === Object.keys(traits).length &&
  Object.keys(traits).every((key) => Object.hasOwn(value, key) && Number.isInteger(value[key]) &&
    value[key] >= 0 && value[key] <= 100);
