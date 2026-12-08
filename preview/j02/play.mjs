import { play } from "../j01/stage.mjs";
import * as divine from "./readout.mjs";
import * as story from "./story.mjs";

await play({ edition: "J02", story, storageFactory: j02StorageFactory, divine });
