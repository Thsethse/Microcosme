import { daylightPhase, forestLighting, lightAt } from "../mp06-dev/projection.mjs";

// Projection de la course sur le sol (nord en haut). Les deux demi-journées
// rejoignent le méridien à midi malgré les durées différentes de MP06.
export function lighting(hour) {
  const phase = daylightPhase(hour), day = lightAt(hour * 60);
  const light = forestLighting(hour * 60);
  const a = Math.PI / 2 * (hour <= 12 ? (hour - 6) / 6 : 1 + (hour - 12) / 9);
  const elevation = Math.max(0, Math.sin(a));
  const x = Math.cos(a), y = .43 * elevation;
  const length = 1 / (.38 + elevation);
  return { ...light, phase, day, sun: phase === "Nuit" ? null : { x, y, elevation },
    shadow: { x: -x * length, y: -y * length }, warmth: 4 * day * (1 - day) };
}

// Une passe sur la planche bornée après composition. Les pigments et les
// médaillons à réutiliser restent intacts, y compris au changement d'heure.
export function grade(ctx, light) {
  const { day, color, opacity, warmth } = light;
  if (day === 1) return; // Matrice identité en plein jour.
  const saturation = .51 + .49 * day + .34 * warmth;
  const contrast = .65 + .35 * day + .18 * warmth;
  const gain = [.43 + .57 * day + .30 * warmth, .52 + .48 * day, .77 + .23 * day - .23 * warmth];
  const factor = gain.map(g => contrast * g * (1-opacity));
  const bias = gain.map((g,i) => 112 * (1-contrast) * g * (1-opacity) + color[i] * opacity);
  const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const p = pixels.data;
  for (let i = 0; i < p.length; i += 4) {
    const gray = .213 * p[i] + .715 * p[i+1] + .072 * p[i+2];
    const rest = gray * (1-saturation);
    p[i] = (rest + p[i]*saturation) * factor[0] + bias[0];
    p[i+1] = (rest + p[i+1]*saturation) * factor[1] + bias[1];
    p[i+2] = (rest + p[i+2]*saturation) * factor[2] + bias[2];
  }
  ctx.putImageData(pixels, 0, 0);
}
