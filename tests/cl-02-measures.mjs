// node tests/cl-02-measures.mjs [http://127.0.0.1:8765/preview/cl-02-morphologie/]
import { generate } from "../preview/cl-02-morphologie/generator.mjs";
import { realize } from "../preview/cl-02-morphologie/geometry.mjs";
import { profiles } from "../preview/cl-02-morphologie/profiles.mjs";

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = p => Number(sorted[Math.ceil(sorted.length * p) - 1].toFixed(3));
  return { min: sorted[0], median: at(.5), p95: at(.95), max: at(1) };
}
const times = [], counts = [], bytes = [], points = [];
for (const profile of Object.keys(profiles)) {
  const forms = [], signatures = new Set();
  for (let seed = 0; seed < 100; seed++) {
    const start = performance.now();
    const model = generate(profile, seed);
    const item = realize(model, seed);
    times.push(performance.now() - start);
    forms.push(item.metrics.cost);
    bytes.push(Buffer.byteLength(JSON.stringify(model)));
    points.push(item.graphic.shapes.reduce((sum, shape) => sum + shape.points.length, 0));
    // Sans nom de profil, couleur, position, dimensions, graine ni rotation.
    signatures.add(JSON.stringify(item.graphic.shapes.map(s => [s.parent, model.components[s.component].shape])));
  }
  counts.push(...forms);
  console.log(profile, signatures.size, "structures sur 100", stats(forms));
}
console.log("Node", process.version, { forms: stats(counts), points: stats(points), modelBytes: stats(bytes), ms: stats(times) });

if (process.argv[2]) {
  const { chromium, webkit } = await import("playwright");
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1180, height: 820 }, hasTouch: true });
      await page.goto(process.argv[2]);
      const results = await page.evaluate(async () => {
        const { batch } = await import("./generator.mjs");
        const { realize } = await import("./geometry.mjs");
        const { prepare, paint } = await import("./canvas.mjs");
        const canvas = document.createElement("canvas");
        canvas.width = 480;
        canvas.height = 360;
        const ctx = canvas.getContext("2d");
        const samples = [];
        for (let seed = 0; seed < 120; seed += 6) {
          const start = performance.now();
          const items = batch("tree", seed).map(model => [model, realize(model)]);
          const ready = performance.now();
          for (const [model, item] of items) {
            const { xMin, yMin, width, height } = item.graphic.bounds;
            const s = Math.min(480 / width, 360 / height);
            ctx.resetTransform();
            ctx.clearRect(0, 0, 480, 360);
            ctx.setTransform(s, 0, 0, -s, -xMin * s, 360 + yMin * s);
            paint(ctx, prepare(model, item), item);
            ctx.getImageData(240, 180, 1, 1);
          }
          samples.push({ generation: ready - start, canvas: performance.now() - ready });
        }
        return samples;
      });
      console.log(engine.name(), browser.version(), "20 lots de 6 arbres (ms)", {
        generation: stats(results.map(r => r.generation)), canvas: stats(results.map(r => r.canvas)),
      });
    } finally { await browser.close(); }
  }
}
