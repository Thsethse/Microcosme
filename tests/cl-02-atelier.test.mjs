import test from "node:test";
import assert from "node:assert/strict";
import { define, decode } from "../preview/cl-02-compositions/contract.mjs";
import { compose } from "../preview/cl-02-compositions/generator.mjs";
import { validateSpatial } from "../preview/cl-02-compositions/spatial.mjs";
import { figure, explore, edit, descendants, extract, history, tree } from "../preview/cl-02-atelier/model.mjs";
import { lighting, grade } from "../preview/cl-02-atelier/light.mjs";
import { group, place, scene } from "../preview/cl-02-atelier/place.mjs";
import { draft, serialize, parse, verify } from "../preview/cl-02-atelier/library.mjs";

const first = explore("tree",310);
const catalog = rows => new Map(rows.map(r => [r.key,r]));
const valid = row => ({ ...row, status:"valid" });
const a = valid(draft("model","Conifère",first[0]));
const b = valid(draft("model","Feuillu",first[1]));
const g = valid(draft("group","Bois",group([a.key,b.key])));
const data = { ...place(), group:g.key, replacements:{ fleche:a.key } };
const l = valid(draft("place","Sous-bois",data));
const rows = [a,b,g,l];

test("T05–08 · structures, dérivation successive, individus et reproduction complète", () => {
  for (const family of ["tree","shrub","spring","rock","ground"]) {
    const batch = explore(family,310);
    const signatures = batch.map(d => JSON.stringify(figure(d).graphic.shapes.map(s => [s.parent,s.component])));
    assert.ok(new Set(signatures).size > 1);
    assert.deepEqual(batch,explore(family,310));
  }
  const parents = first.slice(0,2), before = JSON.stringify(parents);
  const larger = descendants(parents,"w");
  const colored = descendants(larger,"c");
  const branched = descendants(colored,"branch");
  const dense = descendants(parents,"d");
  for (const [i,p] of parents.entries()) {
    assert.ok(figure(larger[i]).objective.world.width > figure(p).objective.world.width);
    assert.notEqual(colored[i].model.palette.name,p.model.palette.name);
    assert.ok(figure(branched[i]).metrics.cost > figure(p).metrics.cost);
    assert.ok(figure(dense[i]).metrics.cost > figure(p).metrics.cost);
  }
  const variants = descendants(branched,"individual",79,.65);
  assert.equal(variants.length,6);
  assert.deepEqual(variants[2].model,branched[0].model);
  assert.notDeepEqual(figure(variants[0]).params,figure(variants[2]).params);
  assert.deepEqual(figure(variants[1]),figure(JSON.parse(JSON.stringify(variants[1]))));
  assert.equal(before,JSON.stringify(parents));
});

test("T09–11 · liens, sous-graphe autonome, erreurs atomiques, historique borné", () => {
  const d = first[1], h = history(d), before = JSON.stringify(d);
  const root = ["",0], address = ["trunk",0];
  const renamed = edit(d,address,(m,l,p) => { p.name = "Pied"; }).data;
  const copy = edit(renamed,address,"duplicate").data;
  assert.equal(figure(copy).metrics.cost > figure(d).metrics.cost,true);
  const moved = edit(copy,address,"down").data;
  assert.equal(moved.model.components.trunk.links[1].to,"root");
  const grouped = edit(moved,address,"group").data;
  assert.ok(tree(grouped.model).some(r => r.depth === 2 && r.link.to === "root"));
  const part = extract(renamed,address);
  assert.equal(figure(part).metrics.cost,1);
  assert.ok(figure(edit(d,root,"insert",part).data).metrics.cost > figure(d).metrics.cost);
  assert.deepEqual(edit(copy,["trunk",1],"remove").data,renamed);
  part.model.palette.roles.wood = [79,37,41];
  const graft = edit(d,root,"insert",part).data;
  const colored = descendants([graft],"c")[0];
  const branch = colored.model.components.trunk.links.at(-1).to;
  assert.deepEqual(colored.model.palette.roles[colored.model.components[branch].role],[79,37,41]);
  const adjusted = edit(d,root,(m,l,p) => { p.height += 2; }).data;
  assert.notDeepEqual(figure(adjusted).graphic.shapes[0].tip,figure(d).graphic.shapes[0].tip);
  for (const action of [(m,l,p) => { p.width = 0; }, (m,l,p) => { p.links.push({ to:l.to,at:0 }); },
    (m,l,p) => { p.links[0].repeat.count = 33; }, (m,l) => { l.at = 2; }])
    assert.throws(() => edit(d,root,action));
  assert.equal(JSON.stringify(d),before);
  h.set(adjusted); h.undo(); assert.equal(h.value,d);
  h.redo(); assert.equal(h.value,adjusted);
  for (let i=0;i<32;i++) h.set(i);
  assert.equal(h.previous,24);
  h.undo(); h.set(d); assert.equal(h.following,0);
});

