import { play } from "../j01/stage.mjs";
import * as divine from "../cl-01/readout.mjs";
import * as story from "./story.mjs";
import { createSigns } from "../cl-01-signe/signs.mjs";
import { createVision } from "./vision.mjs";
import { gratitude } from "./gratitude.mjs";

await play({ edition: "CL-01-Vision", story, storageFactory: visionStorageFactory, divine,
  camera: { maxZoom: 6.4, contain: true }, stableInterface: true, signs: createSigns(createVision()), gratitude });
