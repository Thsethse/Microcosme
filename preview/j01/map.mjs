import { displayPosition } from "../mp05-dev/world.mjs";
import { forestLighting, spatialKnowledge } from "../mp06-dev/projection.mjs";
import { H, W } from "./territory.mjs";

const unit = 36;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const colors = { g: "#65784e", c: "#8d9060", f: "#526747", t: "#4b6141",
  r: "#647451", o: "#8c9461", w: "#3d7478" };
const bounds = (value, min, max) => Math.min(max, Math.max(min, value));
const dot = (ctx, x, y, rx, ry, fill) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
};
const noise = (x, y, seed) => {
  const number = Math.imul((x + 43) * 377 + seed, (y + 139) * 107) >>> 0;
  return (Math.imul(number ^ number >>> 13, 0x85ebca6b) >>> 0) / 0x100000000;
};

function resize(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { ctx, width, height };
}

function pine(ctx, x, y, size, palette, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.rotate(angle);
  for (const [rise, span, color] of [[.18, .34, palette[0]], [.39, .29, palette[1]], [.62, .22, palette[2]]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-span, -rise + .12);
    ctx.quadraticCurveTo(-span * .34, -rise - .14, 0, -rise - .52);
    ctx.quadraticCurveTo(span * .35, -rise - .15, span, -rise + .12);
    ctx.quadraticCurveTo(0, -rise + .30, -span, -rise + .12);
    ctx.fill();
  }
  ctx.restore();
}

export function paintLanding(canvas) {
  const { ctx, width, height } = resize(canvas);
  if (!width || !height) return;
  const sx = width / 1000;
  const sy = height / 720;
  ctx.scale(sx, sy);
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, "#0b201f");
  sky.addColorStop(.48, "#53694e");
  sky.addColorStop(1, "#101e1a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1000, 720);
  const sunX = width < 780 ? 710 : 748;
  const sunlight = ctx.createRadialGradient(sunX, 230, 8, sunX, 230, 240);
  sunlight.addColorStop(0, "#e1c98ebd");
  sunlight.addColorStop(.42, "#c8aa6650");
  sunlight.addColorStop(1, "#bba26800");
  ctx.fillStyle = sunlight;
  ctx.fillRect(400, 0, 600, 650);
  dot(ctx, sunX, 225, 25, 25, "#edd298");
  for (let layer = 0; layer < 5; layer++) {
    const base = 325 + layer * 52;
    const ridge = (x) => base + Math.sin(x / 185 + layer) * (62 - layer * 7) +
      Math.sin(x / 61 + layer * 1.8) * (26 - layer * 3);
    const palette = [
      ["#596d54", "#65745a", "#768060"], ["#405849", "#486150", "#576b54"],
      ["#30483d", "#395749", "#41614f"], ["#22392f", "#2d4939", "#355641"],
      ["#10211c", "#193127", "#213c2e"],
    ][layer];
    ctx.beginPath();
    ctx.moveTo(0, ridge(0));
    for (let x = 0; x <= 1000; x += 8) ctx.lineTo(x, ridge(x));
    ctx.lineTo(1000, 720);
    ctx.lineTo(0, 720);
    ctx.fillStyle = palette[0];
    ctx.fill();
    for (let index = 0; index < 83; index++) {
      const x = index * 12.5 + noise(index, layer, 22) * 13 - 15;
      const scale = (18 + layer * 11) * (.7 + noise(index, layer, 24) * .85);
      pine(ctx, x, ridge(x) + scale * .32, scale, palette, (noise(index, layer, 82) - .5) * .15);
    }
  }
  ctx.fillStyle = "#59786f";
  ctx.beginPath();
  ctx.moveTo(765, 465);
  ctx.bezierCurveTo(787, 507, 647, 531, 681, 580);
  ctx.bezierCurveTo(710, 620, 861, 622, 806, 720);
  ctx.lineTo(941, 720);
  ctx.bezierCurveTo(1004, 623, 754, 605, 728, 569);
  ctx.bezierCurveTo(700, 530, 806, 500, 772, 465);
  ctx.fill();
  ctx.strokeStyle = "#e7cb9255";
  for (let index = 0; index < 38; index++) {
    const y = 520 + index * 5.4;
    const center = y < 570 ? 726 - (y - 520) * .5 : 701 + (y - 570) * 1.1;
    const x = center + (noise(index, 9, 64) - .5) * (y - 500) * .43;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + (y - 510) * .12 * noise(8, index, 7), y);
    ctx.stroke();
  }
  for (let index = 0; index < 19; index++) {
    const anchor = index < 9 ? index * 35 : 1000 - (index - 9) * 13;
    const size = 95 + noise(index, 16, 6) * (index < 9 ? 115 : 210);
    pine(ctx, anchor, 745 - index % 4 * 13, size, ["#0b1713", "#11241c", "#182d21"], .03);
  }
}

