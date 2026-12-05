import { position } from "../mp03-dev/territory.mjs";
import { matters, getPlace } from "../mp04-dev/genesis.mjs";
import { createObservation } from "../mp06-dev/observation.mjs";
import { explain as biologicalExplain, moment, precise, worldElements } from "../mp06-dev/projection.mjs";
import * as social from "../mp07-dev/observation.mjs";
import { families as socialFamilies } from "../mp07-dev/profile.mjs";
import { participants, references } from "./history.mjs";
import { acquisitionNames, dateOf, eventPlace, factors, motive, nameOf, needOf, perspective,
  personOf, resourceOf, roles, titleOf } from "./projection.mjs";

const $ = (id) => document.getElementById(id);
const pageSize = 12;
const termNames = { urgency: "Besoin", efficacy: "Effet attendu", feasibility: "Faisabilité", ease: "Effort du trajet" };

function node(tag, value) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  return element;
}

function button(label, action) {
  const element = node("button", label);
  element.type = "button";
  element.addEventListener("click", action);
  return element;
}

function section(title, content) {
  const element = node("section");
  element.append(node("h4", title), ...content);
  return element;
}

function list(items) {
  const element = node("ul");
  for (const item of items) {
    const row = node("li");
    row.append(item);
    element.append(row);
  }
  return element;
}

