import * as mp05 from "../mp05-dev/story.mjs";

export { candidatePoints, finishRitual, getPlace, incarnationCells, matters,
  newStory, snapshot, worldView } from "../mp05-dev/story.mjs";

export const incarnate = (draft, allocate, onEvent) => mp05.incarnate(draft, allocate, onEvent, true);
export const restore = (raw, onEvent) => mp05.restore(raw, onEvent, true);
export const importStory = (raw) => mp05.importStory(raw, true);