function woodland(domain) {
  const canvas = document.createElement("canvas");
  canvas.width = W * unit;
  canvas.height = H * unit;
  const ctx = canvas.getContext("2d");
  const { tiles, seed } = domain.data;
  const tile = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : tiles[x + y * W];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const kind = tile(x, y);
      const px = x * unit;
      const py = y * unit;
      const grain = noise(x, y, seed);
      ctx.fillStyle = colors[kind];
      ctx.fillRect(px, py, unit, unit);
      ctx.fillStyle = grain > .5 ? "#e5dc9830" : "#1d33201c";
      ctx.globalAlpha = .32 + grain * .45;
      ctx.fillRect(px, py, unit, unit);
      ctx.globalAlpha = 1;
      if (kind === "w") {
        if (tile(x - 1, y) !== "w") {
          ctx.fillStyle = "#a0ad7b";
          ctx.fillRect(px, py, 2, unit);
        }
        ctx.strokeStyle = grain > .6 ? "#c0dbb97a" : "#74a7aa58";
        ctx.lineWidth = .8;
        ctx.beginPath();
        ctx.moveTo(px + 4 + grain * 11, py + 11 + grain * 13);
        ctx.quadraticCurveTo(px + 18, py + 9 + grain * 13, px + 28, py + 11 + grain * 13);
        ctx.stroke();
        continue;
      }
      if (kind === "c") dot(ctx, px + 20, py + 17, 15, 11, "#ced19317");
      for (let n = 0; n < 4; n++) {
        const rand = noise(x + n * 79, y + n * 11, seed);
        const dx = 4 + rand * 28;
        const dy = 4 + noise(y + n, x, seed) * 28;
        dot(ctx, px + dx, py + dy, 1 + rand, .8, rand > .8 ? "#dacf8f75" : "#263e2b40");
      }
    }
  }
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const kind = tile(x, y);
      const px = (x + .5) * unit;
      const py = (y + .5) * unit;
      const grain = noise(x, y, seed);
      if (kind === "t") {
        dot(ctx, px + 5, py + 5, 14, 7, "#162b2280");
        const palette = grain > .58 ? ["#284a38", "#3c6547", "#62905b"] : ["#254334", "#32583f", "#527957"];
        pine(ctx, px - 1, py + 12, 35 + grain * 6, palette, (grain - .5) * .14);
      } else if (kind === "r") {
        dot(ctx, px + 4, py + 5, 10, 5, "#273a2b65");
        ctx.fillStyle = "#97a093";
        ctx.beginPath();
        ctx.moveTo(px - 10, py + 2);
        ctx.lineTo(px - 5, py - 7);
        ctx.lineTo(px + 3, py - 10);
        ctx.lineTo(px + 11, py - 3);
        ctx.lineTo(px + 7, py + 6);
        ctx.lineTo(px - 6, py + 6);
        ctx.fill();
        ctx.fillStyle = "#bdc0a5";
        ctx.beginPath();
        ctx.moveTo(px - 5, py - 7);
        ctx.lineTo(px + 3, py - 10);
        ctx.lineTo(px + 8, py - 4);
        ctx.lineTo(px + 1, py - 1);
        ctx.lineTo(px - 8, py + 1);
        ctx.fill();
      } else if (kind === "o") {
        dot(ctx, px, py + 3, 17, 11, "#c6bb7c");
        dot(ctx, px, py + 2, 13, 8, "#777e65");
        dot(ctx, px, py + 1, 8, 5, "#c3b996");
        ctx.strokeStyle = "#eee1b196";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(px, py - 15);
        ctx.lineTo(px + 5, py - 7);
        ctx.lineTo(px, py + 1);
        ctx.lineTo(px - 5, py - 7);
        ctx.closePath();
        ctx.stroke();
      }
    }
  }
  return canvas;
}

