import { renderResident } from "../../bio-yeux-01/resident.mjs";
import { palette } from "../../bio-col-01/palette.mjs";
import { adultBodies } from "../../bio-yeux-01/adult-body.mjs";
import { ordinaryChoices } from "../../bio-yeux-01/catalogue.mjs";
import { controls as morphology } from "../bio-vis-p5-i6/model.mjs";
import { structureControls, referenceStructure } from "../../bio-yeux-01/body-structure.mjs";
import { referenceCorpulence } from "../../bio-yeux-01/body-corpulence.mjs";
import { chestControls, referenceChest } from "../../bio-yeux-01/chest.mjs";
import { pectoralControls, referencePectorals } from "../../bio-yeux-01/pectorals.mjs";
import { thoraxDetailControls, referenceThoraxDetails } from "../../bio-yeux-01/thorax-details.mjs";
import { abdominalControls, referenceAbdominals } from "../../bio-yeux-01/abdominals.mjs";
import { referencePubicHairLength } from "../../bio-yeux-01/pelvic-details.mjs";
import { references as skinReferences } from "../../bio-yeux-01/skin-colour.mjs";
import { eyeControls, eyePresets, normalizeEyes } from "../../bio-yeux-01/eyes.mjs";
import { detailControls, normalizeDetails } from "../../bio-yeux-01/details.mjs";
import { irisControls, irisPalette, pupilShapes, heterochromias, normalizeIris } from "../../bio-yeux-01/iris.mjs";
import { browControls, browPresets, browColourModes, normalizeBrows } from "../../bio-yeux-01/brows.mjs";
import { noseControls, nosePresets, noseDetailPresets, normalizeNose } from "../../bio-yeux-01/nose.mjs";
import { mouthControls, mouthPresets, normalizeMouth } from "../../bio-yeux-01/mouth.mjs";
import { beardControls, beardPresets, beardZones, normalizeBeard } from "../../bio-yeux-01/beard.mjs";
import {
  markTypes, markZones, markTones, markShapes, individualMarkAxes, groupMarkAxes, normalizeMarks,
} from "../../bio-yeux-01/marks.mjs";
import { scarAxes, scarPresets, normalizeScars } from "../../bio-yeux-01/scars.mjs";
import { makeupFamilies, makeupPalette, maxPaintElements, normalizeMakeup, paintShapes } from "../../bio-yeux-01/makeup.mjs";

const options = (table, field = "label") => Object.entries(table).map(([id, value]) => [id, value[field] ?? value]);
const dyes = palette.map(({ id, name }) => [id, name]);
const naturalHair = palette.filter(({ category }) => category === "natural").map(({ id, name }) => [id, name]);
const hairstyles = ordinaryChoices.map(({ key, name, label }) => [key, `${label} · ${name}`]);
const pigments = makeupPalette.flatMap(([, colours]) => colours.map((colour) => [colour, colour]));
const percentage = (label) => ({ label, min: 0, max: 100 });

function element(tag, label) {
  const node = document.createElement(tag);
  if (label) node.textContent = label;
  return node;
}

function section(parent, title, collapsible = true) {
  const node = element(collapsible ? "details" : "fieldset");
  node.append(element(collapsible ? "summary" : "legend", title));
  const content = element("div");
  content.className = "editor-fields";
  node.append(content);
  parent.append(node);
  return content;
}

function mountField(parent, label, value, settings, apply) {
  const container = element("label", label);
  const control = element(settings.options ? "select" : "input");
  control.setAttribute("aria-label", label);
  let get;
  if (settings.options) {
    for (const [key, name] of settings.options) control.add(new Option(name, key));
    control.value = value;
    get = () => control.value;
  } else if (typeof value === "boolean") {
    control.type = "checkbox";
    control.checked = value;
    get = () => control.checked;
  } else if (typeof value === "number") {
    control.type = settings.slider ? "range" : "number";
    control.min = settings.min;
    control.max = settings.max;
    control.step = settings.integer || (settings.unit === "" && settings.step === 1) ? 1 : "any";
    control.required = true;
    control.value = value;
    get = () => control.valueAsNumber;
  } else {
    control.type = "text";
    control.maxLength = 128;
    control.value = value;
    get = () => control.value;
  }
  if (control.type === "range") {
    const display = element("output", String(value));
    container.append(display);
    let frame;
    control.addEventListener("input", () => {
      display.textContent = control.value;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { if (control.isConnected) apply(get(), true); });
    });
    control.addEventListener("change", () => {
      cancelAnimationFrame(frame);
      queueMicrotask(() => { display.textContent = control.value; });
    });
  }
  control.addEventListener("change", () => {
    if (control.checkValidity() && apply(get()) !== false) {
      value = get();
    } else if (control.type === "checkbox") {
      control.checked = value;
    } else {
      control.value = value;
    }
  });
  container.append(control);
  parent.append(container);
}

