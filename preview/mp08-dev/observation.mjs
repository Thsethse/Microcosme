import { position } from "../mp03-dev/territory.mjs";
import { matters, getPlace } from "../mp04-dev/genesis.mjs";
import { createObservation } from "../mp06-dev/observation.mjs";
import { explain as biologicalExplain, moment, precise, worldElements } from "../mp06-dev/projection.mjs";
import * as social from "../mp07-dev/observation.mjs";
import { families as socialFamilies } from "../mp07-dev/profile.mjs";
import { participants, references } from "./history.mjs";
import { acquisitionNames, consequencesOf, dateOf, effectOf, eventPlace, eventStage, factors, intentionOf,
  motive, nameOf, needOf, perspective, personOf, resourceOf, roles, titleOf, transformations } from "./projection.mjs";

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

function fold(title, content) {
  const element = node("details");
  element.append(node("summary", title), ...content);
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
  const profile = $("person-scene");
  const trail = [];
  let mapVisit;
  let selectingProfile = false;
  let count = pageSize;
  let readThrough = 0;
  let readKey;
  let viewVisible = false;

  const session = () => getSession();
  const world = () => session().world;
  const history = () => session().history;
  const person = (id) => personOf(world(), id);
  const knownAs = (subject, other) => subject.social.identities[other.id]?.name ??
    (subject.social.identities[other.id] ? "Visage reconnu, nom inconnu" : "Identité inconnue de " + subject.name);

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

  function row(entry, changes = []) {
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
    label.append(node("small", dateOf(entry) + (entry.count > 1 ? ` · ${entry.count} faits semblables` : "")));
    if (changes.length) label.append(node("small", changes.join(" ")));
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
    $("history-list").replaceChildren(...entries.slice(0, count).map((entry) => row(entry)));
    $("history-more").hidden = entries.length <= count;
    const heading = selection.person ? (selection.peer ?
      `Histoire de ${person(selection.person).name} et ${person(selection.peer).name}` :
      `Histoire de ${person(selection.person).name}`) : selection.scope === "collectif" ? "Histoire collective" : "";
    const summary = $("history-summary");
    summary.replaceChildren();
    if (heading) summary.append(node("h3", heading));
    if (!entries.length) summary.append(node("p", "Aucun fait conservé pour cette période et cette perspective."));
    else summary.append(storyHighlights(entries, selection));
  }

  function storyHighlights(entries, selection) {
    const moments = transformations(entries, world(), selection);
    if (!moments.length) return node("p", "Aucun changement retenu parmi ces faits.");
    const timeline = node("ol");
    timeline.className = "history-list";
    timeline.append(...moments.map(({ entry, changes }) => row(entry, changes)));
    return section("Ce qui a changé", [timeline]);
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
    if (selection) count = pageSize;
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
    return entry ? button(label + " · " + titleOf(entry, world()), () => openEvent(id)) :
      node("span", label + (id == null ? " · origine non établie" : " · fait d’origine non conservé"));
  }

  const surface = (route) => route.kind === "event" ? detail : profile;

  function showRoute(route) {
    const dialog = surface(route);
    const other = dialog === detail ? profile : detail;
    if (other.open) other.close();
    if (route.kind === "event") {
      renderDetail(route);
      if (!detail.open) detail.showModal();
    } else {
      $("person-back").hidden = trail.length < 2;
      selectingProfile = true;
      observation.openPerson(route.subject, route.topic);
      selectingProfile = false;
    }
    const anchor = route.anchor && $(route.anchor);
    if (anchor?.tagName === "DETAILS") anchor.open = true;
    if (route.disclosures) {
      [...dialog.querySelectorAll("details")].forEach((item, index) => {
        item.open = route.disclosures.includes(index);
      });
    }
    const controls = dialog.querySelectorAll("button, summary");
    const focus = (route.focus && controls[route.focus.index]?.textContent === route.focus.text
      ? controls[route.focus.index] : undefined) ?? anchor ?? dialog.querySelector("h2");
    dialog.scrollTop = route.scroll ?? 0;
    focus?.focus({ preventScroll: true });
    if (anchor && route.scroll === undefined) anchor.scrollIntoView({ block: "nearest" });
  }

  function rememberPosition() {
    const previous = trail.at(-1);
    if (!previous) return;
    const dialog = surface(previous);
    previous.scroll = dialog.scrollTop;
    const controls = [...dialog.querySelectorAll("button, summary")];
    previous.focus = { index: controls.indexOf(document.activeElement), text: document.activeElement?.textContent };
    previous.disclosures = [...dialog.querySelectorAll("details")].flatMap((item, index) => item.open ? [index] : []);
  }

  function push(route) {
    if (!trail.length) {
      if (!enterScene({ fromWorld: true })) return;
      route.opener = document.activeElement;
    }
    rememberPosition();
    trail.push(route);
    showRoute(route);
  }

  function openEvent(id, depth = "observer", projected) {
    const entry = projected ?? history().get(id);
    if (entry) push({ kind: "event", entry, depth });
  }

  function toProfile(subject, topic = "aptitudes", options = {}) {
    if (subject) push({ kind: "profile", subject, topic, ...options });
  }

  function finishTrail() {
    const current = trail.at(-1);
    const opener = trail[0]?.opener;
    trail.length = 0;
    if (current) surface(current).close();
    exitScene();
    opener?.focus({ preventScroll: true });
  }

  function back() {
    if (trail.length < 2) finishTrail();
    else {
      trail.pop();
      showRoute(trail.at(-1));
    }
  }

  function toMap(place) {
    rememberPosition();
    mapVisit = { trail: trail.splice(0), view: map.viewContext(), inspection: observation.inspection(),
      journal: panel.hidden ? null : panel.scrollTop };
    surface(mapVisit.trail.at(-1)).close();
    exitScene();
    showJournal(false);
    const { x, y } = position(place.cell);
    map.center(x, y);
    observation.pick(place.cell, place.resource);
    $("consultation-return").hidden = false;
    $("consultation-return").focus({ preventScroll: true });
  }

  $("consultation-return").onclick = () => {
    if (!mapVisit) return;
    const visit = mapVisit;
    mapVisit = undefined;
    $("consultation-return").hidden = true;
    map.restoreView(visit.view);
    observation.restoreInspection(visit.inspection);
    if (visit.journal !== null) {
      panel.hidden = false;
      panel.scrollTop = visit.journal;
      toggle.setAttribute("aria-expanded", "true");
    }
    if (enterScene({ fromWorld: true })) {
      trail.push(...visit.trail);
      showRoute(trail.at(-1));
    }
  };

  for (const dialog of [detail, profile]) dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    back();
  });

  function eventBasics(entry) {
    const { type, facts } = entry;
    const content = [];
    const people = node("div");
    people.className = "history-people";
    for (const id of participants(entry, ids())) {
      const shownRoles = Object.entries(facts.roles ?? {}).filter(([, actor]) => actor === id)
        .map(([role]) => role === "beneficiary" && facts.effect?.beneficiary !== id ? "Bénéficiaire prévu" : roles[role])
        .filter(Boolean);
      const origin = facts.origins?.find((item) => item.id === id);
      people.append(participantButton(person(id), () => toProfile(person(id), "aptitudes"),
        origin ? matters[origin.matter] : shownRoles.join(" · ") || (id === entry.actor ? "À l’origine du fait" : "Personne concernée")));
    }
    if (people.childElementCount) content.push(people);
    const place = eventPlace(entry, world(), history());
    if (place) {
      if (worldElements(world().state, place.cell).length) {
        content.push(button("Sur la carte · " + place.label, () => toMap(place)));
      } else content.push(node("p", place.label));
    }
    if (type === "first-breath") content.push(node("p", getPlace(entry.target)?.name ?? "Lieu du premier souffle"));
    const objective = [];
    const episode = history().get(facts.episode);
    const decision = type === "outcome" ? history().get(entry.because) : null;
    const ownReason = motive(entry) ?? (decision && motive(decision));
    const reason = ownReason ?? (episode && motive(episode));
    if (reason) objective.push(section(ownReason ? "Pourquoi" : "Motif de la proposition", [node("p", reason)]));
    else if (type === "death") objective.push(section("Pourquoi", [node("p",
      "La privation est attestée. La raison de l’absence de ravitaillement reste indéterminée.")]));
    else if (["decision", "outcome", "social-result", "social-request", "social-response"].includes(type)) {
      objective.push(section("Pourquoi", [node("p", "Aucun motif précisé par les faits conservés pour cette étape.")]));
    }
    const socialEntry = history().get(facts.social);
    const effects = [...new Set([...consequencesOf(entry, world()), ...effectOf(socialEntry?.facts.effect, world())])];
    if (["discovery", "revision"].includes(type) && facts.status) effects.push(facts.status === "available" ?
      "Le lieu est observé comme disponible à cet instant." : "Le lieu est observé comme indisponible à cet instant.");
    if (facts.outcome && !["Interaction réalisée", "Lieu utile atteint ensemble", "Trajet commun effectué", "Contact établi"].includes(facts.outcome)) {
      effects.unshift(facts.outcome + ".");
    }
    if (effects.length) objective.push(section("Ce qui s’est produit", effects.map((line) => node("p", line))));
    else if (type === "decision" || type === "social-request") {
      objective.push(section("À cette étape", [node("p", type === "decision" ?
        "Le choix est enregistré. Son exécution se lit dans les faits qui lui sont liés." :
        "La proposition a été faite. La réponse et son résultat sont des étapes distinctes.")]));
    } else if (type === "social-result") objective.push(section("Ce qui s’est produit",
      [node("p", "Aucune autre conséquence attestée pour cet échange.")]));
    if (entry.count > 1) objective.push(node("p", "Ce détail décrit le dernier fait du groupe."));
    content.push(...objective, ...perspectiveLinks(entry));
    return content;
  }

  function contextOf(entry) {
    const { type, facts } = entry;
    const content = [];
    const events = history().events();
    const episode = facts.episode ?? (type === "social-request" ? entry.id : undefined);
    const related = events.filter((event) => event.id !== entry.id &&
      (event.because === entry.id && ["outcome", "social-request", "learning", "experiment"].includes(event.type) ||
        episode != null && (event.facts.episode === episode || event.id === episode) ||
        event.id === facts.social));
    if (related.length) content.push(section("Les étapes liées", [list(related.map((event) =>
      originLink(event.id, eventStage(event))))]));
    if (entry.count > 1) content.push(originLink(entry.first, "Premier fait du groupe"));
    if (!content.length) content.push(node("p", "Aucune autre étape liée conservée pour ce fait."));
    return content;
  }

  function perspectiveLinks(entry) {
    const { actor, target, type, facts } = entry;
    const content = [];
    const perspectives = [];
    for (const subject of world().state.people) {
      const memory = subject.social.memories.find(({ event }) => event === entry.id || event === facts.social);
      if (memory) perspectives.push(participantButton(subject, () => toProfile(subject, "vecu",
        { peer: memory.peer, anchor: "memory-" + memory.event }),
        "Souvenir conservé", "Vécu de " + subject.name));
    }
    if (perspectives.length) {
      const people = node("div");
      people.className = "history-people";
      people.append(...perspectives);
      content.push(section("Souvenirs des habitants", [people]));
    }
    const resource = facts.resource ?? facts.effect?.resource ?? facts.content?.resource ?? target;
    const learner = person(facts.effect?.beneficiary ?? (type === "social-transmission" ? target : actor));
    if (learner && resource && (learner.memory.places[resource] || learner.memory.effects[resource] ||
      learner.social.knowledge[resource] || Object.values(learner.memory.categories).some(({ source }) => source === resource))) {
      content.push(button("Savoir de " + learner.name + " sur ce lieu",
        () => toProfile(learner, "savoir", { anchor: "knowledge-" + resource })));
    }
    if (type === "recognition" || type === "social-introduction") {
      const observer = person(type === "recognition" ? actor : target);
      if (observer) content.push(button("Habitants reconnus par " + observer.name, () => toProfile(observer, "savoir",
        { anchor: "known-people" })));
    }
    return content;
  }

  function deeper(entry) {
    const { choice, facts } = entry;
    const content = [];
    if (choice?.reserves) content.push(section("Réserves au moment du choix", [list(
      Object.entries(choice.reserves).map(([key, value]) => `${needOf(key)} · ${precise(value)}/100`))]));
    if (choice?.continuation) content.push(node("p", "Poursuite envisagée vers un lieu déjà visé."));
    if (facts.effect && !facts.effect.type) content.push(section("Variation mesurée", [list(
      Object.entries(facts.effect).map(([key, value]) => `${needOf(key)} · ${precise(value)}`))]));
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
    if (links.length) content.push(section("D’où viennent ces informations ?", [list(links)]));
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

  function renderDetail({ entry, depth }) {
    $("history-detail-time").textContent = `${eventStage(entry)} · ${dateOf(entry)} · Pause`;
    $("history-detail-title").textContent = titleOf(entry, world());
    $("history-detail-back").hidden = trail.length < 2;
    for (const control of detail.querySelectorAll("[data-depth]")) {
      control.setAttribute("aria-pressed", String(control.dataset.depth === depth));
    }
    const content = depth === "observer" ? eventBasics(entry) :
      depth === "comprendre" ? [...eventBasics(entry), ...contextOf(entry)] : deeper(entry);
    $("history-detail-body").replaceChildren(...content);
  }

  $("history-detail-close").onclick = back;
  $("history-detail-back").onclick = back;
  for (const control of detail.querySelectorAll("[data-depth]")) {
    control.onclick = () => {
      const route = trail.at(-1);
      route.depth = control.dataset.depth;
      renderDetail(route);
    };
  }

  function lived(subject, root, selectedPeer) {
    const { identities, memories, relations } = subject.social;
    const selectPeer = (peer) => {
      const route = trail.at(-1);
      route.peer = peer;
      route.anchor = undefined;
      route.memoryPages = 1;
      lived(subject, root, peer);
      root.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    };
    const people = new Set([...Object.keys(identities), ...Object.keys(relations), ...memories.map(({ peer }) => peer)]);
    const selector = node("div");
    selector.className = "history-people";
    const timeline = button("Chronologie personnelle", () => selectPeer());
    timeline.setAttribute("aria-pressed", String(!selectedPeer));
    selector.append(timeline);
    const ordered = [...people].map((id) => ({ id, latest: memories.findLast(({ peer }) => peer === id) }))
      .sort((a, b) => (b.latest?.at ?? -1) - (a.latest?.at ?? -1));
    for (const { id, latest } of ordered) {
      const other = person(id);
      if (!other) continue;
      const label = knownAs(subject, other);
      const caption = latest ? `${socialFamilies[latest.kind]} · ${moment(latest.at)}` : "Aucune expérience conservée";
      const control = participantButton(other, () => selectPeer(id), caption, label);
      control.setAttribute("aria-pressed", String(id === selectedPeer));
      selector.append(control);
    }
    const subjective = memories.filter(({ peer }) => !selectedPeer || peer === selectedPeer).toReversed();
    function memoryOf(entry) {
      const other = person(entry.peer);
      const label = `${socialFamilies[entry.kind]} · ${other ? knownAs(subject, other) : "Personne inconnue"} · ${moment(entry.at)}`;
      const appraisal = ({ completed: "échange terminé", failed: "échange infructueux", refused: "proposition refusée",
        deferred: "proposition reportée", interrupted: "échange interrompu" })[entry.appraisal] ?? entry.appraisal;
      const content = [node("p", `Rôle dans ce souvenir · ${entry.role}`),
        node("p", `Appréciation conservée · ${appraisal}`)];
      if (entry.context) content.push(node("p", `Contexte de l’échange · ${entry.context}`));
      for (const [kind, value] of Object.entries(entry.changes)) {
        content.push(node("p", `${acquisitionNames[kind]} ${value > 0 ? "en hausse" : "en baisse"} chez ${subject.name}.`));
      }
      content.push(originLink(entry.event, "Voir le fait observé"));
      const item = node("li");
      const disclosure = fold(label, content);
      disclosure.id = "memory-" + entry.event;
      disclosure.tabIndex = -1;
      item.append(disclosure);
      return item;
    }
    const route = trail.at(-1);
    const anchoredIndex = subjective.findIndex(({ event }) => "memory-" + event === route.anchor);
    let shown = Math.max(route.memoryPages ?? 1, Math.floor(anchoredIndex / pageSize) + 1) * pageSize;
    const items = node("ul");
    items.className = "personal-memories";
    items.append(...subjective.slice(0, shown).map(memoryOf));
    const memoriesSection = section("Souvenirs conservés par " + subject.name, subjective.length ?
      [items] : [node("p", "Aucun souvenir social significatif disponible ici.")]);
    const output = [selector, memoriesSection];
    if (subjective.length > shown) {
      memoriesSection.append(button("Afficher les souvenirs plus anciens", (event) => {
        items.append(...subjective.slice(shown, shown + pageSize).map(memoryOf));
        shown += pageSize;
        route.memoryPages = shown / pageSize;
        event.currentTarget.hidden = shown >= subjective.length;
      }));
    }
    if (selectedPeer) {
      const other = person(selectedPeer);
      output.push(button("Voir le vécu de " + other.name, () => toProfile(other, "vecu", { peer: subject.id })));
    }
    const selection = { person: subject.id, peer: selectedPeer, scope: selectedPeer ? "relations" : "" };
    const objective = perspective(history().journal(), selection, world());
    const chronological = node("ol");
    chronological.className = "history-list";
    chronological.append(...objective.slice(0, pageSize).map((entry) => row(entry)));
    const sectionTitle = selectedPeer ? "Faits communs conservés" : "Histoire individuelle · faits conservés";
    output.push(section(sectionTitle, objective.length ? [storyHighlights(objective, selection),
      fold("Parcourir la chronologie", [chronological])] : [node("p", "Aucun fait conservé pour cette perspective.")]));
    if (objective.length > pageSize) output.at(-1).append(button("Ouvrir cette histoire dans le journal", () => {
      finishTrail();
      showJournal(true, selection);
    }));
    root.replaceChildren(...output);
  }

  function knowledgeOf(subject) {
    const knownPeople = Object.entries(subject.social.identities).flatMap(([id, identity]) => {
      const other = person(id);
      if (!other) return [];
      const origins = [originLink(identity.recognition, "Première reconnaissance")];
      if (identity.name) origins.push(originLink(identity.introduction, "Origine du nom connu"));
      return [fold(knownAs(subject, other), [list(origins)])];
    });
    const peopleSection = section("Habitants reconnus", knownPeople.length ? knownPeople :
      [node("p", "Aucun visage reconnu jusqu’ici.")]);
    peopleSection.id = "known-people";
    peopleSection.tabIndex = -1;
    const locations = new Set([...Object.keys(subject.memory.places), ...Object.keys(subject.social.knowledge),
      ...Object.keys(subject.memory.effects), ...Object.values(subject.memory.categories).map(({ source }) => source)]);
    const places = [...locations].map((id) => {
      const observed = subject.memory.places[id];
      const report = subject.social.knowledge[id];
      const effect = subject.memory.effects[id];
      const categories = Object.values(subject.memory.categories).filter(({ source }) => source === id);
      const title = resourceOf(world(), id, observed?.type ?? report?.type);
      const links = [];
      if (observed) {
        const state = observed.status === "available" ? "disponible" : "indisponible";
        links.push(node("p", `Vu ${state} à ${moment(observed.at)}.`), originLink(observed.discovered, "Première découverte"));
        if (observed.event !== observed.discovered) links.push(originLink(observed.event, "Dernière observation"));
      }
      if (report) {
        links.push(originLink(report.event, "Renseignement reçu de " + nameOf(world(), report.speaker)));
        links.push(report.confirmation ? originLink(report.confirmation.event,
          report.confirmation.status === "available" ? "Vérifié sur place" : "Revu sur place") :
          node("p", "Renseignement reçu, sans confirmation sur place conservée."));
      }
      if (effect) links.push(originLink(effect.event, "Effet appris par expérience sur ce lieu"));
      for (const learned of categories) links.push(originLink(learned.event, "Effet appris pour les lieux de ce type"));
      const box = section(title, links);
      box.id = "knowledge-" + id;
      box.tabIndex = -1;
      return box;
    });
    return [peopleSection, section("Lieux connus et origine des savoirs", places.length ? places :
      [node("p", "Aucun savoir de ce type conservé.")])];
  }

  function relationsOf(subject, peer) {
    const related = Object.entries(subject.social.relations).sort(([a], [b]) =>
      Number(b === peer) - Number(a === peer)).flatMap(([id, state]) => {
      const other = person(id);
      if (!other) return [];
      const link = participantButton(other, () => toProfile(subject, "vecu", { peer: id }),
        knownAs(subject, other), "Le vécu avec " + other.name);
      const values = ["familiarity", "trust", "affinity", "attachment"].map((kind) => {
        const value = state[kind];
        const description = ["trust", "affinity"].includes(kind) ?
          (value > 0 ? "favorable" : value < 0 ? "défavorable" : "neutre") :
          (value >= 12 ? "marqué" : value >= 8 ? "établi" : value > 0 ? "naissant" : "absent");
        return `${acquisitionNames[kind]} · ${description}`;
      });
      const links = Object.entries(state.causes).map(([kind, at]) => originLink(at, acquisitionNames[kind]));
      return [section(`Le point de vue de ${subject.name} sur ${other.name}`, [link, list(values),
        button("Voir la relation selon " + other.name, () => toProfile(other, "relations", { peer: subject.id })),
        fold("Origines et valeurs", [...(links.length ? [list(links)] : []),
          list(["familiarity", "trust", "affinity", "attachment"].map((kind) => `${acquisitionNames[kind]} · ${state[kind]}`))])])];
    });
    return related.length ? related : [node("p", "Aucun lien reconnu.")];
  }

  function personalTopic(topic, subject) {
    const route = trail.at(-1);
    if (!selectingProfile) {
      route.topic = topic;
      route.anchor = undefined;
    }
    const current = world();
    const info = describe(subject, current, biologicalExplain(subject, current, current.autonomy.events));
    $("person-present").textContent = info.action + (subject.intention ? " · " + info.intention : "");
    $("person-metrics").hidden = !["aptitudes", "savoir", "etat"].includes(topic);
    const panel = $("person-social");
    panel.classList.add("history-profile");
    panel.replaceChildren();
    panel.hidden = topic === "etat";
    if (topic === "aptitudes") {
      social.topic(topic, subject, current);
      panel.append(originLink("premier-souffle", "Voir son premier souffle"));
    } else if (topic === "savoir") {
      panel.append(...knowledgeOf(subject));
    } else if (topic === "intentions") {
      if (subject.intention && info.motive) panel.append(section("Pourquoi ce choix", [node("p", info.motive)]));
      const decision = subject.intention ?? subject.lastIntention;
      if (decision) panel.append(originLink(decision.event, subject.intention ? "Voir le choix en cours" : "Voir le dernier choix"));
      if (subject.lastIntention?.result) panel.append(originLink(subject.lastIntention.result, "Voir le dernier résultat"));
      const peer = person(subject.intention?.evidence?.social?.peer);
      if (peer) panel.append(participantButton(peer, () => toProfile(peer), knownAs(subject, peer)));
    } else if (topic === "vecu") lived(subject, panel, route.peer);
    else if (topic === "relations") panel.append(...relationsOf(subject, route.peer));
  }

  function describe(subject, current, info) {
    const result = social.explain(subject, current, info);
    const active = subject.intention;
    const choice = active && (history().get(active.event) ?? { type: "decision", facts: active, target: active.target });
    const wanted = choice && intentionOf(choice.facts, current, choice.target);
    return { ...result, intention: wanted ? "Cherche à " + wanted : result.intention,
      motive: choice ? motive(choice) ?? result.motive : result.motive };
  }

  const observation = createObservation({ ...context, enterScene: () => true, exitScene: () => {} }, {
    ...social, explain: describe, preferenceKey: "microcosme-mp08-r01-observation:", openFromWorld: true, customChronicle: true,
    topics: { aptitudes: "Identité", intentions: "Intentions", savoir: "Savoirs",
      vecu: "Journal intime", relations: "Relations" },
    topic: personalTopic,
  });

  $("open-person").onclick = () => toProfile(person(map.following), "etat");
  $("close-person").onclick = finishTrail;
  $("person-back").onclick = back;

  return {
    ...observation,
    openPerson: toProfile,
    restored() {
      if (trail.length) finishTrail();
      mapVisit = undefined;
      $("consultation-return").hidden = true;
      observation.restored();
      showJournal(false);
      count = pageSize;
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
