import { play } from "./stage.mjs";
import * as story from "./story.mjs";

await play({ edition: "J01", story, storageFactory: j01StorageFactory });
