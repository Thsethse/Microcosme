export const $ = selector => document.querySelector(selector);
export function el(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
export function say(text, error = false) {
  $("#status").className = error ? "error" : "";
  $("#status").textContent = text;
}
export const fail = e => say("Refus · " + e.message, true);
export const guard = action => async event => {
  try { await action(event); }
  catch (e) { fail(e); }
};
export function button(text, fn, pressed, primary = false) {
  const b = el("button", text, primary ? "primary" : "");
  if (pressed != null) b.setAttribute("aria-pressed", pressed);
  b.onclick = guard(fn);
  return b;
}
export function row(...children) {
  const box = el("div", "", "row");
  box.append(...children);
  return box;
}
export function field(title, control) {
  const label = el("label", title);
  label.append(control);
  return label;
}
export function input(title, value, change, type = "number", step = "any") {
  const control = el("input");
  Object.assign(control, { type, value, step });
  control.onchange = guard(() => {
    try { change(type === "number" ? control.valueAsNumber : control.value); }
    catch (e) { control.value = value; throw e; }
  });
  const label = field(title, control);
  if (type !== "number" || title === "Graine") return label;
  const tick = /Unité monde/.test(title) ? .001 :
    /×$|0–1|Courbure|Asymétrie|Effilement|Arrondi|Irrégularité|Ouverture \(|Min$|Max$|Support|Direction|Enveloppe|Répétition/.test(title) ? .05 : 1;
  const stepper = el("div", "", "stepper");
  const pair = [-1,1].map(sign => {
    const b = button(sign === 1 ? "+" : "−", () => {
      const next = +(control.valueAsNumber + sign*tick).toFixed(6);
      change(next);
      control.value = next;
    });
    b.setAttribute("aria-label", (sign === 1 ? "Augmenter " : "Diminuer ") + title);
    return b;
  });
  stepper.append(label, row(...pair));
  return stepper;
}
export function select(title, values, current, action) {
  const control = el("select");
  for (const [key, label] of Object.entries(values)) control.add(new Option(label, key));
  control.value = current;
  control.onchange = guard(() => {
    try { action(control.value); } catch (e) { control.value = current; throw e; }
  });
  return field(title, control);
}
export function fold(title, ...children) {
  const box = el("details");
  box.append(el("summary", title), ...children);
  return box;
}
export const options = choices => Object.fromEntries(choices.map(k => [k, k]));
