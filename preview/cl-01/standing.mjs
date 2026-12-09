import { skinColour } from "../../bio-yeux-01/skin-colour.mjs";
import { historicalSkin } from "../../bio-yeux-01/skin-settings.mjs";

const svgNamespace = "http://www.w3.org/2000/svg";

function shape(tag, attributes) {
  const part = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) part.setAttribute(name, value);
  return part;
}

export function standingResident(person, drawings) {
  const resident = person.resident;
  const { pigmentation, tonality } = resident.biology.skin ?? historicalSkin;
  const skin = skinColour(pigmentation, tonality).hex;
  const figure = shape("svg", { viewBox: "0 0 160 270", "aria-hidden": "true", focusable: "false",
    "data-standing": "" });
  const path = (d, fill, stroke = "#292924", width = 2) =>
    shape("path", { d, fill, stroke, "stroke-width": width, "stroke-linejoin": "round", "stroke-linecap": "round" });
  figure.append(
    shape("ellipse", { cx: 80, cy: 256, rx: 38, ry: 8, fill: "#111e25", opacity: ".27" }),
    path("M55 164h23l-2 79H57l-4-43z M81 164h22l3 36-4 43H84z", "#4d483d"),
    path("M57 239h19l1 14-27 1q-3-7 7-15z M84 239h18q11 8 8 15H83z", "#342c26"),
    path("M51 111Q39 130 40 158l-4 27q1 10 8 8l7-30 7-39z", skin),
    path("M108 111q13 19 12 47l4 27q-1 10-8 8l-7-30-7-39z", skin),
    path("M68 90h24l3 21H65z", skin),
    path("M63 101q16 13 34 0l17 11-2 30-10-6 6 46q-27 10-56 0l6-46-10 6-2-29z", "#667756"),
    path("M64 103q16 17 33 0m-42 68q26 7 50 0", "none", "#a9aa79", 2.5),
  );
  const head = drawings.draw(resident, "portrait");
  for (const [key, value] of Object.entries({ x: 27, y: 1, width: 106, height: 111 })) {
    head.setAttribute(key, value);
  }
  figure.append(head);
  return figure;
}
