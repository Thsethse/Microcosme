import { play } from "../j01/stage.mjs";
import * as divine from "./readout.mjs";
import * as story from "./story.mjs";

await play({ edition: "CL-01", story, storageFactory: cl01StorageFactory, divine });
