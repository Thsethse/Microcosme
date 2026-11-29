import {scene} from './population.mjs';

export function mountCamera(viewport, terrain, diagnostics) {
  const fingers = new Map();
  let x = 0;
  let y = 0;
  let zoom = 1;
  let fit = 1;
  let didMove = false;
  let start;
  let held;
  let animation = 0;
  let previousFrame;

  function paint() {
    terrain.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + (fit * zoom) + ')';
  }

  function bounds() {
    for (const [size, place, world] of [
      [viewport.clientWidth, x, scene.width], [viewport.clientHeight, y, scene.height]
    ]) {
      const scaled = world * fit * zoom;
      const bounded = scaled <= size ? (size - scaled) / 2 : Math.min(0, Math.max(size - scaled, place));
      if (world === scene.width) x = bounded;
      else y = bounded;
    }
    paint();
  }

  function global() {
    fit = Math.min(viewport.clientWidth / scene.width, viewport.clientHeight / scene.height);
    zoom = 1;
    x = 0;
    y = 0;
    bounds();
  }

  function zoomAt(ratio, from, to) {
    const next = Math.min(5, Math.max(1, zoom * ratio));
    x = to.x - (from.x - x) * next / zoom;
    y = to.y - (from.y - y) * next / zoom;
    zoom = next;
    bounds();
  }

  function measure() {
    if (animation) return;
    animation = requestAnimationFrame(now => {
      animation = 0;
      if (previousFrame !== undefined) diagnostics.frame(now - previousFrame);
      previousFrame = fingers.size ? now : undefined;
    });
  }

  function gesture() {
    const [a, b] = fingers.values();
    if (!b) return a;
    return {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, span: Math.hypot(a.x - b.x, a.y - b.y)};
  }

  function point(event) {
    const rect = viewport.getBoundingClientRect();
    return {x: event.clientX - rect.left, y: event.clientY - rect.top};
  }

  viewport.addEventListener('pointerdown', event => {
    if (event.button !== 0 || fingers.size >= 2) return;
    if (!fingers.size) {
      start = point(event);
      held = event.target.closest('.pawn');
      didMove = false;
    } else {
      didMove = true;
    }
    fingers.set(event.pointerId, point(event));
    if (event.isTrusted) viewport.setPointerCapture(event.pointerId);
  });

  viewport.addEventListener('pointermove', event => {
    if (!fingers.has(event.pointerId)) return;
    const next = point(event);
    const before = didMove ? gesture() : start;
    fingers.set(event.pointerId, next);
    const after = gesture();
    if (!didMove && Math.hypot(next.x - start.x, next.y - start.y) < 6) return;
    didMove = true;
    zoomAt(before.span && after.span ? after.span / before.span : 1, before, after);
    measure();
  });

  function finish(event) {
    if (!fingers.delete(event.pointerId)) return;
    if (!fingers.size) {
      if (!didMove && event.type === 'pointerup' && held?.isConnected &&
          document.elementFromPoint(event.clientX, event.clientY)?.closest('.pawn') === held) held.click();
      held = null;
      previousFrame = undefined;
    }
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    viewport.addEventListener(type, finish);
  }
  viewport.addEventListener('click', event => {
    if (event.detail > 0) event.stopImmediatePropagation();
  }, true);
  viewport.addEventListener('wheel', event => {
    event.preventDefault();
    const anchor = point(event);
    zoomAt(Math.exp(-event.deltaY / 350), anchor, anchor);
    measure();
  }, {passive: false});

  new ResizeObserver(() => {
    const nextFit = Math.min(viewport.clientWidth / scene.width, viewport.clientHeight / scene.height);
    if (nextFit === fit || nextFit === 0) return;
    const scale = nextFit / fit;
    x *= scale;
    y *= scale;
    fit = nextFit;
    bounds();
  }).observe(viewport);

  return {global, step: ratio => {
    const centre = {x: viewport.clientWidth / 2, y: viewport.clientHeight / 2};
    zoomAt(ratio, centre, centre);
  }};
}
