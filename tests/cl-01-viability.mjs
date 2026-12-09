import { cycle } from "../preview/j02/economy.mjs";
import { night } from "../preview/j03/rest.mjs";
import * as edition from "../preview/cl-01/story.mjs";
import { seeds, trajectory } from "./j03-viability.mjs";

function compose(game, source, founder, actions) {
  const { world } = game;
  const api = world.guidance.prayerWorkshop;
  const target = world.state.resources[source].cell;
  const recipient = world.state.people.find((person) => person.id === founder && !person.death && person.pos !== target) ??
    world.state.people.find((person) => !person.death && person.pos !== target);
  if (!recipient) return;
  const settings = { destination: target };
  const price = api.quote(recipient.id, "sign", settings).cost;
  const id = api.create(recipient.id, "sign", settings, null, "comparaison-signe");
  actions.push({ minute: cycle, intervention: id, mode: "sign", actor: recipient.id, price });
}

function afterStep(game, actions) {
  const { world } = game;
  const { elapsed } = world.divine;
  if (elapsed < cycle * 2 || elapsed % 15 || night(world.state.time)) return;
  const api = world.guidance.prayerWorkshop;
  for (const { open } of api.prayers()) {
    const { actor, id: prayer } = open;
    const person = world.state.people.find(({ id }) => id === actor);
    const need = open.facts.need;
    const landmark = api.landmarks(actor)[0]?.id;
    const modes = [
      ["gift", { need, amount: 10 }, person.body[need] <= 45 && api.limits(actor, "gift", need).max >= 10],
      ["vision", { landmark, direction: "E", hours: 1 }, Boolean(landmark) && world.divine.power().available >= 5],
      ["exaltation", { capacity: "speed", intensity: 20, hours: 1 }, world.divine.power().available >= 4],
    ];
    const option = modes.find(([mode, , valid]) => valid && !actions.some((entry) => entry.mode === mode));
    if (!option) continue;
    const [mode, settings] = option;
    const id = api.create(actor, mode, settings, prayer, "comparaison-" + mode);
    actions.push({ minute: elapsed, intervention: id, mode, actor, prayer, settings });
  }
}

for (const seed of seeds) for (const intervention of [false, true]) {
  console.log(JSON.stringify(trajectory(seed, intervention, { edition, compose, afterStep })));
}
