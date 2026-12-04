import { boot } from "../mp04-r02-dev/controller.mjs";
import { displayPosition } from "../mp05-dev/world.mjs";
import { paintGround, present } from "../mp05-dev/presentation.mjs";
import * as story from "../mp05-dev/story.mjs";
import { startClock } from "./clock.mjs";
import { O01 } from "./profile.mjs";
import { daylightPhase, moment } from "./projection.mjs";
import { createObservation } from "./observation.mjs";

const query = new URLSearchParams(location.search);
const candidate = query.has("mesures") && query.has("essai-x10");

boot(story, {
  database: "microcosme-mp06-r01",
  dateOf: ({ day, hour, minute = 0 }) => moment(((day - 1) * 24 + hour) * 60 + minute) + " · " + daylightPhase(hour),
  speeds: candidate ? [...O01.speeds, O01.candidateSpeed] : O01.speeds,
  speedLabel: (value) => `Vitesse ×${value}${value === O01.candidateSpeed ? " · essai QT06" : ""}`,
  stepMs: O01.stepMs, saveEvery: 30, schedule: startClock,
  present(state, living) {
    present(state, living);
    document.getElementById("field-tools").hidden = !living;
  },
  pose: displayPosition, paintGround, createObservation,
  copyConfirmation: "Ouvrir cette copie dans MP06 ? La partie d’origine reste disponible dans son édition.",
});
