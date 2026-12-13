import { P01 } from "../mp05-dev/profile.mjs";

export const cycle = P01.minutesPerDay;
export const branches = Object.freeze({
  capacity: Object.freeze({ label: "Capacité", work: 40, upkeep: 15, spring: 10, shrub: 20 }),
  renewal: Object.freeze({ label: "Régénération", work: 60, upkeep: 25, spring: 2, shrub: 4 }),
  effect: Object.freeze({ label: "Effet", work: 50, upkeep: 20, spring: 60, shrub: 30 }),
});

export const blankProject = () => ({ allocation: 0, progress: 0, pending: 0, active: false });

export const renewalKey = (id, level) => id + "/renewal" + (level === 1 ? "" : "/" + level);

export function projectsFor(sites) {
  return Object.fromEntries(sites.flatMap(({ id }) =>
    Object.keys(branches).map((branch) => [id + "/" + branch, blankProject()])));
}

export function power({ projects, recognitions, reservations }, definitions = branches) {
  // Only CL intervention proofs awaiting collection carry an explicit null.
  const total = 100 + recognitions.reduce((sum, proof) => sum + (proof.collectedAt === null ? 0 : proof.intervention ? proof.amount : 1), 0);
  let invested = 0;
  let held = reservations ? [...reservations.values()].reduce((sum, amount) => sum + amount, 0) : 0;
  for (const [id, project] of Object.entries(projects)) {
    invested += project.allocation;
    if (project.active) held += definitions[id.split("/")[1]].upkeep;
  }
  return { total, invested, held, available: total - invested - held };
}

export function credit(projects, from, to, definitions = branches) {
  const boundary = to - to % cycle;
  for (const [id, project] of Object.entries(projects)) {
    if (boundary > from) {
      const work = definitions[id.split("/")[1]].work * cycle;
      project.progress = Math.min(work, project.progress + project.pending + project.allocation * (boundary - from));
      project.pending = 0;
      if (project.progress === work) project.allocation = 0;
    }
    project.pending += project.allocation * (to - Math.max(boundary, from));
  }
}

export function applyCommand(divine, key, action, amount, definitions = branches, canStart = false) {
  const project = Object.hasOwn(divine.projects, key) ? divine.projects[key] : canStart ? blankProject() : null;
  if (!project) throw new Error("Évolution inconnue.");
  const { work, upkeep } = definitions[key.split("/")[1]];
  const acquired = project.progress === work * cycle;
  if (action === "allocate") {
    if (acquired || !Number.isSafeInteger(amount) || amount < 0 ||
        amount > power(divine, definitions).available + project.allocation) throw new Error("Allocation impossible.");
    if (amount === project.allocation) return false;
    project.allocation = amount;
    divine.projects[key] = project;
  } else {
    if (amount !== null || !["activate", "deactivate"].includes(action) || !acquired) {
      throw new Error("Cette évolution doit d’abord être acquise.");
    }
    const active = action === "activate";
    if (active === project.active) return false;
    if (active && power(divine, definitions).available < upkeep) throw new Error("Puissance disponible insuffisante.");
    project.active = active;
  }
  return true;
}

export function activeRenewalLevels(id, projects) {
  let active = 0;
  for (let level = 1; Object.hasOwn(projects, renewalKey(id, level)); level++) {
    if (projects[renewalKey(id, level)].active) active++;
  }
  return active;
}

export function effectiveRule(source, natural, projects, production) {
  const active = (branch) => projects[source.id + "/" + branch]?.active;
  const need = source.type === "spring" ? "water" : "food";
  return {
    ...natural,
    maxStock: active("capacity") ? branches.capacity[source.type] : natural.maxStock,
    renewalAmount: production ? natural.renewalAmount + production.perLevel * activeRenewalLevels(source.id, projects) :
      active("renewal") ? branches.renewal[source.type] : natural.renewalAmount,
    effects: { [need]: active("effect") ? branches.effect[source.type] : natural.effects[need] },
  };
}
