import assert from "node:assert/strict";
import test from "node:test";
import { ambientEvent, criticalNotice, forestLighting } from "../preview/mp06-dev/projection.mjs";
import { createNotices } from "../preview/mp06-dev/notices.mjs";
import { O01 } from "../preview/mp06-dev/profile.mjs";

test("MP06-R03 · notices récentes et éphémères en temps réel, sans rejouer les anciennes traces", () => {
  const ordinary = { id: 8, type: "outcome", actor: "a", facts: { task: "explore", status: "completed" } };
  const significant = { id: 9, type: "discovery", actor: "a", target: "arbuste-1", facts: { type: "shrub" } };
  const critical = { id: 10, type: "death", actor: "b" };
  const window = createNotices(() => undefined);
  try {
    assert.equal(ambientEvent(ordinary), null);
    window.reset(10);
    window.update([ordinary, significant, critical], 500);
    assert.equal(window.local.size, 0);
    assert.equal(window.deaths.size, 1);
    window.reset(8);
    window.update([ordinary, significant, critical], 600);
    assert.match(window.local.get("a").text, /arbuste fruitier/);
    assert.equal(window.local.get("a").until, 600 + O01.notificationMs);
    window.update([ordinary, significant, critical], 600 + O01.notificationMs - 1);
    assert.equal(window.local.size, 1);
    window.update([ordinary, significant, critical], 600 + O01.notificationMs);
    assert.equal(window.local.size + window.deaths.size, 0);
    assert.equal(criticalNotice({ body: { water: 10, food: 100, health: 100, energy: 100 } }), null);
    assert.match(criticalNotice({ body: { water: 8, food: 100, health: 100, energy: 7 } }).detail, /Hydratation.*Énergie/);
  } finally {
    window.reset(0);
  }
});

test("MP06-R03 · lumière continue, distincte à l’aube et au crépuscule", () => {
  const night = forestLighting(0);
  assert.deepEqual(night, forestLighting(1440));
  assert(night.opacity < .35 && night.minimap >= .75);
  assert.equal(forestLighting(720).opacity, 0);
  const dawn = forestLighting(420);
  const dusk = forestLighting(1170);
  assert.deepEqual(dawn.minimap, dusk.minimap);
  assert.notDeepEqual(dawn.color, dusk.color);
  for (const boundary of [360, 480, 1080, 1260, 1440]) {
    const current = forestLighting(boundary);
    const previous = forestLighting(boundary - 1);
    assert(Math.abs(current.opacity - previous.opacity) < .001);
    assert(Math.abs(current.minimap - previous.minimap) < .001);
  }
});
