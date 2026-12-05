// Coordinates here are in render pixels. Neither the map nor the model is edited.
export function paintWithClearView(ctx, object, person, paint) {
  const x = (person.pos.x + .5) * 32;
  const y = (person.pos.y + .5) * 32 - 24;
  const left = (object.worldPosition.x + .5) * 32 - object.anchor.x;
  const top = (object.worldPosition.y + .5) * 32 - object.anchor.y;
  const { width, height } = object.visualBounds;
  if (left >= x + 24 || left + width <= x - 24 || top >= y + 34 || top + height <= y - 34) {
    paint();
    return false;
  }
  const opening = new Path2D();
  opening.ellipse(x, y, 25, 35, 0, 0, Math.PI * 2);
  const surroundings = new Path2D();
  surroundings.rect(left - 1, top - 1, width + 2, height + 2);
  surroundings.addPath(opening);
  ctx.save();
  ctx.clip(surroundings, "evenodd");
  paint();
  ctx.restore();
  ctx.save();
  ctx.clip(opening);
  ctx.globalAlpha *= .23;
  paint();
  ctx.restore();
  return true;
}
