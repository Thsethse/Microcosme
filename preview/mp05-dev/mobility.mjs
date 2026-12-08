import { inside, passable, size, W } from "../mp03-dev/territory.mjs";
import { cellWalkingMinutes } from "./profile.mjs";

export const diagonalLength = Math.SQRT2;

export function walkingDistance(from, to) {
  const dx = Math.abs(from % W - to % W);
  const dy = Math.abs(Math.floor(from / W) - Math.floor(to / W));
  return Math.max(dx, dy) + (diagonalLength - 1) * Math.min(dx, dy);
}

const legs = Array.from({ length: size }, (_, from) => {
  const column = from % W;
  return [-1, 0, 1].flatMap((dy) => [-1, 0, 1].flatMap((dx) => {
    const to = from + dx + dy * W;
    if ((!dx && !dy) || column + dx < 0 || column + dx >= W || !inside(to)) return [];
    const flanks = dx && dy ? [from + dx, from + dy * W] : [];
    return [{ to, flanks, length: flanks.length ? diagonalLength : 1 }];
  }));
});

export function walkingLeg(from, to) {
  return legs[from]?.find((leg) => leg.to === to);
}

export function blockingCell(leg, passage = passable) {
  return [...leg.flanks, leg.to].find((cell) => !passage(cell));
}

export function nextStep(from, to, known) {
  if (!inside(from) || !inside(to) || from === to || known[to]?.kind === "blocked") return null;
  const best = new Float64Array(size).fill(Infinity);
  best[from] = 0;
  const open = [{ cell: from, cost: 0, total: walkingDistance(from, to), first: null }];
  while (open.length) {
    open.sort((a, b) => b.total - a.total || b.cost - a.cost || b.cell - a.cell);
    const { cell, cost, first } = open.pop();
    if (cost > best[cell]) continue;
    if (cell === to) return first;
    for (const leg of legs[cell]) {
      const nextCost = cost + leg.length;
      if (nextCost >= best[leg.to] - 1e-10 || known[leg.to]?.kind === "blocked" ||
          !leg.flanks.every((side) => known[side]?.kind === "land")) continue;
      best[leg.to] = nextCost;
      open.push({ cell: leg.to, cost: nextCost, total: nextCost + walkingDistance(leg.to, to), first: first ?? leg.to });
    }
  }
  return null;
}

export const legMinutes = (from, to) => walkingDistance(from, to) * cellWalkingMinutes;
