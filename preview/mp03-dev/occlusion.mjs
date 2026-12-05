// Coordinates are render pixels. Feather only the foreground overlapping the pawn.
export function paintWithClearView(ctx, object, person, paint, strength = 1) {
  const x = (person.pos.x + .5) * 32;
  const y = (person.pos.y + .5) * 32 - 24;
  const left = (object.worldPosition.x + .5) * 32 - object.anchor.x;
  const top = (object.worldPosition.y + .5) * 32 - object.anchor.y;
  const { width, height } = object.visualBounds;
  if (left >= x + 30 || left + width <= x - 30 || top >= y + 40 || top + height <= y - 40) {
    paint();
    return false;
  }

  const ring = (rx, ry) => {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    return path;
  };
  const outside = new Path2D();
  outside.rect(left - 1, top - 1, width + 2, height + 2);
  const outer = ring(30, 40);
  const inner = ring(22, 32);
  outside.addPath(outer);
  outer.addPath(inner);
  for (const [region, reduction] of [[outside, 0], [outer, .38], [inner, .77]]) {
    ctx.save();
    ctx.clip(region, "evenodd");
    ctx.globalAlpha *= 1 - strength * reduction;
    paint();
    ctx.restore();
  }
  return true;
}
