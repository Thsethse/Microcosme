/* Pure continuous camera geometry. Coordinates are world cells, zoom 1 = V2 scale. */
(function (root, factory) {
  if (typeof module === "object") module.exports = factory();
  else root.IslandCamera = factory();
})(globalThis, function () {
  "use strict";
  function clamp(region, c, minZoom = 0.75, maxZoom = 3) {
    const zoom = Math.max(minZoom, Math.min(maxZoom, c.zoom || 16 / c.width || 1)),
      width = 16 / zoom,
      height = 12 / zoom;
    return {
      x: Math.max(region.x, Math.min(region.x + region.width - width, c.x)),
      y: Math.max(region.y, Math.min(region.y + region.height - height, c.y)),
      width,
      height,
      zoom,
    };
  }
  function center(region, x, y, zoom = 1, minZoom, maxZoom) {
    return clamp(region, { x: x - 8 / zoom, y: y - 6 / zoom, zoom }, minZoom, maxZoom);
  }
  function pan(region, start, dx, dy, minZoom, maxZoom) {
    return clamp(region, {
      ...start,
      x: start.x - dx * start.width,
      y: start.y - dy * start.height,
    }, minZoom, maxZoom);
  }
  function pinch(region, start, anchor, mid, ratio, minZoom = 0.75, maxZoom = 3) {
    const zoom = Math.max(minZoom, Math.min(maxZoom, start.zoom * ratio));
    return clamp(region, {
      x: anchor.x - (mid.x * 16) / zoom,
      y: anchor.y - (mid.y * 12) / zoom,
      zoom,
    }, minZoom, maxZoom);
  }
  return { clamp, center, pan, pinch };
});
