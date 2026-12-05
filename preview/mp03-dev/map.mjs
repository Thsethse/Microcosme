import { area, homes, kind, position, resources } from "./territory.mjs";

import { paintWithClearView } from "./occlusion.mjs";

const { IslandCamera: Camera, IslandMotion: Motion, ForestRenderer, MicrocosmeGraphics: Art } = globalThis;
const overlay = document.createElement("canvas");
overlay.width = overlay.height = 32;
const brush = overlay.getContext("2d");
const tiles = new Map(["field", "home"].map((terrain) => {
  Art.tile(brush, terrain, 0);
  const tile = overlay.cloneNode();
  tile.getContext("2d").drawImage(overlay, 0, 0);
  return [terrain, tile];
}));
const woodPositions = new Map(resources.filter((r) => r.kind === "tree")
  .map((r) => {
    const p = position(r.cell);
    return [p.x + ":" + p.y, r.id];
  }));

export async function makeMap({ canvas, minimap, view, targets, state, select, drawings, paintOverlay, pickCell, showActors, pose = (person) => person.position, paintResources, paintLighting, observation = false, fullViewport = false }) {
  const lightingContext = paintLighting && canvas.getContext("2d");
  const pawns = new Map();
  const ids = new Map();
  const motion = Motion.create();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let camera, selected, following, drawnTarget;
  let clearedObjects = 0;
  let clearingId, clearingSince, fadeOut;
  let clearingStrength = 1;
  const fadeMs = 180;
  let suspended = false;
  let frozen = false;
  let restored = false;
  let lastFrame;
  let aspect = 4 / 3;
  let minZoom = 12 / area.height;
  let maxZoom = 6;
  const boundedZoom = (zoom) => Math.max(minZoom, Math.min(maxZoom, zoom));
  let request;
  let nextTime = 0;
  let onFrame;
  const poses = () => showActors?.() === false ? [] : state().people.map((p) => ({ id: p.id, pos: pose(p) }));
  function overview() {
    // Match the V4 composition at close range and use a wider extent for both birthplaces.
    if (!fullViewport) return { x: 25, y: 17, width: 36, height: 27, zoom: 16 / 36 };
    return Camera.center(area, 43, 31, 16 / Math.max(36, 20 * aspect), minZoom, maxZoom, aspect);
  }
  function center(x, y, zoom = 1.15) {
    camera = Camera.center(area, x + .5, y + .5, boundedZoom(zoom), minZoom, maxZoom, aspect);
    queue();
  }
  function residentCamera(pos, zoom) {
    // At close range, frame the pawn's torso as well as its ground position.
    const scale = boundedZoom(zoom);
    const lift = fullViewport ? (view.clientWidth <= 630 ? -1 : 2) / (scale * aspect) :
      Math.max(0, (scale - 3) / 3) * 23 / 32;
    return Camera.center(area, pos.x + .5, pos.y + .5 - lift, scale, minZoom, maxZoom, aspect);
  }
  function paintGround(ctx) {
    for (const cell of [...homes, ...resources.filter((r) => r.kind === "field").map((r) => r.cell)]) {
      const tile = tiles.get(kind(state(), cell));
      if (!tile) continue;
      const p = position(cell);
      ctx.drawImage(tile, p.x * 32, p.y * 32);
    }
    paintResources?.(ctx, state());
  }
  function paintPerson(ctx, actor, current) {
    const x = (actor.pos.x + .5) * 32;
    const y = (actor.pos.y + .5) * 32;
    const pawn = pawns.get(actor.id);
    if (actor.id === clearingId) drawnTarget = actor;
    ctx.fillStyle = current === actor.id ? "#fff0a8" : "#254f3bb0";
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 4, 0, 0, 2 * Math.PI);
    ctx.fill();
    if (pawn) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(pawn, x - 19, y - 51, 38, 56);
      ctx.imageSmoothingEnabled = false;
    }
  }
  const renderer = await ForestRenderer.create(canvas, {
    assetPath: "../v4-i1/assets/forest/",
    paintGround,
    paintPerson,
    paintObject(ctx, object, type, paint) {
      const { x, y } = object.worldPosition;
      const wood = woodPositions.get(x + ":" + y);
      if (object.source === "world-feature" && wood && state().stock[wood] <= 0) return;
      if (fullViewport && drawnTarget && type !== "shadow") {
        if (paintWithClearView(ctx, object, drawnTarget, paint, clearingStrength)) clearedObjects++;
      } else paint();
    },
  });
  async function loadActors() {
    targets.replaceChildren();
    pawns.clear();
    ids.clear();
    await Promise.all(state().people.map(async (p) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "target";
      button.dataset.resident = p.id;
      button.setAttribute("aria-label", (observation ? "Suivre " : "Inspecter ") + p.name);
      button.addEventListener("click", () => select(p.id, false));
      ids.set(p.id, button);
      targets.append(button);
      pawns.set(p.id, await svgImage(drawings.draw(p.resident, "pawn")));
    }));
    sync(true);
  }
  function queue() {
    if (request === undefined) request = requestAnimationFrame(draw);
  }
  function draw(time) {
    request = undefined;
    const people = poses().map((p) => ({ ...p, pos: motion.sample(p.id, time)?.pos ?? p.pos }));
    if (following && !suspended && !frozen && !restored) {
      const p = people.find((p) => p.id === following);
      if (p) {
        const next = residentCamera(p.pos, camera.zoom);
        if (observation && !reduce.matches && motion.active(time) && lastFrame !== undefined) {
          const point = Motion.damp(camera, next, time - lastFrame);
          camera = { ...next, x: point.x, y: point.y };
        } else camera = next;
      }
    }
    lastFrame = time;
    if (following !== clearingId && (following || !fadeOut)) {
      if (!following && clearedObjects && !reduce.matches) fadeOut = time + fadeMs;
      else {
        clearingId = following;
        clearingSince = time;
        fadeOut = undefined;
      }
    }
    if (fadeOut && (time >= fadeOut || reduce.matches)) {
      clearingId = following;
      fadeOut = undefined;
    }
    clearingStrength = reduce.matches ? 1 :
      fadeOut ? (fadeOut - time) / fadeMs : Math.min(1, (time - clearingSince + 1) / fadeMs);
    drawnTarget = undefined;
    clearedObjects = 0;
    renderer.render({ camera, kind: "local", poses: people, selected, time, reduced: reduce.matches });
    if (lightingContext) paintLighting(lightingContext, state());
    renderer.minimap(minimap, camera, people, "local");
    for (const p of people) {
      const button = ids.get(p.id);
      if (!button) continue;
      const x = (p.pos.x - camera.x + .5) / camera.width;
      const y = (p.pos.y - camera.y + .5) / camera.height;
      button.hidden = x < .017 || y < .02 || x > .98 || y > .99;
      button.style.left = `${100 * x}%`;
      button.style.top = `${100 * y}%`;
    }
    if (showActors?.() === false) for (const button of ids.values()) button.hidden = true;
    paintOverlay?.(camera, people);
    onFrame?.(time);
    if (motion.active(time) || time < nextTime || clearedObjects && clearingStrength < 1 || fadeOut) queue();
  }
  function sync(snap = false) {
    if (!snap && !frozen) restored = false;
    motion.sync(poses(), performance.now(), snap || reduce.matches);
    queue();
  }
  reduce.addEventListener("change", () => sync(reduce.matches));
  function detach() {
    following = null;
    suspended = false;
    restored = false;
  }
  function zoom(factor) {
    restored = false;
    const zoom = camera.zoom * factor;
    if (following && !suspended) {
      camera = residentCamera(motion.sample(following, performance.now()).pos, zoom);
      queue();
    } else {
      center(camera.x + camera.width / 2 - .5, camera.y + camera.height / 2 - .5, zoom);
    }
  }

  const pointers = new Map();
  let gesture;
  let suppressClick = false;
  function normalize(e) {
    const rect = view.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
  }
  const midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const distance = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / aspect);
  function rebase() {
    const [a, b] = pointers.values();
    if (!a) return;
    const mid = b ? midpoint(a, b) : a;
    gesture = {
      start: camera, mid, span: b ? distance(a, b) : 0, dragging: false,
      anchor: { x: camera.x + mid.x * camera.width, y: camera.y + mid.y * camera.height },
    };
  }
  view.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".map-controls, .map-actions") || e.button !== 0 || pointers.size >= 2) return;
    if (!pointers.size) suppressClick = false;
    pointers.set(e.pointerId, normalize(e));
    rebase();
  });
  view.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, normalize(e));
    const [a, b] = pointers.values();
    const mid = b ? midpoint(a, b) : a;
    if (b ? gesture.span === 0 : !gesture.dragging && distance(mid, gesture.mid) < .01) return;
    suppressClick = true;
    restored = false;
    if (e.isTrusted && !view.hasPointerCapture(e.pointerId)) view.setPointerCapture(e.pointerId);
    if (b) {
      const ratio = distance(a, b) / gesture.span;
      if (following && !suspended) {
        const pos = motion.sample(following, performance.now()).pos;
        camera = residentCamera(pos, gesture.start.zoom * ratio);
      } else {
        camera = Camera.pinch(area, gesture.start, gesture.anchor, mid, ratio, minZoom, maxZoom, aspect);
      }
    } else {
      gesture.dragging = true;
      if (observation && following) suspended = true;
      else detach();
      camera = Camera.pan(area, gesture.start, mid.x - gesture.mid.x, mid.y - gesture.mid.y, minZoom, maxZoom, aspect);
    }
    queue();
  });
  function release(e) {
    if (!pointers.delete(e.pointerId)) return;
    rebase();
  }
  window.addEventListener("pointerup", release);
  view.addEventListener("pointercancel", release);
  view.addEventListener("click", (e) => {
    if (suppressClick && e.target.closest(".target")) e.stopPropagation();
    if (!suppressClick && e.target === canvas && pickCell) {
      const { x, y } = normalize(e);
      pickCell(Math.floor(camera.x + x * camera.width), Math.floor(camera.y + y * camera.height));
    }
  }, true);
  view.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12);
  }, { passive: false });
  camera = overview();
  if (fullViewport) {
    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (!width || !height) return;
      // World art is rasterized before compositing. Bound its backing store separately
      // from the native-resolution HUD and keep the viewport's aspect ratio.
      const dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(960_000 / (width * height)));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      aspect = canvas.width / canvas.height;
      minZoom = Math.max(16 / area.width, 16 / (area.height * aspect));
      maxZoom = Math.min(6, 16 / (3.4 * aspect));
      const { x, y, width: oldWidth, height: oldHeight, zoom } = camera;
      camera = following ? Camera.center(area, x + oldWidth / 2, y + oldHeight / 2, boundedZoom(zoom), minZoom, maxZoom, aspect) : overview();
      queue();
    }).observe(view);
  }
  await loadActors();
  return {
    sync, loadActors, zoom, repaint: queue,
    setStepDuration(duration) {
      motion.retime(duration, performance.now());
      queue();
    },
    reset() { detach(); camera = overview(); queue(); },
    center(x, y) {
      if (observation && following) suspended = true;
      else detach();
      center(x, y);
    },
    select(id, bringIntoView) {
      selected = id;
      if (following && following !== id) detach();
      if (bringIntoView && !following) {
        const { x, y } = state().people.find((p) => p.id === id).position;
        center(x, y);
      }
      queue();
    },
    follow(id, recenter = false) {
      following = id;
      suspended = false;
      restored = false;
      if (id && recenter) {
        const person = state().people.find((p) => p.id === id);
        if (person) camera = residentCamera(motion.sample(id, performance.now())?.pos ?? pose(person), camera.zoom);
      }
      queue();
    },
    get suspended() { return suspended; },
    viewContext() { return { camera: { ...camera }, selected, following, suspended }; },
    freezeView(value) { frozen = value; },
    restoreView(context) {
      ({ camera, selected, following, suspended } = context);
      // Hold the captured camera until simulation or a new gesture advances it.
      frozen = false;
      restored = true;
      queue();
    },
    get following() { return following; },
    get camera() { return { ...camera }; },
    stats: () => ({ ...renderer.stats(), ...(fullViewport ? { clearedObjects } : {}) }),
    sampleFrames(duration, callback) {
      onFrame = callback;
      nextTime = performance.now() + duration;
      queue();
      return () => { onFrame = undefined; nextTime = 0; };
    },
  };
}

export function svgImage(svg) {
  const source = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(source);
  const image = new Image();
  return new Promise((resolve, reject) => {
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Dessin de l’habitant indisponible.")); };
    image.src = url;
  });
}
