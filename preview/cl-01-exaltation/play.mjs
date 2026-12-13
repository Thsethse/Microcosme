import { play } from "../j01/stage.mjs";
import * as divine from "../cl-01/readout.mjs";
import * as story from "./story.mjs";
import { createSigns } from "../cl-01-signe/signs.mjs";
import { createVision } from "../cl-01-vision/vision.mjs";
import { gratitude } from "../cl-01-vision/gratitude.mjs";
import { createGift } from "../cl-01-don/composer.mjs";
import { createExaltation } from "./exaltation.mjs";

await play({ edition: "CL-01-Exaltation", story, storageFactory: exaltationStorageFactory, divine,
  camera: { maxZoom: 6.4, contain: true }, stableInterface: true, signs: createSigns(createVision(), createGift(), createExaltation()), gratitude });
