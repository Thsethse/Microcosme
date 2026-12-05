import { readLegacyCopies } from "../mp04-dev/saves.mjs";
import { createObservation } from "../mp06-dev/observation.mjs";
import { bootObservation } from "../mp06-dev/runtime.mjs";
import { createModelage } from "./modelage.mjs";
import * as socialObservation from "./observation.mjs";
import * as story from "./story.mjs";

bootObservation(story, {
  database: "microcosme-mp07-r01",
  storage: storageAPIs,
  legacyCopiesForMenu: () => readLegacyCopies("microcosme-mp06-r02", story.importStory, storageAPIs.factory),
  speedPreference: "microcosme-mp07-speed",
  copyConfirmation: "Ouvrir cette copie dans MP07 ?",
  createObservation: (context) => createObservation(context, socialObservation),
  modelage: createModelage(),
});
