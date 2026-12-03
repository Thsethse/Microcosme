const assert = require("node:assert/strict");
const test = require("node:test");
const Motion = require("../preview/v4-i1/island-motion.js");
const Camera = require("../preview/v4-i1/island-camera.js");

test("MP03-R02 T01 · a visual segment fills one tick at each speed", () => {
  for (const interval of [600, 150]) {
    const motion = Motion.create();
    const actors = [{ id: "actor", pos: { space: "surface", x: 2, y: 3 } }];
    motion.retime(interval, 0);
    motion.sync(actors, 0);
    actors[0].pos.x = 3;
    motion.sync(actors, interval);
    assert.equal(motion.sample("actor", interval * 1.5).pos.x, 2.5);
    assert.equal(motion.active(interval * 2 - 1), true);
    assert.equal(motion.sample("actor", interval * 2).pos.x, 3);
    actors[0].pos.x = 4;
    motion.sync(actors, interval * 2);
    assert.equal(motion.sample("actor", interval * 2).pos.x, 3);
    assert.equal(motion.sample("actor", interval * 3).pos.x, 4);
  }
});

test("MP03-R02 T01 · changing cadence preserves the current pose and reaches the target at the next tick", () => {
  const motion = Motion.create();
  const actors = [{ id: "actor", pos: { space: "surface", x: 2, y: 3 } }];
  motion.sync(actors, 0);
  actors[0].pos.x = 3;
  motion.sync(actors, 600);
  for (const [time, interval] of [[900, 150], [975, 600]]) {
    const before = motion.sample("actor", time).pos;
    motion.retime(interval, time);
    assert.deepEqual(motion.sample("actor", time).pos, before);
    assert.equal(motion.sample("actor", time + interval).pos.x, 3);
    assert.equal(motion.active(time + interval), false);
  }
  motion.sync(actors, 1100, true);
  assert.deepEqual(motion.sample("actor", 1100).pos, actors[0].pos);
  assert.equal(motion.active(1100), false);
});

test("MP03-R02 T02 · ×6 respects territorial bounds and the shared legacy default stays ×3", () => {
  const region = { x: 24, y: 12, width: 48, height: 30 };
  const zoomed = Camera.center(region, 71, 41, 12, .4, 6);
  assert.equal(zoomed.zoom, 6);
  assert.ok(zoomed.x >= region.x && zoomed.x + zoomed.width <= region.x + region.width);
  assert.ok(zoomed.y >= region.y && zoomed.y + zoomed.height <= region.y + region.height);
  assert.equal(Camera.pan(region, zoomed, -1, -1, .4, 6).zoom, 6);
  assert.equal(Camera.center(region, 71, 41, 12, .4).zoom, 3);
});
