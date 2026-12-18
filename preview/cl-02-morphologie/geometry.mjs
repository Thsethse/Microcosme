import { between, round, stream, requireValid, seedValid, describe } from "./contract.mjs";
import { validate } from "./validate.mjs";

const radians = degrees => degrees * Math.PI / 180;
const point = (x, y) => [round(x), round(y)];
const signed = random => random() * 2 - 1;
const clamp = x => Math.max(0, Math.min(1, x));

function sample(parameters, seed, amplitude) {
  const values = {};
  for (const [key, p] of Object.entries(parameters)) {
    const random = stream("group", seed, p.group);
    const u = random();
    const t = p.distribution === "center" ? (u + random()) / 2 : p.distribution === "low" ? u * u : u;
    const base = ["stature", "spread"].includes(key) ? 1 : 0;
    values[key] = round(base + amplitude * (p.min + t * (p.max - p.min) - base));
  }
  return values;
}

// Deux bords monotones le long de l'axe local. Les enfants utilisent exactement ce même axe.
function contour(part, map, random) {
  const { shape, taper = 0, irregularity = 0, round: rounding = 0 } = part;
  const oval = shape === "ellipse" || shape === "organic";
  const n = oval ? 20 : part.surface === "flat" ? 5 : shape === "segment" ? 9 : part.surface === "facet" ? 5 : 12;
  const left = [], right = [];
  const phase = random() * 2 * Math.PI;
  for (let i = 0; i <= n; i++) {
    const t = oval ? (1 - Math.cos(Math.PI * i / n)) / 2 : i / n;
    const arc = Math.sqrt(Math.max(0, 4 * t * (1 - t)));
    let radius = oval ? arc : 1;
    if (shape === "triangle") radius = 1 - t;
    if (shape === "trapezoid" && part.taper === undefined) radius = 1 - .45 * t;
    const r = .5 * (radius + (arc - radius) * rounding) * (1 - t * taper);
    const lobe = shape === "organic" ? .105 * Math.sin(phase + t * 21) : 0;
    left.push(map(t, -r * (1 + lobe + irregularity * signed(random))));
    right.push(map(t, r * (1 - lobe + irregularity * signed(random))));
  }
  return left.concat(right.reverse());
}

function offset(link, i, rules, random) {
  const { repeat: r, at, x = 0, y = 0, angle = 0 } = link;
  if (!r) return { at, x, y, angle, scale: 1 };
  const t = r.count === 1 ? .5 : i / (r.count - 1);
  const u = t - .5;
  const result = { at, x, y, angle, scale: 1 + .21 * rules.transform * signed(random) };
  switch (r.mode) {
    case "tiers":
      result.at += t * r.spacing;
      result.angle += (i % 2 ? -1 : 1) * r.turn;
      break;
    case "linear":
      result.x += u * r.spacing;
      result.angle += u * r.turn;
      break;
    case "radial":
      result.angle += (Math.abs(r.turn) === 360 ? i / r.count : u) * r.turn;
      result.x += Math.sin(radians(result.angle)) * r.spacing;
      result.y += Math.cos(radians(result.angle)) * r.spacing;
      break;
    case "scatter": {
      const bearing = 2 * Math.PI * random(), distance = Math.sqrt(random()) * r.spacing;
      result.x += Math.cos(bearing) * distance;
      result.y += Math.sin(bearing) * distance * .42;
      result.angle += signed(random) * r.turn;
      break;
    }
  }
  result.angle += signed(random) * 12 * rules.asymmetry;
  if (link.envelope) result.scale *= 1 - rules.envelope * t;
  return result;
}

