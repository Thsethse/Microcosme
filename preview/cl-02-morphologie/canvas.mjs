import { stream, requireValid, between } from "./contract.mjs";

// Le cache appartient au consommateur. Les tracés restent dans le repère du modèle, Y vers le haut.
function polygon(path, points) {
  path.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) path.lineTo(...points[i]);
  path.closePath();
}

function treatment(part, shape) {
  const { points, center, base, tip } = shape;
  const path = new Path2D();
  polygon(path, points);
  if (part.cut) polygon(path, points.map(p => p.map((v, i) => center[i] + (v - center[i]) * part.cut)));
  if (!part.surface || ["flat", "smooth"].includes(part.surface)) return { path, shape, part };
  const accents = new Path2D();
  const random = stream("surface", shape.textureSeed);
  const mid = Math.floor(points.length / 4);
  const across = (i, ratio) => points[i].map((v, j) => v + (points[points.length - 1 - i][j] - v) * ratio);
  if (part.surface === "grain") {
    for (let i = 0; i < 16; i++) {
      const row = 1 + Math.floor(random() * (mid * 2 - 2));
      const [x, y] = across(row, random());
      const size = Math.hypot(tip[0] - base[0], tip[1] - base[1]) * (.014 + random() * .045);
      accents.moveTo(x, y);
      accents.ellipse(x, y, size * 1.65, size, -.9 + random() * 1.8, 0, Math.PI * 2);
    }
  } else if (part.surface === "fibres") {
    for (let i = 0; i < 6; i++) {
      const t = random();
      polygon(accents, [across(0, t), across(mid, t + .13), across(mid * 2, t), across(mid, t)]);
    }
  } else if (part.surface === "facet") {
    polygon(accents, [points[1], across(mid, .64), points[mid * 2 + 3], points[mid * 2]]);
  }
  return { path, accents, shape, part };
}

export function prepare(model, individual) {
  requireValid(model.id === individual.modelId && model.version === individual.version, "Référence de dessin incompatible.");
  return individual.graphic.shapes.map(shape => treatment(model.components[shape.component], shape))
    .sort((a, b) => a.shape.layer - b.shape.layer || a.shape.index - b.shape.index);
}

const percent = x => Math.max(0, Math.min(100, x));
export function color([h, s, l], params, tone = 0) {
  return "hsl(" + (h + params.hue) + ", " + percent(s + params.saturation) + "%, " +
    percent(l + params.lightness + tone) + "%)";
}

// Projection chromatique facultative au format forestLighting de MP06, sans horloge locale.
export function paint(ctx, prepared, individual, light) {
  requireValid(!light || (between(light.opacity, 0, 1) && light.color?.length === 3 &&
    light.color.every(x => between(x, 0, 255))), "Éclairage incompatible.");
  const { graphic, params } = individual;
  ctx.save();
  for (const { path, accents, shape, part } of prepared) {
    const { base, tip, tone } = shape;
    const hsl = graphic.palette.roles[part.role];
    if (part.surface === "flat") ctx.fillStyle = color(hsl, params, tone);
    else {
      const gradient = ctx.createLinearGradient(...base, ...tip);
      gradient.addColorStop(0, color(hsl, params, tone - 12));
      gradient.addColorStop(.58, color(hsl, params, tone));
      gradient.addColorStop(1, color(hsl, params, tone + 10));
      ctx.fillStyle = gradient;
    }
    ctx.fill(path, "evenodd");
    if (accents) {
      ctx.save();
      ctx.clip(path, "evenodd");
      ctx.fillStyle = part.surface === "facet" ? "rgba(45,34,43,.23)" : "rgba(255,244,184,.22)";
      ctx.fill(accents);
      ctx.restore();
    }
    if (light?.opacity) {
      ctx.fillStyle = "rgba(" + [...light.color, light.opacity].join(",") + ")";
      ctx.fill(path, "evenodd");
    }
  }
  ctx.restore();
}
