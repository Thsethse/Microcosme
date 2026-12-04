import { emptyFounder, getPlace } from "../preview/mp04-r02-dev/genesis.mjs";
import { manualAppearance } from "../preview/mp04-dev/genesis.mjs";
import { candidatePoints, finishRitual, incarnate, newStory } from "../preview/mp05-dev/story.mjs";

export function draft({ seed = 1984, site = "lisiere", anchor = null } = {}) {
  const story = newStory({ id: "f".repeat(32), rngState: seed });
  const bases = [manualAppearance("adult-h"), manualAppearance("adult-f")];
  story.founders = story.founders.map((_, i) => ({
    ...emptyFounder, ready: true, matter: ["terre", "bois", "roche"][i % 3],
    name: ["Alix", "Aube", "Basile", "Céleste", "Dorian", "Éloïse"][i],
    appearance: bases[i % 2],
  }));
  const ready = finishRitual(story).story;
  ready.place = site;
  ready.anchor = anchor === "edge" ? candidatePoints(site).at(-1) : anchor ?? getPlace(site).cells[0];
  return ready;
}

export function founderIDs() {
  let next = 1;
  return () => (next++).toString(16).padStart(32, "0");
}

export function initial(options, onEvent) {
  return incarnate(draft(options), founderIDs(), onEvent);
}

export function advance(world, minutes) {
  for (let minute = 0; minute < minutes; minute++) world.step();
}
