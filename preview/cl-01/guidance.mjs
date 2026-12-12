import { guidance as j03, openGuidance } from "../j03/guidance.mjs";
import { openInterventions } from "./interventions.mjs";
import { prayerRules } from "./prayers.mjs";
import { parameters } from "./parameters.mjs";
import { account, changeFaith, emptyRegister, eventTypes, replay, validateAccount, validateState } from "./register.mjs";

export const guidance = {
  ...j03,
  prayerRules,
  eventTypes: [...j03.eventTypes, ...eventTypes],
  initialize(state, domain) {
    j03.initialize(state, domain);
    state.guidance.cl = emptyRegister();
  },
  open(env) {
    const engine = openGuidance(env, openInterventions);
    const create = engine.controls.create;
    const cancel = engine.controls.cancel;
    engine.controls.create = (mode, target, property, actor) => {
      if (mode !== "sign") return create(mode, target, property, actor ?? null);
      const site = engine.controls.objects().find(({ id, active }) => id === target && active !== false);
      if (!site || !actor || property != null) {
        throw new Error("Un parcours de signes demande une destination et un habitant, sans propriété révélée.");
      }
      return engine.controls.prayerWorkshop.create(actor, mode, { destination: site.cell }, null, crypto.randomUUID());
    };
    engine.controls.cancel = (id) => engine.controls.prayerWorkshop.cancel(id) || cancel(id);
    return engine;
  },
  account(ledger, entry, domain) {
    if (entry.kind === "cl-prayer") account(ledger, entry, domain);
    else j03.account(ledger, entry, domain);
  },
  recognized(ledger, actor) {
    changeFaith(replay(ledger).data, actor, parameters.faith.experience.beneficial);
  },
  validateAccount(ledger, entry, domain, state, checks) {
    if (entry.kind === "cl-prayer") return validateAccount(ledger, entry, domain, state, checks);
    if (!j03.validateAccount(ledger, entry, domain, state, checks)) return false;
    if (entry.action === "award") guidance.recognized(ledger, entry.proof.actor);
    return true;
  },
  validate(state, domain, checks, ledger) {
    j03.validate(state, domain, checks, ledger);
    validateState(state, ledger);
  },
};
