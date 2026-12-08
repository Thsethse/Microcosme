import { clamp } from "../mp05-dev/biology.mjs";
import { initialResources, makeResource, renew } from "../mp05-dev/ecology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { applyCommand, branches, credit, cycle, effectiveRule, power, projectsFor, renewalKey } from "./economy.mjs";

export const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

export function createLedger(domain, startedAt, additionalBranches) {
  let sources = initialResources(startedAt, domain.sites, domain.passable);
  const natural = Object.fromEntries(Object.values(sources).map(({ id, rule }) => [id, rule]));
  const projects = projectsFor(domain.sites);
  const recognitions = [];
  const portions = new Map();
  const reservations = new Map();
  const { production } = domain;
  const definitions = production ? { ...branches, ...additionalBranches, renewal: production.project } :
    additionalBranches ? { ...branches, ...additionalBranches } : branches;
  const accounting = { projects, recognitions, reservations };
  const balance = () => power(accounting, definitions);
  const stocks = new Map(Object.values(sources).map(({ id, stock }) => [id,
    Array.from({ length: stock }, () => ({ at: startedAt, source: id, causes: [] }))]));
  let time = startedAt;
  let lastConsumption = 0;

  function advance(at, observe) {
    credit(projects, time - startedAt, at - startedAt, definitions);
    time = at;
    renew(sources, time, observe, (source, cycles) => {
      const base = natural[source.id];
      const { rule } = source;
      const rations = stocks.get(source.id);
      for (let cycle = 0; cycle < cycles && source.stock < rule.maxStock; cycle++) {
        const amount = Math.min(rule.renewalAmount, rule.maxStock - source.stock);
        const naturalRoom = Math.max(0, base.maxStock - source.stock);
        for (let i = 0; i < amount; i++) {
          const causes = [];
          if (i >= naturalRoom) causes.push("capacity");
          if (i >= base.renewalAmount) causes.push("renewal");
          rations.push({ at: source.nextRenewal + cycle * rule.renewalMinutes, source: source.id, causes });
        }
        source.stock += amount;
      }
    });
  }

  function command({ key, action, amount }) {
    const [id, branch, number] = key.split("/");
    const level = Number(number);
    const canStart = production && action === "allocate" && branch === "renewal" && Object.hasOwn(natural, id) &&
      Number.isSafeInteger(level) && level > 1 && key === renewalKey(id, level) &&
      projects[renewalKey(id, level - 1)]?.progress === production.project.work * cycle;
    if (!applyCommand(accounting, key, action, amount, definitions, canStart)) return false;
    const source = sources[id];
    if (source) source.rule = effectiveRule(source, natural[id], projects, production);
    return true;
  }

  function take(id, committed) {
    const ration = stocks.get(id)?.shift();
    if (!ration) throw new Error("Ration manquante.");
    if (!committed) sources[id].stock--;
    return ration;
  }

  function harvest({ source, event }, committed = false) {
    const ration = take(source, committed);
    portions.set(event, { ration, effect: ration.effect ?? sources[source].rule.effects.food, source });
  }

  function effects(source, harvest) {
    return harvest == null ? sources[source].rule.effects : { food: portions.get(harvest).effect };
  }

  function returned({ harvest, source, cell }, committed = false) {
    const held = portions.get(harvest);
    if (!held) throw new Error("Portion retournée inconnue.");
    const original = sources[held.source];
    const expected = original.cell === cell && stocks.get(original.id).length < original.rule.maxStock ?
      original.id : "fruit-depose:" + harvest;
    if (source !== expected) throw new Error("Lieu de restitution invalide.");
    const ration = { ...held.ration, effect: held.effect };
    if (source === original.id) {
      stocks.get(source).push(ration);
      if (!committed) original.stock++;
    } else {
      if (!committed) sources[source] = makeResource({ id: source, type: "shrub", cell,
        properties: { ...original.rule, effects: { food: held.effect }, initialStock: 1, maxStock: 1,
          renewalMinutes: 0, renewalAmount: 0 } }, time, domain.passable);
      sources[source].rule = { ...sources[source].rule, effects: { food: held.effect } };
      stocks.set(source, [ration]);
    }
    portions.delete(harvest);
  }

  function consume({ source, actor, event, harvest, before, received, grant, at }, emitRecognition) {
    if (!Number.isSafeInteger(event) || event <= lastConsumption) throw new Error("Consommation déjà traitée.");
    const held = harvest === null ? null : portions.get(harvest);
    if (harvest !== null && held?.source !== source || harvest === null && sources[source]?.type !== "spring") {
      throw new Error("Origine de consommation invalide.");
    }
    const need = held ? "food" : "water";
    const effect = effects(source, harvest)[need];
    if (received !== clamp(before + effect) - before) throw new Error("Effet reçu invalide.");
    const ration = held ? held.ration : take(source, Boolean(emitRecognition));
    if (held) portions.delete(harvest);
    lastConsumption = event;
    const baseline = clamp(before + P01.resources[sources[source].type].effects[need]) - before;
    const extra = received - baseline;
    const qualified = (ration.causes.length > 0 && received > 0) || extra >= 5;
    if (!qualified) {
      if (grant !== null) throw new Error("Reconnaissance sans bénéfice.");
      return null;
    }
    const facts = { need, harvest, before, received, baseline, extra, ration,
      amount: 1 };
    const id = emitRecognition ? emitRecognition(facts) : grant;
    if (!Number.isSafeInteger(id) || id <= event) throw new Error("Reconnaissance sans cause.");
    const proof = { id, at, actor, source, consumption: event, ...facts };
    recognitions.push(proof);
    return proof;
  }

  return {
    get sources() { return sources; },
    bind(actual) { sources = actual; },
    natural, projects, recognitions, portions, advance, command, harvest, effects, returned, consume, reservations, balance,
  };
}
