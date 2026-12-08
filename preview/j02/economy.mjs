import { P01 } from "../mp05-dev/profile.mjs";

export const cycle = P01.minutesPerDay;
export const branches = Object.freeze({
  capacity: Object.freeze({ label: "Capacité", work: 40, upkeep: 15, spring: 10, shrub: 20 }),
  renewal: Object.freeze({ label: "Régénération", work: 60, upkeep: 25, spring: 2, shrub: 4 }),
  effect: Object.freeze({ label: "Effet", work: 50, upkeep: 20, spring: 60, shrub: 30 }),
});

export function projectsFor(sites) {
  return Object.fromEntries(sites.flatMap(({ id }) =>
    Object.keys(branches).map((branch) => [id + "/" + branch, { allocation: 0, progress: 0, pending: 0, active: false }])));
}

export function power({ projects, recognitions }) {
  const total = 100 + recognitions.length;
  let invested = 0;
  let held = 0;
  for (const [id, project] of Object.entries(projects)) {
    invested += project.allocation;
    if (project.active) held += branches[id.split("/")[1]].upkeep;
  }
  return { total, invested, held, available: total - invested - held };
}

export function credit(projects, from, to) {
  const boundary = to - to % cycle;
  for (const [id, project] of Object.entries(projects)) {
    if (boundary > from) {
      const work = branches[id.split("/")[1]].work * cycle;
      project.progress = Math.min(work, project.progress + project.pending + project.allocation * (boundary - from));
      project.pending = 0;
      if (project.progress === work) project.allocation = 0;
    }
    project.pending += project.allocation * (to - Math.max(boundary, from));
  }
}

export function applyCommand(divine, key, action, amount) {
  if (!Object.hasOwn(divine.projects, key)) throw new Error("Évolution inconnue.");
  const project = divine.projects[key];
  const { work, upkeep } = branches[key.split("/")[1]];
  const acquired = project.progress === work * cycle;
  if (action === "allocate") {
    if (acquired || !Number.isSafeInteger(amount) || amount < 0 ||
        amount > power(divine).available + project.allocation) throw new Error("Allocation impossible.");
    if (amount === project.allocation) return false;
    project.allocation = amount;
  } else {
    if (amount !== null || !["activate", "deactivate"].includes(action) || !acquired) {
      throw new Error("Cette évolution doit d’abord être acquise.");
    }
    const active = action === "activate";
    if (active === project.active) return false;
    if (active && power(divine).available < upkeep) throw new Error("Puissance disponible insuffisante.");
    project.active = active;
  }
  return true;
}

export function effectiveRule(source, natural, projects) {
  const active = (branch) => projects[source.id + "/" + branch]?.active;
  const need = source.type === "spring" ? "water" : "food";
  return {
    ...natural,
    maxStock: active("capacity") ? branches.capacity[source.type] : natural.maxStock,
    renewalAmount: active("renewal") ? branches.renewal[source.type] : natural.renewalAmount,
    effects: { [need]: active("effect") ? branches.effect[source.type] : natural.effects[need] },
  };
}
