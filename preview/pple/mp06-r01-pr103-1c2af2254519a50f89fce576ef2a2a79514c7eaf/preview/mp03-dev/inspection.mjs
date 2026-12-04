import { places } from "./territory.mjs";

export function residentReadout(person, state, labels) {
  const { position, origin, memory } = person;
  const lastFailure = memory.journal.find((entry) => entry.type === "failure" &&
    entry.at === (state.day - 1) * 24 + state.hour);
  return {
    name: person.name,
    place: places.find(({ id }) => id === origin.place).name,
    position: `(${position.x}, ${position.y})`,
    energy: person.energy,
    hunger: person.hunger,
    food: person.food,
    activity: labels[person.intention?.task] ?? "Observation",
    reason: lastFailure ? person.reason + " · " + lastFailure.message : person.reason,
  };
}
