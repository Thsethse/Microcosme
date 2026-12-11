import { play } from "../j01/stage.mjs";
import * as divine from "../cl-01/readout.mjs";
import * as story from "./story.mjs";

await play({ edition: "CL-01-R02", story, storageFactory: cl01R02StorageFactory, divine,
  camera: { maxZoom: 6.4, contain: true }, stableInterface: true });
