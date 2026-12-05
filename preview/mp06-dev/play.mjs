import { boot } from "../mp04-r02-dev/controller.mjs";
import { displayPosition } from "../mp05-dev/world.mjs";
import { paintGround, present } from "../mp05-dev/presentation.mjs";
import * as story from "./story.mjs";
import { readLegacyCopies } from "../mp04-dev/saves.mjs";
import { startClock } from "./clock.mjs";
import { O01 } from "./profile.mjs";
import { daylightPhase, lightAt, moment } from "./projection.mjs";
import { createObservation } from "./observation.mjs";

const light = (state) => lightAt((state.hour ?? 12) * 60 + (state.minute ?? 0));

boot(story, {
  database: "microcosme-mp06-r02",
  fullViewport: true,
  legacyCopiesForMenu: () => readLegacyCopies("microcosme-mp06-r01", story.restore),
  dateOf: ({ day, hour, minute = 0 }) => moment(((day - 1) * 24 + hour) * 60 + minute) + " · " + daylightPhase(hour),
  speeds: [...O01.speeds, O01.candidateSpeed],
  speedLabel: (value) => `×${value}${value === O01.candidateSpeed ? " · expérimental" : ""}`,
  stepMs: O01.stepMs, saveEvery: 30, schedule: startClock,
  present(state, living) {
    present(state, living);
    const world = document.getElementById("world");
    world.style.setProperty("--world-light", (.64 + .36 * light(state)).toFixed(4));
    document.getElementById("field-tools").hidden = !living;
  },
  paintLighting(ctx, state) {
    const shade = .36 * (1 - light(state));
    if (shade === 0) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(20, 32, 54, ${shade})`;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  },
  pose: displayPosition, paintGround, createObservation,
  copyConfirmation: "Ouvrir cette copie dans MP06 ? La partie d’origine reste disponible dans son édition.",
});
