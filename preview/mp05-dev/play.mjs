import { boot } from "../mp04-r02-dev/controller.mjs";
import { places, position } from "../mp03-dev/territory.mjs";
import { labels, reasonOf } from "./cognition.mjs";
import { minuteMs, P01 } from "./profile.mjs";
import { displayPosition } from "./world.mjs";
import * as story from "./story.mjs";

const digits = (value) => String(value).padStart(2, "0");
const dateOf = ({ day, hour, minute }) => `Jour ${day} · ${digits(hour)} h${minute === undefined ? "" : ` ${digits(minute)}`}`;
const worldElement = document.getElementById("world");
const extinction = document.getElementById("extinction");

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

function present(state, living) {
  const hour = state.hour + (state.minute ?? 0) / 60;
  const light = (1 + Math.cos((hour - 12) * Math.PI / 12)) / 2;
  worldElement.style.setProperty("--daylight", light.toFixed(3));
  const extinct = living && state.people.every(({ death }) => death);
  extinction.hidden = !extinct;
  if (extinct && !extinction.textContent) extinction.textContent = "Les six fondateurs sont décédés.";
}

function paintGround(ctx, { resources = {} }) {
  // Render only world fixtures here. Individual perception never reads the canvas.
  for (const { cell, type, stock } of Object.values(resources)) {
    const { x, y } = position(cell);
    const left = x * 32 + 16;
    const top = y * 32 + 17;
    if (type === "spring") {
      ctx.fillStyle = "#455f65";
      ctx.beginPath();
      ctx.ellipse(left, top, 12, 8, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = "#8abec3";
      ctx.beginPath();
      ctx.ellipse(left, top - 1, 8, 4, 0, 0, 2 * Math.PI);
      ctx.fill();
    } else {
      ctx.fillStyle = "#3e653c";
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.ellipse(left + dx, top - 2 + Math.abs(dx) / 3, 5, 6, dx / 10, 0, 2 * Math.PI);
        ctx.fill();
      }
      if (stock > 0) {
        ctx.fillStyle = "#e89a77";
        for (const [dx, dy] of [[-5, -1], [1, -6], [5, 1]]) ctx.fillRect(left + dx, top + dy, 3, 3);
      }
    }
  }
}

boot(story, {
  database: "microcosme-mp05-r01", dateOf, speeds: P01.speeds, stepMs: minuteMs, saveEvery: 30,
  describe, present, pose: displayPosition, paintGround,
  copyConfirmation: "Ouvrir une copie dans MP05 ? La partie d’origine reste disponible dans son édition.",
});