function button(parent, label, action) {
  const node = element("button", label);
  node.type = "button";
  node.onclick = action;
  parent.append(node);
  return node;
}

const at = (data, path) => path.reduce((value, key) => value?.[key], data);

export function mountAppearanceEditor(root, read, commit, swapBody, reportError, { family, live } = {}) {
  let previewing = false;
  function field(parent, label, value, settings, apply) {
    mountField(parent, label, value, { ...settings, slider: Boolean(family) }, (value, preview) => {
      previewing = Boolean(preview);
      try { return apply(value); }
      finally { previewing = false; }
    });
  }
  const inFamily = (name) => !family || family === name;
  function references(parent, title, alternatives, result, apply) {
    const box = section(parent, title);
    box.classList.add("visual-references");
    let rendered = false;
    box.parentElement.addEventListener("toggle", () => {
      if (!box.parentElement.open || rendered) return;
      rendered = true;
      for (const [label, value] of alternatives) {
        try {
          const next = structuredClone(read());
          result(next, value);
          const choice = button(box, label, () => apply(value));
          const thumbnail = element("span");
          thumbnail.innerHTML = renderResident({ ...next, identity: { id: "reference" } });
          choice.prepend(thumbnail);
        } catch { /* The full catalogue remains available if a reference cannot fit this face. */ }
      }
    });
  }
  function change(path, value, rebuild = false, apply = (value) => value) {
    try {
      const next = structuredClone(read());
      const container = at(next, path.slice(0, -1));
      const key = path.at(-1);
      const result = apply(value);
      if (result === undefined) delete container[key];
      else container[key] = result;
      if (previewing) { live?.(next); return true; }
      next.history.push({ target: path.join("."), source: "Modelage de la première souche" });
      return commit(next, rebuild);
    } catch (error) {
      if (!previewing) reportError(error.message);
      return false;
    }
  }

  function scalar(parent, path, value, spec, convert) {
    field(parent, spec.label, value, spec, (value) => change(path, value, false, convert));
  }

  function group(parent, path, title, axes, defaults, normalize) {
    const box = section(parent, title);
    const values = () => at(read(), path) ?? defaults;
    for (const [key, spec] of Object.entries(axes)) {
      field(box, spec.label, values()[key], spec, (value) =>
        change(path, { ...values(), [key]: value }, false, normalize));
    }
    return box;
  }

  function choose(parent, label, current, choices, apply) {
    field(parent, label, current, { options: choices }, apply);
  }

  function preset(parent, title, items, apply) {
    choose(parent, title, "", [["", "Choisir…"], ...options(items)], (key) => key && apply(items[key].values));
  }

  function face(parent, title, key, axes, normalize, presets, extra) {
    const path = ["biology", "face", key];
    const box = group(parent, path, title, axes, normalize({}), normalize);
    if (presets) preset(box, "Préréglage", presets, (values) => change(path, values, true, normalize));
    if (family && (key === "eyes" || key === "nose")) {
      const samples = Object.values(presets).map(({ label, values }) => [label, values]);
      references(box, "Références visuelles", samples, (next, values) => { next.biology.face[key] = normalize(values); },
        (values) => change(path, values, true, normalize));
    }
    if (extra) extra(box, path, () => at(read(), path) ?? normalize({}));
    if (at(read(), path)) button(box, "Rétablir le tracé de référence", () => change(path, undefined, true));
  }

  function list(parent, path, title, config) {
    const box = section(parent, title);
    const values = () => at(read(), path) ?? [];
    const set = (next, rebuild) => change(path, next, rebuild, config.normalize);
    for (const [index, item] of values().entries()) {
      const row = section(box, config.label(item, index));
      const update = (patch, rebuild = false) => set(values().map((entry, i) =>
        i === index ? { ...entry, ...patch } : entry), rebuild);
      config.fields(row, structuredClone(item), update);
      button(row, "Retirer", () => set(values().filter((_, i) => i !== index), true));
    }
    choose(box, config.addLabel, "", [["", "Choisir…"], ...config.choices], (type) =>
      type && set([...values(), config.create(type, values())], true));
  }

  function nextId(prefix, used) {
    let n = 1;
    while (used.some(({ id }) => id === prefix + n)) n++;
    return prefix + n;
  }

  function marks(parent, acquired) {
    const group = acquired ? "acquired" : "biology";
    list(parent, [group, "marks"], acquired ? "Marques acquises" : "Marques de naissance", {
      label: ({ type }, index) => `${markTypes[type].label} ${index + 1}`,
      normalize: normalizeMarks, addLabel: "Ajouter une marque", choices: options(markTypes),
      create: (type) => ({
        type, id: nextId("m", [...read().biology.marks ?? [], ...read().acquired.marks ?? []]),
      }),
      fields(row, item, update) {
        const grouped = markTypes[item.type].form === "group";
        const axes = grouped ? groupMarkAxes : individualMarkAxes;
        for (const [key, label] of Object.entries(axes)) {
          field(row, label, item[key], { min: 0, max: key === "angle" ? 180 : 100 }, (value) => update({ [key]: value }));
        }
        choose(row, "Forme", item.shape, options(markShapes), (shape) => update({ shape }));
        choose(row, "Teinte", item.tone, options(markTones), (tone) => update({ tone }));
        if (grouped) {
          field(row, "Graine de répartition", item.seed, {}, (seed) => update({ seed }));
          for (const [zone, label] of Object.entries(markZones)) {
            field(row, label, item.zones.includes(zone), {}, (enabled) => {
              const zones = Object.keys(markZones).filter((key) => key === zone ? enabled : item.zones.includes(key));
              if (update({ zones }) === false) return false;
              item.zones = zones;
              return true;
            });
          }
        }
      },
    });
  }

  function cosmetics(parent) {
    const box = section(parent, "Maquillage");
    const path = ["voluntary", "makeup"];
    const makeup = () => read().voluntary.makeup ?? normalizeMakeup();
    for (const [key, { label, fields }] of Object.entries(makeupFamilies)) {
      const panel = section(box, label);
      const values = () => makeup()[key];
      const set = (next, redraw = false) => change(path, { ...makeup(), [key]: next }, redraw, normalizeMakeup);
      const edit = (group, item, update) => {
        for (const [key, spec] of Object.entries(fields)) {
          if (spec.pigment) {
            const choices = spec.initial === null ? [["", "Aucune"], ...pigments] : pigments;
            choose(group, spec.label, item[key] ?? "", choices, (value) => update({ [key]: value || null }));
          } else field(group, spec.label, item[key], spec, (value) => update({ [key]: value }));
        }
      };
      field(panel, "Appliquer", values().enabled, {}, (enabled) => set({ ...values(), enabled }));
      if (key !== "paint") {
        edit(panel, values(), (patch) => set({ ...values(), ...patch }));
        continue;
      }
      for (const [index, item] of values().elements.entries()) {
        const row = section(panel, `${paintShapes[item.shape]} ${index + 1}`);
        const update = (patch, rebuild = false) => set({ ...values(),
          elements: values().elements.map((entry, i) => i === index ? { ...entry, ...patch } : entry),
        }, rebuild);
        choose(row, "Forme", item.shape, options(paintShapes), (shape) => update({ shape }, true));
        field(row, "Symétrie", item.mirror, {}, (mirror) => update({ mirror }));
        edit(row, item, update);
        button(row, "Retirer", () => set({ ...values(), elements: values().elements.filter((_, i) => i !== index) }, true));
      }
      if (values().elements.length < maxPaintElements) {
        choose(panel, "Ajouter une peinture", "", [["", "Choisir…"], ...options(paintShapes)],
          (shape) => shape && set({ ...values(), enabled: true, elements: [...values().elements, { shape }] }, true));
      }
    }
  }

  const appearance = read();
  root.replaceChildren();
  if (!appearance) return;
  const { biology, physical, voluntary } = appearance;
  const { body, skin } = biology;
  const hair = () => read().voluntary.hairstyle;
  const hairKey = `${hair().style}:${hair().arrangement}`;
  function setHair(key) {
    const [style, arrangement] = key.split(":");
    return change(["voluntary", "hairstyle"], { ...hair(), style, arrangement });
  }
  const quick = section(root, family ? {
    body: "Base et volume", pigment: "Peau", face: "Traits", hair: "Coiffure", details: "Finitions",
  }[family] : "Ajustements rapides", false);
  if (inFamily("body")) {
      choose(quick, "Base adulte", body, options(adultBodies, "name"), swapBody);
      scalar(quick, ["physical", "corpulence"], physical.corpulence ?? referenceCorpulence, percentage("Corpulence"));
  }
  if (inFamily("hair")) {
      choose(quick, "Coiffure", hairKey, hairstyles.some(([key]) => key === hairKey) ? hairstyles :
        [[hairKey, hairKey], ...hairstyles], setHair);
      if (family) references(quick, "Références visuelles", [0, 9, 29, 49, 74, 109].map((i) => [hairstyles[i][1], hairstyles[i][0]]),
        (next, key) => {
          const [style, arrangement] = key.split(":");
          next.voluntary.hairstyle = { ...hair(), style, arrangement };
        }, setHair);
  }
  if (inFamily("pigment")) {
      scalar(quick, ["biology", "naturalHairColor"], biology.naturalHairColor,
        { label: "Couleur naturelle des cheveux", options: naturalHair });
      scalar(quick, ["biology", "skin", "pigmentation"], skin.pigmentation, percentage("Pigmentation"));
  }

  const details = family ? quick : section(root, "Personnalisation détaillée");
  if (inFamily("body")) {
    const shape = section(details, "Morphologie");
    group(shape, ["biology", "structure"], "Ossature", structureControls, referenceStructure);
    if (body === "adult-f") group(shape, ["physical", "chest"], "Poitrine", chestControls, referenceChest);
    else group(shape, ["physical", "pectorals"], "Pectoraux", pectoralControls, referencePectorals);
    group(shape, ["physical", "thoraxDetails"], "Détails du thorax", thoraxDetailControls, referenceThoraxDetails[body]);
    group(shape, ["physical", "abdominals"], "Abdominaux", abdominalControls, referenceAbdominals);
    scalar(shape, ["physical", "pubicHairLength"], physical.pubicHairLength ?? referencePubicHairLength,
      percentage("Longueur de la pilosité pubienne"));

  }
  if (inFamily("pigment")) {
    const colours = section(details, "Peau et cheveux");
    choose(colours, "Repère de pigmentation", "", [["", "Choisir…"], ...skinReferences.map((ref) =>
      [String(ref.position), ref.name ?? ref.label ?? String(ref.position)])], (value) =>
      value && change(["biology", "skin", "pigmentation"], Number(value), true));
    scalar(colours, ["biology", "skin", "tonality"], skin.tonality, percentage("Tonalité"));
  }
  if (inFamily("hair")) {
    const colours = family ? quick : details;
    scalar(colours, ["voluntary", "dye"], voluntary.dye ?? "",
      { label: "Teinture", options: [["", "Aucune"], ...dyes] }, (value) => value || undefined);
    for (const [key, label] of Object.entries({ accessories: "Accessoires", contrast: "Contraste", monochrome: "Monochrome" })) {
      scalar(colours, ["voluntary", "hairstyle", key], hair()[key] ?? key !== "monochrome", { label });
    }
  }
  if (inFamily("face")) {
    const head = section(details, "Yeux et traits du visage");
    group(head, ["biology", "morphology"], "Forme du visage", morphology,
      Object.fromEntries(Object.keys(morphology).map((key) => [key, 1])));
    face(head, "Forme des yeux", "eyes", eyeControls, normalizeEyes, eyePresets);
    face(head, "Iris", "iris", irisControls, normalizeIris, null, (panel, path, values) => {
      const irisColours = irisPalette.map(({ id, label }) => [id, label]);
      for (const [key, label, choices] of [
        ["primary", "Couleur principale", irisColours], ["secondary", "Couleur secondaire", irisColours],
        ["pupilShape", "Forme de la pupille", options(pupilShapes)], ["heterochromia", "Hétérochromie", options(heterochromias)],
      ]) choose(panel, label, values()[key], choices, (value) =>
        change(path, { ...values(), [key]: value }, false, normalizeIris));
    });
    face(head, "Sourcils", "brows", browControls, normalizeBrows, browPresets, (panel, path, values) => {
      for (const [key, label] of Object.entries({ absent: "Sans sourcils", monobrow: "Monosourcil", slit: "Fente" })) {
        field(panel, label, values()[key], {}, (value) => change(path, { ...values(), [key]: value }, false, normalizeBrows));
      }
      choose(panel, "Mode de coloration", values().colourMode, options(browColourModes), (colourMode) =>
        change(path, { ...values(), colourMode }, false, normalizeBrows));
      choose(panel, "Couleur indépendante", values().colour, dyes, (colour) =>
        change(path, { ...values(), colour }, false, normalizeBrows));
    });
    face(head, "Nez", "nose", noseControls, normalizeNose, nosePresets, (panel, path, values) => {
      preset(panel, "Niveau de détail", noseDetailPresets, (detail) =>
        change(path, { ...values(), ...detail }, true, normalizeNose));
    });
    face(head, "Bouche et lèvres", "mouth", mouthControls, normalizeMouth, mouthPresets);

  }
  if (inFamily("details")) {
    const eyeDetails = section(details, "Paupières, cils et contours");
    const detailPath = ["biology", "face", "details"];
    const eyeValues = () => read().biology.face.details ?? normalizeDetails({});
    const eyeLabels = { upper: "Pli supérieur", lower: "Pli inférieur", lashes: "Cils", shadows: "Cernes", contours: "Contours" };
    for (const [key, axes] of Object.entries(detailControls)) {
      const panel = section(eyeDetails, eyeLabels[key]);
      for (const [axis, spec] of Object.entries(axes)) {
        field(panel, spec.label, eyeValues()[key][axis], spec, (value) =>
          change(detailPath, { ...eyeValues(), [key]: { ...eyeValues()[key], [axis]: value } }, false, normalizeDetails));
      }
  }
    if (biology.face.details) button(eyeDetails, "Rétablir le tracé de référence", () => change(detailPath, undefined, true));
    const beardPath = ["physical", "beard"];
    const beardValues = () => read().physical.beard ?? normalizeBeard({});
    const beard = group(details, beardPath, "Pilosité faciale", beardControls, beardValues(), normalizeBeard);
    preset(beard, "Préréglage", beardPresets, (values) =>
      change(beardPath, { ...beardValues(), ...values }, true, normalizeBeard));
    scalar(beard, ["voluntary", "shaved"], voluntary.shaved ?? false, { label: "Rasage" });
    for (const [key, label] of Object.entries(beardZones)) {
      field(beard, label, beardValues().zones[key], {}, (value) => change(beardPath,
        { ...beardValues(), zones: { ...beardValues().zones, [key]: value } }, false, normalizeBeard));
  }
    choose(beard, "Mode de coloration", beardValues().colourMode,
      [["hair", "Identique aux cheveux"], ["darker", "Plus foncée"], ["independent", "Indépendante"]],
      (colourMode) => change(beardPath, { ...beardValues(), colourMode }, false, normalizeBeard));
    choose(beard, "Couleur indépendante", beardValues().colour, dyes,
      (colour) => change(beardPath, { ...beardValues(), colour }, false, normalizeBeard));

    marks(details, false);
    marks(details, true);
    list(details, ["acquired", "scars"], "Cicatrices", {
      label: (_, index) => `Cicatrice ${index + 1}`,
      normalize: normalizeScars, addLabel: "Ajouter une cicatrice", choices: options(scarPresets),
      create: (type, items) => ({ id: nextId("s", items), ...scarPresets[type].values }),
      fields(row, item, update) {
        preset(row, "Préréglage", scarPresets, (values) => update({ mode: "line", sutures: false, ...values }, true));
        choose(row, "Type", item.mode, [["line", "Linéaire"], ["patch", "Surfacique"]], (mode) => update({ mode }));
        for (const [key, spec] of Object.entries(scarAxes)) {
          field(row, spec.label, item[key], { ...spec, integer: key === "traces" }, (value) => update({ [key]: value }));
        }
        field(row, "Sutures", item.sutures, {}, (sutures) => update({ sutures }));
        field(row, "Graine de texture", item.seed, {}, (seed) => update({ seed }));
      },
    });
    cosmetics(details);
  }
}
