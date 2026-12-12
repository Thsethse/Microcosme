import { play } from "../j01/stage.mjs";
import * as divine from "../cl-01/readout.mjs";
import * as story from "../cl-01-r02/story.mjs";
import { createSigns } from "./signs.mjs";

await play({ edition: "CL-01-R02", story, storageFactory: signStorageFactory, divine,
  camera: { maxZoom: 6.4, contain: true }, stableInterface: true, signs: createSigns() });
