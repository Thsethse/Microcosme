import { play } from "../j01/stage.mjs";
import * as divine from "../cl-01/readout.mjs";
import * as story from "./story.mjs";
import { createSigns } from "../cl-01-signe/signs.mjs";
import { createVision } from "../cl-01-vision/vision.mjs";
import { gratitude } from "../cl-01-vision/gratitude.mjs";
import { createGift } from "./composer.mjs";

await play({ edition: "CL-01-Don", story, storageFactory: donStorageFactory, divine,
  camera: { maxZoom: 6.4, contain: true }, stableInterface: true, signs: createSigns(createVision(), createGift()), gratitude });
