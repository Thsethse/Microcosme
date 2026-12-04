import { boot } from "../mp04-r02-dev/controller.mjs";
import { places } from "../mp03-dev/territory.mjs";
import { labels, reasonOf } from "./cognition.mjs";
import { minuteMs, P01 } from "./profile.mjs";
import { displayPosition } from "./world.mjs";
import * as story from "./story.mjs";
import { paintGround, present } from "./presentation.mjs";

const digits = (value) => String(value).padStart(2, "0");
const dateOf = ({ day, hour, minute }) => `Jour ${day} · ${digits(hour)} h${minute === undefined ? "" : ` ${digits(minute)}`}`;
function describe(person) {
  const { name, position, origin, body, intention, death } = person;
  const phase = intention?.action?.phase;
  return {
    name, place: places.find(({ id }) => id === origin.place).name,
    position: `(${position.x}, ${position.y})`,
    energy: Math.round(body.energy), food: Math.round(body.food),
    water: Math.round(body.water), health: Math.round(body.health),
    activity: death ? labels.dead : phase === "gather" ? labels.gather :
      phase === "move" && intention.task !== "explore" ? labels.travel :
        labels[intention?.task] ?? "En attente d’une initiative",
    reason: reasonOf(person),
  };
}


boot(story, {
  database: "microcosme-mp05-r01", dateOf, speeds: P01.speeds, stepMs: minuteMs, saveEvery: 30,
  describe, present, pose: displayPosition, paintGround,
  copyConfirmation: "Ouvrir une copie dans MP05 ? La partie d’origine reste disponible dans son édition.",
});