test("T12–13 · C1, A1, répétitions, contraintes et propriétés indépendantes", () => {
  const legacy = define("forest",310);
  assert.equal(legacy.ref,"C1.forest.310.18.11.100.65.14.mixed.berries.2.0");
  assert.deepEqual(compose(decode(legacy.ref)),compose(legacy));
  const map = catalog(rows), view = scene(data,map);
  const same = view.items.filter(i => i.ref === a.key);
  assert.ok(same.length > 2);
  assert.equal(view.items.filter(i => i.group).length,2);
  assert.deepEqual(view.space,validateSpatial(view.plan));
  assert.equal(view.facts.count,view.items.length);
  assert.equal(view.facts.passable,view.space.reached.size);
  view.state.instances[same[0].id].present = false;
  assert.ok(view.state.instances[same[1].id].present);
  assert.throws(() => scene(data,catalog([g,b])),/absente/);
  assert.throws(() => scene({ ...data,group:a.key },map),/incompatible/);
  assert.throws(() => scene(data,map,{ members:[{ ref:a.key,min:5,max:2 }] }),/contradictoires/);
  const huge = draft("model","Large",edit(first[1],["",0],m => { m.traits.footprint = 1; }).data);
  assert.throws(() => scene(place(),catalog([huge]),group([huge.key])),/place compatible/);
});

test("T15–17 · MP06, direction, élévation, contraste et saturation", () => {
  let x = Infinity;
  for (const h of [6,7,9,12,15,18,19.5,20.75]) {
    const { sun,shadow } = lighting(h);
    assert.ok(sun.x < x);
    assert.ok(sun.x * shadow.x + sun.y * shadow.y < 0);
    assert.ok(Math.abs(sun.x * shadow.y - sun.y * shadow.x) < 1e-8);
    x = sun.x;
  }
  assert.equal(lighting(0).sun,null);
  assert.ok(lighting(7).shadow.x < 0 && lighting(19).shadow.x > 0);
  const length = h => Math.hypot(...Object.values(lighting(h).shadow));
  assert.ok(length(7) > length(10) && length(10) > length(12));
  function colors(h) {
    const data = new Uint8ClampedArray([80,150,40,255,140,170,60,255]);
    grade({ canvas:{}, getImageData:() => ({ data }),putImageData() {} }, lighting(h));
    return data;
  }
  const day = colors(12), dawn = colors(7);
  assert.notEqual(day[0]/day[1],dawn[0]/dawn[1]);
  assert.notEqual(day[4]-day[0],dawn[4]-dawn[0]);
  assert.notDeepEqual(colors(19.5),dawn);
  assert.notDeepEqual(day,colors(0));
});

test("T18–25 · v1 figée, lot autonome, intégrité, dépendances exactes et atypie", async () => {
  const next = draft("model","Autre",descendants([a.data],"x")[0],a);
  const all = catalog([...rows,next]);
  verify(next,all);
  assert.equal(next.version,2);
  assert.equal(next.status,"draft");
  const file = await serialize(all,[l.key]);
  const restored = catalog(await parse(file));
  assert.equal(restored.size,4);
  assert.equal(restored.has(next.key),false);
  assert.deepEqual(scene(restored.get(l.key).data,restored).facts,scene(data,all).facts);
  assert.deepEqual(restored.get(a.key),a);
  assert.throws(() => verify({ ...l,refs:[] },all));
  assert.throws(() => verify(g,catalog([b])));
  assert.throws(() => verify(g,catalog([{ ...a,status:"draft" },b])));
  await assert.rejects(parse(file.replace("Sous-bois","Lisière")),/altéré/);
  await assert.rejects(parse(file.replace("atelier/1","atelier/2")),/incompatible/);
  await assert.rejects(parse("{"));
});
