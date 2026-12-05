import { dispositions, quality, traits } from "./profile.mjs";

export function createModelage() {
  const panel = document.getElementById("modelage-dispositions");
  const values = document.getElementById("modelage-values");
  let shown;
  return {
    refresh(story, index, dirty, blocked) {
      const current = story.modelage[index];
      const generated = dispositions(story.rngState, index);
      panel.hidden = !story.founders[index]?.appearance;
      if (panel.hidden) return;
      const key = JSON.stringify([story.id, index, current, blocked]);
      if (shown === key) return;
      shown = key;
      const render = () => {
        for (const [trait, { range, output }] of fields) {
          const value = (story.modelage[index] ?? generated)[trait];
          range.value = value;
          output.textContent = quality(value) + " · " + value;
        }
      };
      const fields = Object.entries(traits).map(([trait, label]) => {
        const row = document.createElement("label");
        const range = document.createElement("input");
        range.type = "range";
        range.min = 0;
        range.max = 100;
        range.disabled = blocked;
        range.id = "modelage-" + trait;
        const output = document.createElement("output");
        output.htmlFor = range.id;
        range.oninput = () => {
          story.modelage[index] = { ...(story.modelage[index] ?? generated), [trait]: Number(range.value) };
          dirty();
          render();
        };
        row.append(document.createTextNode(label), range, output);
        return [trait, { row, range, output }];
      });
      const reset = document.createElement("button");
      reset.type = "button";
      reset.disabled = blocked;
      reset.textContent = "Rétablir les dispositions générées";
      reset.onclick = () => {
        story.modelage[index] = null;
        dirty();
        render();
      };
      values.replaceChildren(...fields.map(([, { row }]) => row), reset);
      render();
    },
    reset(story, index) {
      story.modelage[index] = null;
      shown = undefined;
    },
  };
}
