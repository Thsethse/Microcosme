// Grammaires de données. Les dimensions locales sont exprimées du pied vers le sommet.
// Une production est un composant (forme porteuse et liens), pas une liste de tracés.
const range = (min, max) => ({ min, max });
const one = (...choices) => ({ choices });
const part = (shape, width, height, role, options = {}, links = []) =>
  ({ shape, width, height, role, links, ...options });
const join = (to, at, options = {}) => ({ to, at, ...options });
const repeat = (mode, min, max, spacing, turn = 0) => ({ mode, count: range(min, max), spacing, turn });
const fan = (min, max, degrees) => repeat("radial", min, max, 0, degrees);
const tiers = (min, max, span, degrees) => repeat("tiers", min, max, span, degrees);
const scatter = (min, max, radius, turn) => repeat("scatter", min, max, radius, turn);
const line = (min, max, span, turn) => repeat("linear", min, max, span, turn);

export const palettes = {
  mousse: { label: "Mousse", foliage: [94, 37, 39], bud: [77, 49, 56], petal: [36, 84, 76] },
  lagon: { label: "Lichen", foliage: [164, 34, 32], bud: [144, 30, 55], petal: [197, 58, 76] },
  ambre: { label: "Ambre", foliage: [24, 65, 47], bud: [42, 78, 60], petal: [6, 74, 65] },
  prune: { label: "Prune", foliage: [336, 30, 36], bud: [358, 49, 65], petal: [321, 55, 74] },
};
export const commonColors = {
  wood: [28, 29, 33], fruit: [6, 77, 54], stone: [39, 10, 55], earth: [54, 25, 48],
  water: [184, 48, 47], foam: [163, 50, 85], pollen: [43, 91, 56],
};

// Attaches locales communes aux profils ligneux et herbacés.
const blade = part("segment", 2.8, range(10, 16), "bud", { surface: "flat", taper: .97, bend: range(-.28, .3) });
const stem = (width, height, links) => part("segment", width, height, "wood",
  { taper: .84, bend: range(-.13, .13), surface: "fibres", irregularity: .09 }, links);
const tuft = part(one("organic", "organic", "ellipse"), range(20, 28), range(17, 24), "foliage",
  { pivot: .35, cover: true, irregularity: .13, surface: "grain" }, [
    join("leaf", .68, { repeat: fan(3, 6, 225), scale: .72, layer: 1 }),
  ]);
const leaf = part("organic", range(9, 14), range(9, 15), one("bud", "foliage"),
  { irregularity: .16, pivot: .3, surface: "grain" });
const crown = join("tuft", .94, { upright: .81 });
const fork = stem(2.4, range(13, 23), [crown, join("leaf", .65, { angle: 62, chance: .7 })]);
const twig = stem(range(3.2, 4.1), range(23, 32), [
  join("fork", .7, { repeat: one(fan(2, 3, 73), tiers(2, 4, .27, 38)), upright: .38 }),
  { ...crown, chance: .63 },
]);
const roots = join("root", .025, { repeat: tiers(4, 6, .024, 114), layer: -1 });
const root = part("segment", 5, 8, "wood", { taper: .95, bend: .22, surface: "fibres" });
const canopy = { trunk: stem(range(6, 10), range(36, 59), [
  roots,
  join(one("twig", "twig", "fork"), .55, { repeat: one(fan(3, 5, 124), tiers(4, 7, .39, 54)), density: true }),
  join("twig", .95, { repeat: fan(1, 3, 56), scale: .89 }),
  join("fork", .39, { angle: one(67, -67), chance: .48 }),
]), twig, fork, root, tuft, leaf };

const spray = part(one("triangle", "organic"), range(11, 16), range(15, 22), "foliage",
  { bend: .16, cover: true, taper: .5, irregularity: .16, round: .16, surface: "fibres" }, [
    join("blade", .44, { repeat: tiers(4, 7, .48, 30), scale: .65, chance: .75 }),
  ]);
const bough = stem(2.5, range(23, 32), [
  join("spray", .055, { repeat: tiers(6, 8, .92, 40), upright: .22 }),
  join("spray", .96, { scale: .84 }),
]);
const spire = { trunk: stem(range(5, 8), range(77, 95), [
  roots,
  join("bough", .18, { repeat: tiers(13, 17, .78, range(70, 99)), envelope: true, density: true }),
  join("spray", .95, { repeat: fan(1, 3, 50), upright: .38 }),
]), bough, spray, root, blade };

