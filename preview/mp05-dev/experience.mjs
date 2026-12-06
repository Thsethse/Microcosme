import { taskNeeds } from "./cognition.mjs";

export const chronicleLimit = 12;
export const experienceTypes = ["experiment", "confirmation"];

export function rememberMilestone(actor, event) {
  const { type, facts } = event;
  if (facts.task === "social") return;
  const reuse = type === "decision" && facts.evidence?.effect;
  const importantOutcome = type === "outcome" && (facts.status === "failed" ||
    facts.status === "completed" && !["explore", "wait"].includes(facts.task));
  if (!reuse && !importantOutcome && !["discovery", "learning", "terrain-revision", "death"].includes(type)) return;
  const chronicle = actor.chronicle ??= [];
  // The decision remains in the causal window. Keep a single milestone for each retained reuse.
  if (reuse && chronicle.some((item) => item.type === "decision" &&
      item.facts.evidence.effect === facts.evidence.effect && item.target === event.target)) return;
  if (importantOutcome && chronicle.some((item) => item.type === type && item.target === event.target &&
      item.facts.status === facts.status && item.facts.task === facts.task)) return;
  chronicle.push(event);
  if (chronicle.length > chronicleLimit) chronicle.shift();
}

export function recordExperience(person, source, effect, result, emit, saturated, acquired) {
  const need = taskNeeds[source.rule.task];
  const observed = effect[need];
  if (!(observed > 0)) return;
  const { id, type } = source;
  const { categories, effects } = person.memory;
  const instance = type === "ground" ? null : effects[id];
  const category = categories[type];
  const basis = instance ?? category;
  const estimate = saturated ? Math.max(observed, basis?.estimate ?? 0) : observed;
  const changed = !basis || Math.abs(estimate - basis.estimate) > 1e-8;
  const fields = { need, observed, category: type };
  const report = (stage) => emit({ type: stage, actor: person.id, target: id, because: result.id, facts: fields });
  if (!instance && (type !== "ground" || !category)) report("experiment");
  const experience = report(changed ? "learning" : "confirmation");
  const knowledge = (prior) => ({ need, estimate, count: (prior?.count ?? 0) + 1,
    firstAt: prior?.firstAt ?? result.at, at: result.at, source: id,
    origin: "experience-directe", result: result.id, event: experience.id });
  if (type !== "ground") {
    if (changed || !instance) {
      effects[id] = knowledge(instance);
      acquired?.(experience, person, "effect", id, instance?.event, instance?.estimate, estimate, !instance && saturated && basis?.estimate > observed ? basis.event : null);
    }
    else instance.count++;
  }
  const updatesCategory = !category || (saturated ? observed > category.estimate + 1e-8 :
    Math.abs(observed - category.estimate) > 1e-8);
  if (changed && updatesCategory) {
    categories[type] = knowledge(category);
    acquired?.(experience, person, "category", type, category?.event, category?.estimate, estimate, saturated && basis?.estimate > observed ? basis.event : null);
  }
  else if (category) category.count++;
}
