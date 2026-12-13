import { reaction } from "../cl-01/gift.mjs";
import { button, node } from "../j01/readout.mjs";
import { encounterScene } from "../cl-01/readout.mjs";

const names = { sign: "Signe", vision: "Vision", gift: "Don", exaltation: "Exaltation" };
const gifts = { water: "Ton don a apaisé ma soif.", food: "Ton don a apaisé ma faim.",
  energy: "Ton don m’a rendu des forces." };

export function words(order, proof) {
  if (order.mode === "gift") return gifts[order.settings.need];
  if (proof.discovery) {
    const site = proof.subject.startsWith("source-") ? "une source" : "un arbuste nourricier";
    const guide = order.mode === "sign" ? "En suivant tes lueurs" :
      order.mode === "vision" ? "En suivant ta vision" : "Grâce à l’indication que tu m’as aidé à comprendre";
    return `${guide}, j’ai découvert ${site}.`;
  }
  return order.settings.capacity === "speed" ? "Grâce à toi, j’ai franchi ce passage plus vite." :
    "Tu m’as donné le courage de poursuivre mon chemin.";
}

export function gratitude({ game, drawings, showDialog, checkpoint, changed, closeDialog, tell }) {
  const dialog = document.getElementById("dialog");
  const dismiss = dialog.querySelector('[data-act="close-dialog"]');
  const api = () => game()?.world.guidance.prayerWorkshop;
  const pending = () => api()?.encounter ? api().encounter() : api()?.gratitude();
  let current;
  async function save() {
    try {
      await checkpoint();
    } catch (error) {
      const message = "Reprise automatique indisponible. " + error.message;
      document.getElementById("dialog-body").append(node("p", message, "dialog-message"));
      tell(message);
    }
  }

  async function show(proof, first) {
    current = proof;
    dismiss.hidden = true;
    const session = game();
    const person = session.world.state.people.find((p) => p.id === proof.actor);
    const order = api().orders().find((item) => item.id === proof.intervention);
    const rewarded = proof.amount > 0;
    const pair = node("div", undefined, rewarded ? "encounter gratitude" : "encounter receipt");
    const speech = node("div", undefined, "encounter-words");
    speech.append(node("strong", names[order.mode]), node("p", order.costs ? reaction(order, person) : words(order, proof)));
    if (rewarded) speech.append(node("p", "Merci.", "reception"));
    pair.append(encounterScene(person, session, drawings), speech);
    const collect = rewarded ? button(`Recueillir +${proof.amount} de puissance`, "collect", "primary", proof.id) :
      button("Continuer", "acknowledge", "primary", proof.id);
    collect.disabled = true;
    showDialog(person.name + (rewarded ? " · Gratitude" : " · Réception"), [pair, collect]);
    if (first) await save();
    // A second tap from the preceding encounter must not accept the next one.
    if (!first) await new Promise((resolve) => setTimeout(resolve, 420));
    collect.disabled = false;
    collect.focus({ preventScroll: true });
  }

  return {
    get locked() { return Boolean(current); },
    pending,
    open() {
      const proof = pending();
      if (current || !proof || dialog.open) return;
      show(proof, true);
    },
    async collect(value, control) {
      if (!current || Number(value) !== current.id || !control.isConnected) return;
      control.disabled = true;
      if (!(current.amount ? api().collect(current.id) : api().acknowledge(current.id))) return;
      changed();
      await save();
      const next = pending();
      if (next) return show(next, false);
      current = null;
      dismiss.hidden = false;
      closeDialog();
    },
  };
}