export function createHistoryObservation(context) {
  const { getSession, map, drawings, enterScene, exitScene } = context;
  const panel = $("history-panel");
  const toggle = $("history-toggle");
  const detail = $("history-detail");
  const details = [];
  let depth = "observer";
  let detailOwnsPause = false;
  let afterClose;
  let count = pageSize;
  let readThrough = 0;
  let readKey;
  let viewVisible = false;

  const session = () => getSession();
  const world = () => session().world;
  const history = () => session().history;
  const person = (id) => personOf(world(), id);

  function portrait(subject) {
    const svg = drawings.draw(subject.resident, "portrait");
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function participantButton(subject, action, caption, subheading = subject.name) {
    const content = node("span", subheading);
    if (caption) content.append(node("small", caption));
    const control = button(undefined, action);
    control.append(portrait(subject), content);
    return control;
  }

  function unread() {
    const amount = Math.max(0, (history()?.unreadId ?? 0) - readThrough);
    const badge = $("history-new");
    badge.hidden = !amount;
    badge.textContent = amount > 99 ? "99+" : String(amount);
    toggle.setAttribute("aria-label", amount ? `Journal · ${amount} faits significatifs ou marquants depuis la dernière lecture` : "Journal");
  }

  function markRead() {
    readThrough = history().unreadId;
    try { localStorage.setItem(readKey, String(readThrough)); } catch { /* Reading does not depend on storage. */ }
    unread();
  }

  function ids() {
    return new Set(world().state.people.map(({ id }) => id));
  }

  function row(entry) {
    const item = node("li");
    item.className = "history-entry";
    item.dataset.importance = entry.importance;
    const control = button(undefined, () => openEvent(entry.id, "observer", entry));
    const portraits = node("span");
    portraits.className = "history-portraits";
    for (const id of participants(entry, ids()).slice(0, 2)) {
      if (entry.type !== "first-breath") portraits.append(portrait(person(id)));
    }
    const label = node("span", titleOf(entry, world()));
    label.append(node("small", dateOf(entry) + (entry.count > 1 ? ` · ${entry.count} occurrences` : "")));
    control.append(portraits, label);
    item.append(control);
    return item;
  }

  function filters() {
    return {
      scope: $("history-scope").value, person: $("history-person").value,
      peer: $("history-peer").value, importance: $("history-importance").value, period: Number($("history-period").value),
    };
  }

  function renderJournal() {
    const selection = filters();
    const entries = perspective(history().journal(), selection, world());
    $("history-list").replaceChildren(...entries.slice(0, count).map(row));
    $("history-more").hidden = entries.length <= count;
    const notable = entries.find(({ importance }) => importance === "marquant");
    const shared = selection.scope === "relations" || selection.peer;
    const heading = selection.person ? (shared && selection.peer ?
      `Histoire de ${person(selection.person).name} et ${person(selection.peer).name}` :
      `Histoire de ${person(selection.person).name}`) : selection.scope === "collectif" ? "Histoire collective" : "";
    const summary = $("history-summary");
    summary.replaceChildren();
    if (heading) summary.append(node("h3", heading));
    if (!entries.length) summary.append(node("p", "Aucun fait retenu pour cette période et cette perspective."));
    else if (heading) summary.append(node("p", notable ? "Dernier fait marquant · " + titleOf(notable, world()) :
      "Aucun changement marquant conservé pour cette période."));
  }

  function showJournal(open, selection) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (!open) return;
    if (selection) {
      $("history-person").value = selection.person ?? "";
      $("history-peer").value = selection.peer ?? "";
      $("history-scope").value = selection.scope ?? "";
    }
    count = pageSize;
    renderJournal();
    markRead();
    $("history-close").focus({ preventScroll: true });
    panel.scrollIntoView({ block: "nearest" });
  }

  toggle.onclick = () => showJournal(panel.hidden);
  $("history-close").onclick = () => { showJournal(false); toggle.focus(); };
  $("history-refresh").onclick = () => { count = pageSize; renderJournal(); markRead(); };
  $("history-more").onclick = () => { count += pageSize; renderJournal(); };
  for (const select of panel.querySelectorAll("select")) {
    select.onchange = () => {
      if ($("history-person").value === $("history-peer").value) $("history-peer").value = "";
      count = pageSize;
      renderJournal();
    };
  }
  $("history-follow").onclick = () => showJournal(true, { person: map.following });

  function originLink(id, label) {
    const entry = history().get(id);
    return entry ? button(label + " · " + titleOf(entry, world()), () => openEvent(id, "approfondir")) :
      node("span", label + " · trace d’origine non conservée");
  }

  function closeTo(action) {
    afterClose = action;
    detail.close();
  }

  function toProfile(subject, topic = "vecu") {
    const open = () => observation.openPerson(subject, topic);
    if (detail.open) closeTo(open);
    else open();
  }

  function openEvent(id, nextDepth = "observer", projection) {
    const entry = projection ?? history().get(id);
    if (!entry) return;
    if (!detail.open) {
      detailOwnsPause = !$("person-scene").open;
      if (detailOwnsPause && !enterScene({ fromWorld: true })) return;
      details.length = 0;
      detail.showModal();
    }
    details.push({ entry, depth: nextDepth });
    depth = nextDepth;
    renderDetail();
  }

  function eventBasics(entry) {
    const { type, facts } = entry;
    const badge = type === "decision" ? "Intention choisie" : type === "social-request" ? "Tentative" :
      type === "outcome" || type === "social-result" ? "Résultat attesté" : "Fait attesté";
    const content = [node("p", badge)];
    if (entry.count > 1) {
      content.push(node("p", `${entry.count} occurrences comparables. Le détail décrit le dernier fait de cette période.`));
      content.push(originLink(entry.first, "Première occurrence conservée"));
    }
    const people = node("div");
    people.className = "history-people";
    for (const id of participants(entry, ids())) {
      const shownRoles = Object.entries(facts.roles ?? {}).filter(([, actor]) => actor === id).map(([role]) => roles[role]).filter(Boolean);
      const origin = facts.origins?.find((item) => item.id === id);
      people.append(participantButton(person(id), () => toProfile(person(id), "aptitudes"),
        origin ? matters[origin.matter] : shownRoles.join(" · ") || (id === entry.actor ? "À l’origine du fait" : "Personne concernée")));
    }
    if (people.childElementCount) content.push(people);
    const place = eventPlace(entry, world(), history());
    if (place) {
      const go = () => {
        showJournal(false);
        const { x, y } = position(place.cell);
        map.center(x, y);
        observation.pick(place.cell, place.resource);
      };
      if (worldElements(world().state, place.cell).length) {
        content.push(button("Sur la carte · " + place.label, () => {
          if ($("person-scene").open) {
            closeTo(() => {
              $("person-scene").addEventListener("close", go, { once: true });
              $("person-scene").close();
            });
          } else closeTo(go);
        }));
      } else content.push(node("p", place.label));
    }
    if (type === "first-breath") content.push(node("p", getPlace(entry.target)?.name ?? "Lieu du premier souffle"));
    if (facts.effect && typeof facts.effect === "object" && !facts.effect.type) {
      const changes = Object.entries(facts.effect).map(([key, value]) => `${needOf(key)} +${precise(value)}`);
      if (changes.length) content.push(node("p", changes.join(" · ")));
    }
    return content;
  }

  function contextOf(entry) {
    const { facts, type, choice } = entry;
    const intention = type === "outcome" ? history().get(entry.because) : null;
    const request = type === "social-result" ? history().get(entry.because) : null;
    const reason = motive(entry) ?? (intention && motive(intention)) ?? (request && motive(request));
    const content = [];
    if (reason) content.push(node("p", "Motif au moment du choix · " + reason));
    if (type === "death") content.push(node("p", "La privation est attestée. La raison de l’absence de ravitaillement reste indéterminée."));
    if (facts.outcome) content.push(node("p", "Résultat · " + facts.outcome));
    if (facts.status && ["discovery", "revision"].includes(type)) content.push(node("p",
      facts.status === "available" ? "Lieu observé comme disponible alors." : "Lieu observé comme indisponible alors."));
    if (choice?.reserves) content.push(node("p", "Réserves au moment du choix · " +
      Object.entries(choice.reserves).map(([key, value]) => `${needOf(key)} ${precise(value)}/100`).join(" · ")));
    if (choice?.continuation) content.push(node("p", "Poursuite envisagée vers un lieu déjà visé. Les détails de l’ancienne intention restent historiques."));
    if (!content.length) content.push(node("p", "Aucun motif supplémentaire attesté pour ce fait."));
    return content;
  }

  function deeper(entry) {
    const { choice } = entry;
    const content = [];
    if (choice) {
      if (choice.terms) content.push(section("Facteurs pris en compte au moment du choix",
        [list(Object.entries(choice.terms).map(([key, value]) => `${termNames[key]} · ${precise(value * 100)} %`))]));
      const withoutOrigin = choice.factors.filter(({ event }) => !event);
      if (withoutOrigin.length) content.push(list(withoutOrigin.map(({ kind, value }) =>
        `${factors[kind] ?? kind} · ${precise(value)} points · origine historique non établie`)));
      if (choice.available.length) content.push(section("Acquis disponibles sans mobilisation attestée",
        [list(choice.available.map((id) => originLink(id, "Acquis disponible lors du choix")))]));
    }
    const links = references(entry).map(({ id, kind, factor }) => originLink(id, factor ? `${kind} · ${factors[factor] ?? factor}` : kind));
    if (links.length) content.push(section("Liens avec les faits antérieurs", [list(links)]));
    for (const change of entry.acquisitions ?? []) {
      const labels = [change.before, change.after].map((value) => value === null ? "non établi" : precise(value));
      const subject = person(change.key);
      const heading = `${nameOf(world(), change.actor)}${subject ? " → " + subject.name : ""} · ${acquisitionNames[change.kind]}`;
      const evidence = change.origins.map((id) => originLink(id, "Expérience contributive antérieure"));
      content.push(section(heading, [node("p", labels.join(" → ")), ...(evidence.length ? [list(evidence)] : [])]));
    }
    if (!content.length) content.push(node("p", "Aucun facteur ni lien causal supplémentaire conservé."));
    return content;
  }

  function renderDetail() {
    const { entry } = details.at(-1);
    $("history-detail-time").textContent = dateOf(entry) + (detailOwnsPause ? " · Pause" : "");
    $("history-detail-title").textContent = titleOf(entry, world());
    $("history-detail-back").hidden = details.length < 2;
    for (const control of detail.querySelectorAll("[data-depth]")) {
      control.setAttribute("aria-pressed", String(control.dataset.depth === depth));
    }
    const content = depth === "observer" ? eventBasics(entry) :
      depth === "comprendre" ? contextOf(entry) : deeper(entry);
    $("history-detail-body").replaceChildren(...content);
  }

  $("history-detail-close").onclick = () => detail.close();
  $("history-detail-back").onclick = () => { details.pop(); depth = details.at(-1).depth; renderDetail(); };
  for (const control of detail.querySelectorAll("[data-depth]")) {
    control.onclick = () => { depth = control.dataset.depth; details.at(-1).depth = depth; renderDetail(); };
  }
  detail.addEventListener("close", () => {
    if (detailOwnsPause) exitScene();
    detailOwnsPause = false;
    const next = afterClose;
    afterClose = undefined;
    next?.();
  });

  function lived(subject, root, selectedPeer) {
    const { identities, memories, relations } = subject.social;
    const people = new Set([...Object.keys(identities), ...Object.keys(relations), ...memories.map(({ peer }) => peer)]);
    const selector = node("div");
    selector.className = "history-people";
    const timeline = button("Chronologie personnelle", () => lived(subject, root));
    timeline.setAttribute("aria-pressed", String(!selectedPeer));
    selector.append(timeline);
    const ordered = [...people].map((id) => ({ id, latest: memories.findLast(({ peer }) => peer === id) }))
      .sort((a, b) => (b.latest?.at ?? -1) - (a.latest?.at ?? -1));
    for (const { id, latest } of ordered) {
      const other = person(id);
      if (!other) continue;
      const label = identities[id]?.name ?? `${other.name} · nom inconnu de ${subject.name}`;
      const caption = latest ? `${socialFamilies[latest.kind]} · ${moment(latest.at)}` : "Aucune expérience conservée";
      const control = participantButton(other, () => lived(subject, root, id), caption, label);
      control.setAttribute("aria-pressed", String(id === selectedPeer));
      selector.append(control);
    }
    const subjective = memories.filter(({ peer }) => !selectedPeer || peer === selectedPeer).toReversed();
    const items = subjective.slice(0, 12).map((entry) => {
      const label = `${moment(entry.at)} · ${socialFamilies[entry.kind]} · ${entry.role} · ${entry.appraisal}`;
      return history().get(entry.event) ? button(label, () => openEvent(entry.event)) : node("span", label);
    });
    const output = [selector, section("Souvenirs conservés par " + subject.name,
      items.length ? [list(items)] : [node("p", "Aucun souvenir social significatif disponible ici.")])];
    if (subjective.length > pageSize) {
      let shown = pageSize;
      output.at(-1).append(button("Afficher les souvenirs plus anciens", (event) => {
        const control = event.currentTarget;
        const remaining = subjective.slice(shown, shown + pageSize).map((entry) =>
          originLink(entry.event, `${moment(entry.at)} · ${socialFamilies[entry.kind]} · ${entry.role} · ${entry.appraisal}`));
        control.before(list(remaining));
        shown += pageSize;
        control.hidden = shown >= subjective.length;
      }));
    }
    if (selectedPeer) output.push(button("Voir le vécu de " + person(selectedPeer).name, () => {
      const other = person(selectedPeer);
      toProfile(other);
      lived(other, root, subject.id);
    }));
    const selection = { person: subject.id, peer: selectedPeer, scope: selectedPeer ? "relations" : "" };
    const objective = perspective(history().journal(), selection, world());
    const chronological = node("ol");
    chronological.className = "history-list";
    chronological.append(...objective.slice(0, pageSize).map(row));
    const sectionTitle = selectedPeer ? "Faits communs conservés" : "Histoire individuelle · faits conservés";
    output.push(section(sectionTitle, objective.length ? [chronological] : [node("p", "Aucun fait conservé pour cette perspective.")]));
    if (objective.length > pageSize) output.at(-1).append(button("Ouvrir cette histoire dans le journal", () => {
      $("person-scene").close();
      showJournal(true, selection);
    }));
    root.replaceChildren(...output);
  }

  function personalTopic(topic, subject) {
    const panel = $("person-social");
    panel.classList.add("history-profile");
    if (topic === "etat") { panel.hidden = true; return; }
    panel.hidden = false;
    if (topic === "aptitudes" || topic === "savoir" || topic === "relations") social.topic(topic, subject, world());
    if (topic === "aptitudes") {
      panel.append(originLink("premier-souffle", "Origine"));
    } else if (topic === "savoir") {
      const learned = Object.entries(subject.memory.places).map(([id, entry]) =>
        originLink(entry.discovered, resourceOf(world(), id, entry.type) + " · première découverte"));
      for (const [id, entry] of Object.entries(subject.social.knowledge)) {
        learned.push(originLink(entry.event, resourceOf(world(), id, entry.type) + " · reçu de " + nameOf(world(), entry.speaker)));
      }
      for (const entry of [...Object.values(subject.memory.effects), ...Object.values(subject.memory.categories)]) {
        learned.push(originLink(entry.event, resourceOf(world(), entry.source) + " · effet appris"));
      }
      panel.append(section("Origines des savoirs", learned.length ? [list(learned)] : [node("p", "Aucune origine de savoir conservée.")]));
    } else if (topic === "intentions") {
      const current = world();
      const info = social.explain(subject, current, biologicalExplain(subject, current, current.autonomy.events));
      const decision = subject.intention ?? subject.lastIntention;
      panel.replaceChildren(node("p", info.intention), node("p", info.action), node("p", info.motive));
      if (decision) panel.append(originLink(decision.event, "Explorer le choix"));
      if (subject.lastIntention?.result) panel.append(originLink(subject.lastIntention.result, "Dernier résultat"));
    } else if (topic === "vecu") lived(subject, panel);
    else if (topic === "relations") {
      const related = Object.entries(subject.social.relations).map(([id, state]) => {
        const other = person(id);
        const links = Object.entries(state.causes).map(([kind, at]) => originLink(at, acquisitionNames[kind]));
        return section(`${subject.name} → ${other?.name ?? "Habitant inconnu"}`,
          [...(links.length ? [list(links)] : []), ...(other ? [button("Voir leur vécu", () => {
            observation.openPerson(subject, "vecu");
            lived(subject, panel, id);
          })] : [])]);
      });
      if (related.length) panel.append(...related);
    }
  }

  const observation = createObservation(context, {
    ...social, preferenceKey: "microcosme-mp08-r01-observation:", openFromWorld: true, customChronicle: true,
    topics: { aptitudes: "Identité et aptitudes", intentions: "Intentions et actions", savoir: "Savoirs",
      vecu: "Journal intime", relations: "Relations orientées" },
    topic: personalTopic,
  });

  return {
    ...observation,
    restored() {
      observation.restored();
      showJournal(false);
      if (!world()) return;
      readKey = "microcosme-mp08-r01-journal:" + session().story.id;
      try { readThrough = Number(localStorage.getItem(readKey)) || 0; } catch { readThrough = 0; }
      for (const [id, label] of [["history-person", "Tous les habitants"], ["history-peer", "Sans second habitant"]]) {
        $(id).replaceChildren(new Option(label, ""), ...world().state.people.map((subject) => new Option(subject.name, subject.id)));
      }
      $("history-scope").value = "";
      $("history-importance").value = "";
      $("history-period").value = "";
    },
    refresh(view) {
      observation.refresh(view);
      toggle.hidden = !view.visible;
      if (!view.visible && viewVisible) showJournal(false);
      viewVisible = view.visible;
      if (view.visible) unread();
    },
  };
}