const fruit = part("ellipse", 3.3, 3.6, "fruit", { pivot: .5 });
const bush = { fork, leaf, fruit, tuft: { ...tuft, links: [...tuft.links,
  join("fruit", .42, { repeat: scatter(2, 5, 8, 15), layer: 3 }),
] } };

const stone = part(one("trapezoid", "organic", "trapezoid"), range(20, 33), range(14, 24), "stone",
  { taper: range(.19, .62), skew: range(-.37, .35), irregularity: .06, round: .31, surface: "facet" });
const water = part("organic", range(79, 90), range(32, 46), "water",
  { irregularity: .055, cover: true, pivot: .5 }, [
    join("ripple", .52, { repeat: scatter(3, 6, 13, 8), layer: 1 }),
    join("stone", .71, { repeat: line(4, 7, 61, 15), scale: .75, layer: -1, density: true }),
    join("blade", .65, { repeat: fan(4, 8, 80), x: -27, scale: 1.13 }),
    join("stone", .21, { repeat: line(2, 4, 32, 18), x: 11, scale: .39, chance: .7 }),
  ]);
const ripple = part("ellipse", range(8, 21), range(1.6, 3.2), "foam", { cut: .71, pivot: .5 });
const mound = part("organic", 79, range(20, 32), "earth", { pivot: .5, irregularity: .05, cover: true, surface: "grain" });
const bloom = part("ellipse", 4.8, 4.8, "pollen", { pivot: .5 }, [
  join("petal", .5, { repeat: fan(5, 9, 360), layer: -1 }),
]);
const flowers = { blade, bloom,
  petal: part(one("ellipse", "organic"), range(3.5, 6), range(6, 9), "petal", { pivot: .04 }),
  stalk: part("segment", 1.3, range(27, 47), "foliage", { bend: range(-.27, .27), taper: .53 }, [
    join("blade", .24, { repeat: tiers(2, 4, .36, 54) }), join("bloom", 1),
  ]),
};
const patch = (to, spec, scale) => ({ ...mound, links: [
  join(to, .52, { repeat: spec, scale, density: true }),
  join(to, .29, { repeat: line(3, 6, 56, 20), scale: scale * .76, chance: .77 }),
] });
const ground = { mound: patch("blade", scatter(9, 18, 22, 38), .62), blade };
const grass = { blade, clump: part("segment", 1.2, 2, "foliage", {}, [
  join("blade", 0, { repeat: fan(9, 15, 104), scale: range(1.2, 1.8) }),
]) };

// Les sous-catégories ne sont connues ni du compilateur, ni de l'interpréteur.
export const profiles = {
  fleche: { family: "tree", label: "Conifère", components: spire, roots: [join("trunk", 0)],
    colors: ["lagon", "mousse"], rules: { envelope: .72, taper: .36, direction: .83 } },
  ramure: { family: "tree", label: "Feuillu", components: canopy, roots: [join("trunk", 0)],
    colors: ["mousse", "ambre", "mousse"], rules: { taper: .26 } },
  baie: { family: "shrub", label: "Arbuste", components: bush,
    roots: [join("fork", 0, { repeat: fan(5, 9, 140), density: true })] },
  vasque: { family: "spring", label: "Source", components: { water, stone, ripple, blade },
    roots: [join("water", 0)] },
  bloc: { family: "rock", label: "Rocher", components: { stone,
    mass: { ...stone, cover: true, shape: one("rectangle", "organic", "trapezoid"), width: range(48, 75), height: range(35, 68), links: [
      join("stone", 0, { repeat: line(2, 5, 55, 13), density: true, layer: -1 }),
      join("stone", 0, { x: 25, scale: .72, chance: .65 }),
    ] } }, roots: [join("mass", 0)] },
  humus: { family: "ground", label: "Sol couvert", components: ground, roots: [join("mound", 0)] },
  galets: { family: "ground", label: "Graviers", traits: { material: "Pierre" }, components: { stone, mound: patch("stone", scatter(12, 21, 22, 20), .39) },
    roots: [join("mound", 0)] },
  prairie: { family: "ground", label: "Herbes", traits: { living: true }, components: { ...grass, mound: patch("clump", line(4, 8, 61, 20), 1) },
    roots: [join("mound", 0)] },
  corolle: { family: "ground", label: "Fleurs", traits: { living: true }, components: { ...flowers, mound: patch("stalk", line(4, 8, 55, 22), 1) },
    roots: [join("mound", 0)] },
};
