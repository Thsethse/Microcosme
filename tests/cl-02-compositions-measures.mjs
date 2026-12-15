// node tests/cl-02-compositions-measures.mjs [http://127.0.0.1:8765/preview/cl-02-compositions/]
import assert from "node:assert/strict";
import { define } from "../preview/cl-02-compositions/contract.mjs";
import { compose } from "../preview/cl-02-compositions/generator.mjs";
import { initialize, inspect } from "../preview/cl-02-compositions/properties.mjs";

const url = process.argv[2];
if (!url) {
  const cases = [{}, { width: 24, height: 14, density: 85 }, { width: 10, height: 8 },
    { spacing: 25, density: 125, mode: "cluster" }, { conifers: 100, group: "stones", mode: "edge", rock: true }];
  for (const kind of ["forest", "clearing", "edge"]) for (const params of cases) {
    const rows = Array.from({ length: 25 }, (_, seed) => {
      const c = compose(define(kind, seed, params));
      const { facts } = inspect(c.plan, initialize(c));
      return { attempts: c.plan.attempts, ...facts };
    });
    const data = rows.map(r => r.canopy);
    const mean = name => rows[0].local.map((_, i) =>
      +(rows.reduce((s, f) => s + f.local[i][name], 0) / rows.length).toFixed(3));
    console.log(JSON.stringify({ kind, params, count: rows.length, attempts: Math.max(...rows.map(r => r.attempts)),
      canopy: [Math.min(...data), Math.max(...data)], density: mean("density"), cover: mean("canopy"), conifers: mean("conifers") }));
  }
} else {
  const { chromium, webkit } = await import("playwright");
  const loads = [
    ["clearing", { width: 10, height: 8, density: 75 }],
    ["forest", {}],
    ["forest", { width: 24, height: 14, density: 86, rock: true }],
  ];
  const expected = new Map();
  for (const type of [chromium, webkit]) {
    const browser = await type.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1180, height: 820 } });
      await page.goto(url);
      await page.waitForSelector('body[aria-busy="false"]');
      for (const [kind, params] of loads) {
        const rows = await page.evaluate(async ({ kind, params }) => {
          const { define } = await import("./contract.mjs");
          const { compose } = await import("./generator.mjs");
          const { initialize, properties } = await import("./properties.mjs");
          const { paintPlace } = await import("./canvas.mjs");
          const canvas = document.createElement("canvas");
          const rows = [];
          for (let seed = 0; seed < 20; seed++) {
            await new Promise(resolve => requestAnimationFrame(resolve));
            let validation = 0;
            const start = performance.now();
            const c = compose(define(kind, seed, params), ms => { validation += ms; });
            const state = initialize(c);
            const { plan, space } = c, { items } = plan;
            const generated = performance.now();
            const facts = properties(plan, state, items, space);
            const measured = performance.now();
            paintPlace(canvas, { plan, space, items, facts });
            canvas.getContext("2d").getImageData(0, 0, 1, 1);
            const end = performance.now();
            const ids = items.map(i => [i.individual.id, i.cell, i.dx, i.dy, i.mirror]);
            const shapes = [...new Set(items.map(i => i.individual))].reduce((n, i) => n + i.metrics.cost, 0);
            rows.push({ ids, facts, shapes, generation: generated - start - validation, validation,
              properties: measured - generated, canvas: end - measured, bitmap: [canvas.width, canvas.height] });
          }
          return rows;
        }, { kind, params });
        const key = JSON.stringify([kind, params]);
        const metrics = {};
        for (const name of ["generation", "validation", "properties", "canvas", "shapes"]) {
          const sorted = rows.map(r => r[name]).sort((a, b) => a - b);
          metrics[name] = [9, 18, 19].map(i => +sorted[i].toFixed(2));
        }
        console.log(JSON.stringify({ browser: type.name(), version: browser.version(), kind, params,
          count: rows[0].facts.count, bitmap: rows[0].bitmap, metrics }));
        const sample = rows.map(({ ids, facts }) => ({ ids, facts }));
        if (expected.has(key)) assert.deepEqual(sample, expected.get(key));
        else expected.set(key, sample);
      }
    } finally { await browser.close(); }
  }
}
