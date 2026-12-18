import { stream } from "../cl-02-morphologie/contract.mjs";
import { prepare, paint } from "../cl-02-morphologie/canvas.mjs";

// Médaillons à la résolution de la planche. Toute géométrie est interprétée par L01.
const cache = new WeakMap();
function sprite(item, unit) {
  const { model, individual } = item;
  const previous = cache.get(individual);
  if (previous?.unit === unit) return previous;
  const { xMin, yMin, width, height } = individual.graphic.bounds;
  const scale = unit * model.traits.unit * individual.context.scale;
  const image = document.createElement("canvas");
  image.width = Math.ceil(width * scale) + 4;
  image.height = Math.ceil(height * scale) + 4;
  const ctx = image.getContext("2d");
  const x = xMin * scale - 2, y = -(yMin + height) * scale - 2;
  ctx.setTransform(scale, 0, 0, -scale, -x, -y);
  paint(ctx, prepare(model, individual), individual);
  const stamp = { image, unit, x, y };
  cache.set(individual, stamp);
  return stamp;
}

function ellipse(ctx, x, y, w, h, fill, angle = 0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
  ctx.fill();
}

function soil(ctx, view, unit, base) {
  const { plan, items } = view;
  const random = stream("sol", plan.definition.seed);
  const { width, height } = ctx.canvas;
  const bg = ctx.createLinearGradient(0, 0, width * .45, height);
  bg.addColorStop(0, "#819566");
  bg.addColorStop(.52, "#c8c883");
  bg.addColorStop(1, "#a9b980");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  for (const item of items) {
    const { type, world } = item.individual.objective;
    const [x, y] = base(item);
    const r = unit * (type === "tree" ? 1.5 + world.width * .55 : 1.5);
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r);
    patch.addColorStop(0, type === "tree" ? "#214933ba" : type === "spring" ? "#f5da99" : "#6f8e4566");
    patch.addColorStop(1, "#52743e00");
    ctx.fillStyle = patch;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 4000; i++) {
    const r = unit * (.01 + random() ** 5 * .22);
    ellipse(ctx, random() * width, random() * height, r, r * .38,
      i % 2 ? "#fff3ad20" : "#27482416", random() - .5);
  }
  for (const item of items) {
    const [x, y] = base(item);
    const w = item.individual.objective.world.width * unit;
    ellipse(ctx, x, y, w * .46, unit * .19, "#25423229");
    ellipse(ctx, x, y, w * .30, unit * .12, "#1c361f38");
  }
}

// Cadrer toutes les silhouettes, même après retrait. Le cadre de comparaison
// reste celui de l'initialisation, sans changement de zoom à la relecture.
export function frame(plan) {
  let left = -1.5, right = plan.site.width + .5;
  let top = -3.27, bottom = plan.site.height + .08;
  for (const { individual, model, x, y, dx, dy, mirror } of plan.items) {
    const { xMin, yMin, width, height } = individual.graphic.bounds;
    const k = model.traits.unit * individual.context.scale;
    const x0 = x + dx + (mirror ? -xMin - width : xMin) * k;
    left = Math.min(left, x0 - .16);
    right = Math.max(right, x0 + width * k + .16);
    top = Math.min(top, y + dy - (yMin + height) * k - .16);
    bottom = Math.max(bottom, y + dy - yMin * k + .16);
  }
  const unit = Math.min(1200 / (right - left), 760 / (bottom - top));
  return { left, top, unit, width: Math.round(unit * (right - left)), height: Math.round(unit * (bottom - top)) };
}

// Échelonner les dessins complexes en interface. La mesure groupée utilise les
// mêmes tracés et la même résolution, sans inclure les attentes entre images.
export async function prepareScene(plan, active = () => true) {
  const { unit } = frame(plan);
  let cost = 0;
  for (const item of plan.items) {
    if (cache.has(item.individual)) continue;
    if (cost && cost + item.individual.metrics.cost > 720) {
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (!active()) return;
      cost = 0;
    }
    sprite(item, unit);
    cost += item.individual.metrics.cost;
  }
}

export function paintPlace(canvas, view, overlay = "", light = null) {
  const { site } = view.plan, { items, space } = view;
  const { unit, left, top, width, height } = frame(view.plan);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const base = ({ x, y, dx = 0, dy = 0 }) => [(x + dx - left) * unit, (y + dy - top) * unit];
  soil(ctx, view, unit, base);
  if (light?.sun) {
    // Une silhouette projetée au pied de chaque objet. Réflexion de la forme
    // avant projection pour conserver la même direction dans tout le lieu.
    const mask = document.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const shade = mask.getContext("2d");
    for (const item of items) {
      if (["ground", "spring"].includes(item.model.family)) continue;
      const { image, x, y } = sprite(item, unit);
      shade.setTransform(item.mirror ? -1 : 1, 0, -light.shadow.x, -light.shadow.y, ...base(item));
      shade.drawImage(image, x, y);
    }
    shade.resetTransform();
    shade.globalCompositeOperation = "source-in";
    shade.fillStyle = "rgba(25,33,51," + (.14 + .26 * light.day) + ")";
    shade.fillRect(0, 0, width, height);
    ctx.drawImage(mask, 0, 0);
    mask.width = 0;
  }
  const ordered = [...items].sort((a, b) => a.y + a.dy - b.y - b.dy);
  for (const item of ordered) {
    const { image, x, y } = sprite(item, unit);
    ctx.save();
    ctx.translate(...base(item));
    if (item.mirror) ctx.scale(-1, 1);
    ctx.drawImage(image, x, y);
    ctx.restore();
  }
  light?.grade(ctx, light);
  if (overlay === "path") {
    const path = site.path;
    for (const { x, y, cell } of site.cells) {
      const [u, v] = base({ x, y });
      ctx.fillStyle = path.has(cell) ? "#fcf3b998" : space.reached.has(cell) ? "#fbf6ce25" : "#492a24aa";
      ctx.fillRect(u - unit * .48, v - unit * .48, unit * .96, unit * .96);
      if (path.has(cell)) ellipse(ctx, u, v, unit * .08, unit * .08, "#24543a");
    }
  }
  for (const item of items) {
    if (overlay === "group" ? !item.group : !item.feature) continue;
    const [x, y] = base(item);
    const r = overlay === "group" ? .66 : 1.18;
    ctx.lineWidth = unit * .05;
    ctx.beginPath();
    ctx.ellipse(x, y, unit * r, unit * r * .65, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffffdf";
    ctx.stroke();
  }
}
