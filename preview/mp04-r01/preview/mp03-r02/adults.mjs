import { generateAdult } from "./dependencies/bio-yeux-01/adult-generator.mjs";
import { migrateResidentSkin } from "./dependencies/bio-yeux-01/resident.mjs";
import { residentWitnesses } from "./dependencies/bio-yeux-01/resident-witnesses.mjs";

export function experimentalAdult(request, slot) {
  if (slot < 2) {
    // Reuse the two hand-authored adult witnesses through the explicit v2 reader.
    const manual = residentWitnesses()[slot];
    return { resident: migrateResidentSkin({ ...manual, identity: { id: request.id } }) };
  }
  const generated = generateAdult(request);
  if (slot < 4) return generated;

  // Keep the generation provenance and apply a confirmed choice in the existing catalogue.
  const resident = generated.resident;
  resident.voluntary.hairstyle = { style: slot === 4 ? "p5-061" : "p5-038", arrangement: "G" };
  resident.history.push({ target: "voluntary.hairstyle", source: "Choix de la population expérimentale MP03-R01" });
  return generated;
}
