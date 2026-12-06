import { bootObservation } from "../mp06-dev/runtime.mjs";
import { createModelage } from "../mp07-dev/modelage.mjs";
import { createHistoryObservation } from "./observation.mjs";
import * as story from "./story.mjs";

bootObservation(story, {
  database: "microcosme-mp08-r01",
  storage: storageAPIs,
  legacyCopiesForMenu: async () => [],
  speedPreference: "microcosme-mp08-speed",
  createObservation: createHistoryObservation,
  modelage: createModelage(),
});