export function realize(model, seed = 0, amplitude = .65, context = { scale: 1 }, onAnchor) {
  const metrics = validate(model);
  requireValid(seedValid(seed) && between(amplitude, 0, 1) && context && Object.keys(context).length === 1 &&
    between(context.scale, .1, 10), "Graine, amplitude ou contexte invalide.");
  const { rules, transform, components } = model;
  const params = sample(model.parameters, seed, amplitude);
  const angle = radians(transform.angle + params.tilt);
  const project = ([x, y]) => point((x * Math.cos(angle) + y * Math.sin(angle)) * transform.x * params.spread,
    (y * Math.cos(angle) - x * Math.sin(angle)) * transform.y * params.stature);
  const shapes = [], intervals = [];
  let xMin = Infinity, xMax = -Infinity, yMin = Infinity, yMax = -Infinity;

  function expand(links, parent, path) {
    links.forEach((link, slot) => {
      const part = components[link.to];
      for (let i = 0; i < (link.repeat?.count ?? 1); i++) {
        const key = path + "/" + slot + "-" + i;
        const random = stream(model.seed, model.profile, key);
        const individual = stream("individual", seed, key);
        const pose = offset(link, i, rules, random);
        const scale = pose.scale * (link.scale ?? 1) * parent.scale *
          (1 + signed(individual) * .1 * amplitude * rules.transform);
        const h = part.height * scale;
        let w = part.width * scale;
        // Réduire les axes secondaires par rapport à la section du porteur.
        if (part.shape === "segment" && parent.stem) {
          const section = parent.width * (1 - pose.at * parent.taper);
          w -= rules.taper * Math.max(0, w - section * .88);
        }
        const orientation = parent.angle * (1 - (link.upright ?? 0) * rules.direction) +
          pose.angle + amplitude * signed(individual) * 6 * rules.asymmetry;
        const a = radians(orientation), sin = Math.sin(a), cos = Math.cos(a);
        const drift = (1 - rules.support) * .28 * w * signed(random);
        const origin = parent.map(pose.at, 0, pose.x * parent.scale + drift, pose.y * parent.scale);
        const pivot = part.pivot ?? 0;
        const spine = t => (part.bend ?? 0) * h * t * (1 - t) * 2 + (part.skew ?? 0) * w * t;
        const map = (t, side = 0, dx = 0, dy = 0) => {
          const x = side * w + spine(t) - spine(pivot) + dx, y = (t - pivot) * h + dy;
          return [origin[0] + cos * x + sin * y, origin[1] + cos * y - sin * x];
        };
        const points = contour(part, map, random).map(project);
        let twiceArea = 0, left = Infinity, right = -Infinity;
        for (let k = 0; k < points.length; k++) {
          const [x, y] = points[k], [nx, ny] = points[(k + 1) % points.length];
          twiceArea += x * ny - nx * y;
          left = Math.min(left, x);
          right = Math.max(right, x);
          yMin = Math.min(yMin, y);
          yMax = Math.max(yMax, y);
        }
        requireValid(Number.isFinite(twiceArea) && Math.abs(twiceArea) > .0001, "Géométrie inutilisable · " + link.to);
        xMin = Math.min(xMin, left);
        xMax = Math.max(xMax, right);
        if (part.cover) intervals.push([left, right]);
        const layer = parent.layer + (link.layer ?? 0);
        const index = shapes.length;
        // Jacobienne locale de l’attache pour l’éditeur. Aucun changement de
        // géométrie ni de référence pour les consommateurs historiques.
        if (onAnchor) {
          const delta = (x, y) => project(parent.map(pose.at, 0,
            (pose.x+x)*parent.scale + drift, (pose.y+y)*parent.scale)).map((v,i) => v-project(origin)[i]);
          onAnchor(index, delta(1,0), delta(0,1));
        }
        shapes.push({ index, parent: parent.index, component: link.to, layer, at: round(pose.at),
          anchor: project(origin), base: project(map(0)), tip: project(map(1)), center: project(map(.5)),
          points, tone: round(signed(random) * 8), textureSeed: Math.floor(random() * 2 ** 32) });
        expand(part.links, { map, scale, angle: orientation, index, width: w,
          stem: part.shape === "segment", taper: part.taper ?? 0, layer }, key);
      }
    });
  }
  expand(model.roots, { map: (t, s, x, y) => [x, y], angle: 0, scale: 1, index: null, layer: 0 }, "");
  const bounds = { xMin, yMin, width: round(xMax - xMin), height: round(yMax - yMin) };
  requireValid(between(bounds.width, .01, 5000) && between(bounds.height, .01, 5000), "Étendue inutilisable.");
  // Union des intervalles horizontaux désignés. Les trouées entre couronnes sont exclues.
  let edge = -Infinity, coverWidth = 0;
  for (const [left, right] of intervals.sort((a, b) => a[0] - b[0])) {
    coverWidth += Math.max(0, right - Math.max(edge, left));
    edge = Math.max(edge, right);
  }
  const { objective, characteristics, morphology } = describe(model, bounds, context, model.palette.label, round(coverWidth));
  return { id: [model.id, seed, amplitude, context.scale].join("/"), modelId: model.id, version: model.version,
    seed, amplitude, context: { ...context }, params, metrics, objective, characteristics, morphology,
    graphic: { bounds, shapes, palette: structuredClone(model.palette) } };
}
