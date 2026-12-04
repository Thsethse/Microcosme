import { position } from "../mp03-dev/territory.mjs";

export function present(state, living) {
  const hour = state.hour + (state.minute ?? 0) / 60;
  const light = (1 + Math.cos((hour - 12) * Math.PI / 12)) / 2;
  document.getElementById("world").style.setProperty("--daylight", light.toFixed(3));
  const extinction = document.getElementById("extinction");
  const extinct = living && state.people.every(({ death }) => death);
  extinction.hidden = !extinct;
  if (extinct && !extinction.textContent) extinction.textContent = "Les six fondateurs sont décédés.";
}

export function paintGround(ctx, { resources = {} }) {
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
