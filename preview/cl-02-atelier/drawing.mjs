import { prepare, paint } from "../cl-02-morphologie/canvas.mjs";
import { prepareScene, paintPlace } from "../cl-02-compositions/canvas.mjs";
import { figure } from "./model.mjs";
import { lighting, grade } from "./light.mjs";

// Le catalogue et les instantanés gardent leurs définitions en mémoire.
// Seuls deux lots de tracés peuvent rester chauds, même après un long défilement.
const cache = new Map();
export const frame = () => new Promise(resolve => requestAnimationFrame(resolve));

export function drawing(data) {
  if (!cache.has(data)) {
    const transforms = [], addresses = [];
    const individual = figure(data, (i, x, y) => { transforms[i] = [x, y]; });
    // Même parcours en profondeur que realize, avant le tri des calques.
    function walk(links, owner) {
      links.forEach((link, index) => {
        for (let i = 0; i < (link.repeat?.count ?? 1); i++) {
          addresses.push([owner, index]);
          walk(data.model.components[link.to].links, link.to);
        }
      });
    }
    walk(data.model.roots, "");
    if (cache.size >= 12) cache.delete(cache.keys().next().value);
    cache.set(data, { individual, addresses, transforms });
  }
  const result = cache.get(data);
  cache.delete(data);
  cache.set(data, result);
  return result;
}

export const unit = data => data.model.traits.unit * data.context.scale;
export function common(batch, width, height) {
  return Math.min(...batch.map(data => {
    const bounds = drawing(data).individual.graphic.bounds;
    return .84 * Math.min(width / bounds.width, height / bounds.height) / unit(data);
  }));
}

export async function paintModel(canvas, data, hour, scale, address, grid = false, active = () => true) {
  const view = drawing(data), { individual, addresses } = view;
  const paths = view.paths ??= prepare(data.model, individual);
  const { width, height } = canvas, ctx = canvas.getContext("2d");
  const box = individual.graphic.bounds, k = scale * unit(data);
  const x = width / 2 - k * (box.xMin + box.width / 2);
  const y = height / 2 + k * (box.yMin + box.height / 2);
  ctx.resetTransform();
  ctx.fillStyle = "#eeefe5";
  ctx.fillRect(0, 0, width, height);
  if (grid) {
    ctx.fillStyle = "#c0cebc";
    for (let i = (x % scale + scale) % scale; i < width; i += scale) ctx.fillRect(i, 0, 1, height);
    for (let i = (y % scale + scale) % scale; i < height; i += scale) ctx.fillRect(0, i, width, 1);
  }
  ctx.save();
  ctx.setTransform(k, 0, 0, -k, x, y);
  // Rendre la main aussi au milieu d’un grand spécimen. Même ordre de
  // calques et mêmes traitements que le dessin groupé.
  let start = performance.now();
  for (let i = 0; i < paths.length; i += 96) {
    if (i && performance.now() - start >= 12) {
      await frame();
      if (!active()) { ctx.restore(); return; }
      start = performance.now();
    }
    paint(ctx, paths.slice(i, i + 96), individual);
  }
  ctx.restore();
  grade(ctx, lighting(hour));
  if (address) {
    ctx.save();
    ctx.setTransform(k, 0, 0, -k, x, y);
    ctx.strokeStyle = "#d1661b";
    ctx.lineWidth = 2 / k;
    for (const { path, shape } of paths) {
      if (addresses[shape.index].join() === address.join()) ctx.stroke(path);
    }
    ctx.restore();
  }
  return {
    k,
    offset(address, point, dx, dy) {
      const match = shape => addresses[shape.index].join() === address.join();
      const entry = paths.find(p => match(p.shape) && ctx.isPointInPath(p.path, (point[0]-x)/k, (y-point[1])/k, "evenodd"))
        ?? paths.find(p => match(p.shape));
      const [[a,b],[c,d]] = view.transforms[entry.shape.index];
      const det = k * (a*d - b*c);
      if (!det) throw new Error("Échelle locale insuffisante.");
      return [(d*dx + c*dy)/det, (-b*dx - a*dy)/det];
    },
    hit(px, py) {
      for (let i = paths.length - 1; i >= 0; i--) {
        if (ctx.isPointInPath(paths[i].path, (px - x) / k, (y - py) / k, "evenodd"))
          return addresses[paths[i].shape.index];
      }
    },
  };
}

export async function landscape(canvas, view, hour, overlay, active) {
  await prepareScene(view.plan, active);
  if (active()) paintPlace(canvas, view, overlay, { ...lighting(hour), grade });
}

// Mise à l'échelle CSS de la planche entière. Les marges object-fit
// sont retirées avant le test de contour ou la conversion en unités locales.
export function position(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const fit = Math.min(rect.width / canvas.width, rect.height / canvas.height);
  return [(event.clientX - rect.left - rect.width / 2) / fit + canvas.width / 2,
    (event.clientY - rect.top - rect.height / 2) / fit + canvas.height / 2];
}