export function paintPrayerTerrain(canvas, domain, world, cell = null) {
  const bitmap = woodland(domain);
  const width = cell === null ? W : 9;
  const height = cell === null ? H : 5;
  const left = cell === null ? 0 : bounds(cell % W - 4, 0, W - width);
  const top = cell === null ? 0 : bounds(Math.floor(cell / W) - 2, 0, H - height);
  canvas.width = width * unit;
  canvas.height = height * unit;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, left * unit, top * unit, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(unit, unit);
  ctx.translate(-left, -top);
  for (const resource of Object.values(world.state.resources)) resourceMark(ctx, resource, false);
  ctx.restore();
  const light = forestLighting(world.state.hour * 60 + world.state.minute);
  ctx.fillStyle = `rgba(${light.color.join(",")},${light.opacity})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

const labels = { spring: "Source d’eau potable", shrub: "Arbuste nourricier" };
export function resourceName(resource) {
  if (resource.id.startsWith("fruit-depose:")) return "Fruit déposé";
  return labels[resource.type];
}

function resourceMark(ctx, resource, active) {
  const x = resource.cell % W + .5;
  const y = Math.floor(resource.cell / W) + .5;
  const count = resource.stock;
  const spring = resource.type === "spring";
  if (resource.id.startsWith("fruit-depose:")) {
    if (count) dot(ctx, x + .2, y + .17, .08, .08, "#e7ad80");
    return;
  }
  if (active) {
    ctx.beginPath();
    ctx.ellipse(x, y, .43, .29, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffda8d";
    ctx.lineWidth = .045;
    ctx.stroke();
  }
  dot(ctx, x + .06, y + .13, .33, .18, "#22392da0");
  if (spring) {
    dot(ctx, x, y + .02, .38, .22, "#bacd9e");
    dot(ctx, x, y, .29, .15, count ? "#80c6d0" : "#647b76");
    dot(ctx, x - .07, y - .048, .11, .025, count ? "#edf5d9" : "#b2beb0");
  } else {
    dot(ctx, x, y + .01, .31, .23, "#334d37");
    dot(ctx, x - .11, y - .035, .19, .16, "#75824e");
    dot(ctx, x + .10, y - .08, .16, .15, "#85985c");
    for (let n = 0; n < Math.min(5, count); n++) {
      dot(ctx, x + Math.sin(n * 2.4) * .18, y - .04 + Math.cos(n * 2.4) * .12, .043, .048, "#f2ae83");
    }
  }
}

export function createMap({ canvas, layer, drawings, onPick, onSelect, camera, signs }) {
  let world, terrain, mapBitmap, center, frame, selected, focused, size, active = false;
  let zoom = 1;
  let tracking = false;
  const surface = canvas.parentElement;
  let pressActor, pressLight, pressVision;
  let changeAt = 0;
  let duration = 0;
  const actors = new Map();
  const pointers = new Map();
  let dragged = false;
  let origin;
  let fog;
  const signals = new Map();

  function moduleScale() {
    return Math.max(12, Math.min(canvas.clientWidth / 21, canvas.clientHeight / 15)) * zoom;
  }
  function worldPoint(point) {
    const scale = moduleScale();
    return { x: center.x + (point.x - canvas.clientWidth / 2) / scale,
      y: center.y + (point.y - canvas.clientHeight / 2) / scale };
  }
  function project(point, scale) {
    return { x: size.width / 2 + (point.x - center.x) * scale,
      y: size.height / 2 + (point.y - center.y) * scale };
  }
  function relative(person) {
    const point = displayPosition(person);
    return { x: point.x - terrain.position(0).x + .5, y: point.y - terrain.position(0).y + .5 };
  }
  function pose(actor, now) {
    const portion = duration ? bounds((now - changeAt) / duration, 0, 1) : 1;
    return { x: actor.from.x + (actor.to.x - actor.from.x) * portion,
      y: actor.from.y + (actor.to.y - actor.from.y) * portion };
  }
  function request() {
    if (active && !frame) frame = requestAnimationFrame(paint);
  }
  function setZoomLevel(value) {
    zoom = bounds(value, .52, camera?.maxZoom ?? 2.55);
    layer.style.setProperty("--map-zoom", zoom);
  }
  function setZoom(value, point = { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 }) {
    const focus = worldPoint(point);
    setZoomLevel(value);
    pin(focus, point);
    request();
  }
  function containCenter(scale) {
    if (!camera?.contain) return;
    // Leave room for all eight bearings even at the edge of the territory.
    const inset = signs?.vision?.choosing ? 108 : 0;
    const halfWidth = Math.min(W / 2, Math.max(0, canvas.clientWidth / 2 - inset) / scale);
    const halfHeight = Math.min(H / 2, Math.max(0, canvas.clientHeight / 2 - inset) / scale);
    center = { x: bounds(center.x, halfWidth, W - halfWidth), y: bounds(center.y, halfHeight, H - halfHeight) };
  }
  function pin(world, point) {
    const scale = moduleScale();
    center.x = bounds(world.x - (point.x - canvas.clientWidth / 2) / scale, 0, W);
    center.y = bounds(world.y - (point.y - canvas.clientHeight / 2) / scale, 0, H);
    containCenter(scale);
  }
  function paint(now) {
    frame = undefined;
    if (!active) return;
    size = resize(canvas);
    const { ctx, width, height } = size;
    const scale = moduleScale();
    if (tracking && selected && actors.has(selected)) center = pose(actors.get(selected), now);
    containCenter(scale);
    const corner = project({ x: 0, y: 0 }, scale);
    ctx.fillStyle = "#141f1b";
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(corner.x, corner.y);
    ctx.scale(scale, scale);
    ctx.drawImage(mapBitmap, 0, 0, W, H);
    const projects = world.divine?.projects();
    const evolved = projects && new Set(Object.keys(projects).filter((key) => projects[key].active)
      .map((key) => key.split("/")[0]));
    for (const source of Object.values(world.state.resources)) resourceMark(ctx, source, evolved?.has(source.id));
    if (world.guidance) {
      for (const object of world.guidance.objects()) {
        if (!["tree", "rest"].includes(object.type) || object.active === false) continue;
        const x = object.cell % W + .5;
        const y = Math.floor(object.cell / W) + .5;
        ctx.beginPath();
        ctx.ellipse(x, y, .43, .30, 0, 0, Math.PI * 2);
        ctx.strokeStyle = object.type === "tree" ? "#b6df94" : "#b9d1fc";
        ctx.lineWidth = Math.max(.07, 1.5 / scale);
        ctx.stroke();
        if (object.type === "rest") {
          ctx.fillStyle = "#b9d1fc99";
          ctx.fill();
        }
      }
      for (const beacon of world.guidance.beacons()) {
        if (!evolved.has(beacon.key)) continue;
        const site = world.guidance.objects().find((object) => object.id === beacon.target);
        const x = site.cell % W + .5;
        const y = Math.floor(site.cell / W) + .5;
        ctx.fillStyle = "#f4d28d";
        ctx.fillRect(x - .08, y - .67, .16, .43);
        ctx.beginPath();
        ctx.arc(x, y - .67, .18, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#111d245c";
    ctx.fill(fog);
    const light = forestLighting(world.state.hour * 60 + world.state.minute);
    if (light.opacity) {
      ctx.fillStyle = `rgba(${light.color.join(",")},${light.opacity})`;
      ctx.fillRect(0, 0, W, H);
    }
    signs?.paint(ctx, project, scale);
    signs?.vision?.paint(project, scale, signs.active);
    const markers = signs ? [] : world.guidance?.prayerWorkshop?.markers(selected) ?? [];
    for (const { cell, dx, dy } of markers) {
      const x = cell % W + .5;
      const y = Math.floor(cell / W) + .5;
      dot(ctx, x, y, .35, .29, "#f7e28b54");
      dot(ctx, x, y, .21, .19, "#f7e28bb5");
      dot(ctx, x, y, .11, .11, "#fffce7");
      if (dx || dy) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + dx * .43, y + dy * .43);
        ctx.strokeStyle = "#fffce7";
        ctx.lineWidth = .075;
        ctx.stroke();
        dot(ctx, x + dx * .43, y + dy * .43, .11, .11, "#fffce7");
      }
    }
    const margin = 44 * Math.max(1, zoom);
    for (const [id, actor] of actors) {
      const p = pose(actor, now);
      const point = project(p, scale);
      const signal = signals.get(id);
      if (signal && world.state.time - signal.at < 7) {
        ctx.globalAlpha = 1 - (world.state.time - signal.at) / 8;
        ctx.strokeStyle = signal.color;
        ctx.lineWidth = Math.max(.035, 1.5 / scale);
        const radius = .32 + (world.state.time - signal.at) * .028;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + .14, radius, radius * .55, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (id === selected) {
        ctx.strokeStyle = "#f4d28d";
        ctx.lineWidth = Math.max(.035, 1.4 / scale);
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + .15, .41, .24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      signs?.vision?.position(id, point, zoom);
      actor.button.style.left = point.x + "px";
      actor.button.style.top = point.y + "px";
      actor.button.hidden = point.x < -margin || point.x > width + margin || point.y < -margin || point.y > height + margin;
    }
    ctx.restore();
    if (now < changeAt + duration) request();
  }
  function update(interval = 0) {
    const now = performance.now();
    for (const [id, actor] of actors) {
      const person = world.state.people.find((entry) => entry.id === id);
      actor.from = duration ? pose(actor, now) : actor.to;
      actor.to = relative(person);
      actor.button.classList.toggle("dead", Boolean(person.death));
      actor.button.setAttribute("aria-label", `Suivre ${person.name}`);
    }
    signs?.exaltation?.render(world, actors);
    changeAt = now;
    duration = reduceMotion.matches ? 0 : interval;
    const knowledge = spatialKnowledge(world.state.people, selected);
    fog = new Path2D();
    for (let cell = 0; cell < W * H; cell++) {
      if (!knowledge.has(cell)) fog.rect(cell % W, Math.floor(cell / W), 1, 1);
    }
    for (const { type, actor, at, facts } of world.autonomy.events) {
      if (type !== "outcome" || world.state.time - at >= 7) continue;
      const effect = facts.effect;
      const color = effect?.water > 0 ? "#9de0eb" : effect?.food > 0 ? "#ffc295" : effect?.energy > 0 ? "#e4dc9e" : null;
      if (color) signals.set(actor, { at, color });
    }
    request();
  }
  function set(session) {
    world = session.world;
    terrain = session.territory;
    mapBitmap = woodland(terrain);
    const { sanctuary } = terrain.data;
    center = { x: sanctuary % W + .5, y: Math.floor(sanctuary / W) + .5 };
    setZoomLevel(1);
    selected = null;
    tracking = false;
    actors.clear();
    signals.clear();
    layer.replaceChildren();
    for (const person of world.state.people) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pawn";
      button.dataset.actor = person.id;
      button.append(drawings.draw(person.resident, "pawn"));
      button.addEventListener("click", (event) => {
        if (event.detail === 0) onSelect(person.id);
      });
      layer.append(button);
      const spot = relative(person);
      actors.set(person.id, { button, from: spot, to: spot });
    }
    update();
  }
  function follow(id) {
    selected = id;
    tracking = Boolean(id);
    for (const [key, { button }] of actors) button.setAttribute("aria-pressed", String(key === id));
    update();
  }

  const coordinates = (event) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  function gesture() {
    const [first, second] = pointers.values();
    return second ? { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y) } : first;
  }
  surface.addEventListener("pointerdown", (event) => {
    const pawn = event.target.closest(".pawn");
    const light = event.target.closest(".lumen");
    const vision = event.target.closest(".vision-target");
    if (event.button !== 0 || pointers.size >= 2 || (event.target !== canvas && !pawn && !light && !vision)) return;
    if (!pointers.size) {
      dragged = false;
      pressActor = pawn?.dataset.actor;
      pressLight = light;
      pressVision = vision;
    }
    pointers.set(event.pointerId, coordinates(event));
    surface.setPointerCapture(event.pointerId);
    origin = gesture();
    if (pointers.size === 2) dragged = true;
  });
  surface.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, coordinates(event));
    const point = gesture();
    if (!dragged && Math.hypot(point.x - origin.x, point.y - origin.y) < 6) return;
    dragged = true;
    tracking = false;
    const anchor = worldPoint(origin);
    if (point.distance && origin.distance) setZoomLevel(zoom * point.distance / origin.distance);
    pin(anchor, point);
    origin = point;
    request();
  });
  function release(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (!pointers.size && !dragged && event.type === "pointerup") {
      if (pressVision) signs.vision.tap(pressVision);
      else if (pressLight) signs.inspect(pressLight);
      else if (pressActor && !signs?.placing) onSelect(pressActor);
      else {
        const point = worldPoint(coordinates(event));
        const x = Math.floor(point.x);
        const y = Math.floor(point.y);
        onPick(x < 0 || x >= W || y < 0 || y >= H ? null : x + y * W);
      }
    }
    origin = pointers.size ? gesture() : null;
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) surface.addEventListener(type, release);
  (signs ? surface : canvas).addEventListener("wheel", (event) => {
    event.preventDefault();
    if (pointers.size) dragged = true;
    tracking = false;
    setZoom(zoom * Math.exp(bounds(-event.deltaY, -170, 170) * .002), coordinates(event));
  }, { passive: false });
  canvas.addEventListener("keydown", (event) => {
    const deltas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const delta = deltas[event.key];
    if (!delta) return;
    event.preventDefault();
    tracking = false;
    center.x = bounds(center.x + delta[0], 0, W);
    center.y = bounds(center.y + delta[1], 0, H);
    request();
  });
  new ResizeObserver(request).observe(canvas);
  return {
    set, update, follow, refresh: request,
    show(value) { active = value; request(); },
    focusCell(cell) {
      tracking = false;
      center = { x: cell % W + .5, y: Math.floor(cell / W) + .5 };
      request();
    },
    closeUp() { setZoomLevel(Math.max(zoom, 2.4)); request(); },
    zoomBy(factor) { setZoom(zoom * factor); },
  };
}
