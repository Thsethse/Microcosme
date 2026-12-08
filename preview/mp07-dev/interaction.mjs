import { distance, visibleCells } from "../mp05-dev/ecology.mjs";
import { P01 } from "../mp05-dev/profile.mjs";
import { vitalCritical } from "../mp05-dev/biology.mjs";
import { approaches, adjust, knownOptions, response, socialCandidate, stability } from "./cognition.mjs";
import { experience, learnPreference, recognize } from "./experience.mjs";
import { P01S } from "./profile.mjs";

const { duration, motivation } = P01S;
const pairing = (a, b) => [a, b].sort().join("/");
const needFor = (type) => type === "spring" ? "water" : "food";

function manifestation(person) {
  if (person.body.water < motivation.waterManifest && person.body.water <= person.body.food) return "water";
  if (person.body.food < motivation.foodManifest) return "food";
  return null;
}

export function createSocial({ state, people, peopleById, emit, finish, planMovement, history, passable, guidance }) {
  const near = (a, b) => distance(a.pos, b.pos) <= 1 && visibleCells(a.pos, passable).has(b.pos);
  const running = state.social.episodes;
  const local = new Map(people.map(({ id }) => [id, Object.create(null)]));
  const personAt = (id) => peopleById.get(id);
  const ownEpisode = (person) => running[person.intention?.socialEpisode];
  const engages = (person, id) => person.intention?.task === "social" && person.intention.socialEpisode === id;
  const pairEpisode = (a, b) => Object.values(running).find(({ initiator, recipient }) =>
    pairing(a, b) === pairing(initiator, recipient));

  function perceive(person, visible) {
    const seen = Object.create(null);
    for (const other of people) {
      if (other === person || !visible.has(other.pos)) continue;
      seen[other.id] = { cell: other.pos, dead: Boolean(other.death), manifest: other.death ? null : manifestation(other) };
      if (!other.death) recognize(person, other, state.time, emit, history?.acquired);
      else {
        const identity = person.social.identities[other.id];
        if (identity && identity.deathSeen === null) {
          identity.deathSeen = emit({ type: "social-death-seen", actor: person.id, target: other.id,
            facts: { cell: other.pos } }).id;
        }
      }
    }
    for (const [id, report] of Object.entries(person.social.knowledge)) {
      if (!visible.has(report.cell)) continue;
      const place = person.memory.places[id];
      if (!place || place.event === report.confirmation?.event) continue;
      report.confirmation = { at: place.at, event: place.event, status: place.status };
    }
    local.set(person.id, seen);
  }

  function candidates(person, time) {
    if (guidance?.isSleeping(state, person)) return [];
    const active = person.intention;
    if (active?.task === "social") {
      const current = ownEpisode(person);
      const viable = !active.socialEpisode || current?.stage === "coordination" || local.get(person.id)[active.target];
      const result = viable ? [{ ...active, score: Math.max(active.score, motivation.continue) }] : [];
      // An active resident may finish or re-evaluate their own commitment in M4.
      return result;
    }

    const choices = [];
    for (const episode of Object.values(running)) {
      if (episode.recipient !== person.id || episode.stage !== "waiting" || !local.get(person.id)[episode.initiator]) continue;
      const answer = response(person, episode);
      choices.push(socialCandidate(person, { kind: episode.kind, peer: episode.initiator, cell: person.pos,
        motive: "répondre à une sollicitation", episode: episode.id,
        benefit: episode.kind === "share" ? "food" : episode.content.need ?? null, ...answer }, "response"));
    }
    const nearby = local.get(person.id);
    const offers = approaches(person, nearby, time);
    for (const option of guidance?.exchanges(state, person, nearby) ?? []) {
      if (!offers.some(({ kind, peer }) => kind === "communication" && peer === option.peer)) offers.push(option);
    }
    for (const option of offers) {
      if (pairEpisode(person.id, option.peer)) continue;
      const former = person.social.encounters[option.peer]?.[option.kind];
      if (former && time - former.at < P01S.retry) continue;
      choices.push(socialCandidate(person, option));
    }
    return choices;
  }

  function selected(person) {
    if (person.intention.task === "social") {
      person.intention.socialEpisode = person.intention.evidence.social.episode ?? null;
    }
  }

  function arrived(person) {
    person.intention.action = { phase: "social", elapsed: 0 };
  }

  function log(episode, type, actor, facts) {
    const target = actor === episode.initiator ? episode.recipient : episode.initiator;
    return emit({ type, actor, target, because: episode.id,
      facts: { kind: episode.kind, episode: episode.id, ...facts } });
  }

  function close(episode, status, outcome, effect = null) {
    if (!running[episode.id]) return;
    delete running[episode.id];
    const initiator = personAt(episode.initiator);
    const recipient = personAt(episode.recipient);
    const beneficiary = effect?.beneficiary ?? (episode.kind === "solicitation" ? initiator.id : recipient.id);
    const event = log(episode, "social-result", initiator.id, {
      status, outcome, effect, response: episode.response, cell: initiator.pos,
      recipientCell: recipient.pos, roles: { initiator: initiator.id, recipient: recipient.id,
        beneficiary: ["solicitation", "help", "share"].includes(episode.kind) ? beneficiary : null },
      duration: state.time - episode.requestedAt,
    });
    if (engages(initiator, episode.id) || initiator.social.identities[recipient.id]) {
      experience(initiator, recipient.id, episode, event,
        beneficiary === initiator.id && episode.response === "accepted" ? "bénéficiaire" : "initiateur", state.time, history?.acquired);
    }
    if (episode.response !== null || near(initiator, recipient)) {
      experience(recipient, initiator.id, episode, event,
        beneficiary === recipient.id && ["help", "share"].includes(episode.kind) ? "bénéficiaire" : "destinataire", state.time, history?.acquired);
    }
    for (const witness of people) {
      if (witness === initiator || witness === recipient || witness.death) continue;
      const seen = local.get(witness.id);
      if (seen[initiator.id]?.cell === initiator.pos && seen[recipient.id]?.cell === recipient.pos) {
        experience(witness, initiator.id, episode, event, "témoin", state.time);
      }
    }
    for (const person of [initiator, recipient]) {
      if (engages(person, episode.id)) {
        const outcomeStatus = status === "completed" ? status : ["interrupted", "deferred"].includes(status) ?
          "interrupted" : "failed";
        finish(person, outcomeStatus, outcome, { social: event.id });
      }
    }
  }

  function begin(person) {
    const intention = person.intention;
    const { kind, peer, motive, destination, observed, resource, need } = intention.evidence.social;
    const other = personAt(peer);
    if (!other || guidance?.isSleeping(state, other) || other.death || !near(person, other) || pairEpisode(person.id, peer)) {
      return finish(person, "failed", "Personne indisponible au lieu d’approche");
    }
    const content = { ...(destination !== undefined ? { destination } : {}),
      ...(resource ? { resource, observed } : {}), ...(need ? { need } : {}) };
    const entry = emit({ type: "social-request", actor: person.id, target: peer, because: intention.event,
      facts: { kind, motive, content, cell: person.pos, recipientCell: other.pos } });
    running[entry.id] = { id: entry.id, kind, initiator: person.id, recipient: peer, content, motive,
      requestedAt: state.time, until: state.time + duration.responseLimit, stage: "waiting",
      response: null, responseAt: null, answer: null, startedAt: null };
    intention.socialEpisode = entry.id;
  }

  function identification(person, other, episode) {
    const identity = person.social.identities[other.id];
    if (!identity || identity.name !== null) return;
    const event = log(episode, "social-introduction", other.id, { name: other.name });
    identity.name = other.name;
    identity.introduction = event.id;
  }

  function transmit(sender, receiver, { resource, observed }, episode) {
    const place = sender.memory.places[resource];
    if (!place || place.status !== "available" || place.event !== observed) return null;
    const previous = receiver.social.knowledge[resource];
    if (previous?.observed === observed || receiver.memory.places[resource]?.at >= place.at) return null;
    const event = log(episode, "social-transmission", sender.id,
      { resource, cell: place.cell, type: place.type, observed, origin: "perception", observedAt: place.at });
    receiver.social.knowledge[resource] = { cell: place.cell, type: place.type, speaker: sender.id,
      origin: "transmission", observed, observedAt: place.at, event: event.id, at: state.time, confirmation: null };
    const sent = (sender.social.knowledgeSent ??= {});
    (sent[receiver.id] ??= {})[resource] = observed;
    return { type: "information", event: event.id, resource, beneficiary: receiver.id, need: needFor(place.type) };
  }

  function answer(person, episode) {
    if (!episode || episode.stage !== "waiting" || state.time > episode.until) {
      return finish(person, "failed", "La sollicitation a pris fin");
    }
    const initiator = personAt(episode.initiator);
    if (!near(person, initiator)) return close(episode, "interrupted", "Les participants se sont éloignés");
    const considered = person.intention.evidence.social.answer;
    const verdict = considered === "deferred" || considered === "refused" ?
      { answer: considered } : response(person, episode);
    episode.answer = verdict;
    episode.response = verdict.answer;
    const entry = log(episode, "social-response", person.id, verdict);
    episode.responseAt = entry.at;
    if (verdict.answer !== "accepted") return close(episode, verdict.answer,
      verdict.answer === "refused" ? "Sollicitation refusée" : "Sollicitation reportée");
    identification(initiator, person, episode);
    identification(person, initiator, episode);
    episode.startedAt = state.time;
    episode.stage = "execution";
    episode.until = state.time + duration.companyMax;
    log(episode, "social-execution", episode.initiator, { cell: initiator.pos });
    const destination = episode.content.destination;
    if (destination !== undefined && ["help", "company"].includes(episode.kind)) {
      if (episode.kind === "help") transmit(initiator, person, episode.content, episode);
      episode.stage = "coordination";
      episode.until = state.time + duration.coordinationLimit;
      for (const member of [person, initiator]) {
        if (!engages(member, episode.id)) continue;
        member.intention.cell = destination;
        member.intention.action = null;
        member.intention.status = "chosen";
      }
    }
  }

  function execute(episode) {
    const sender = personAt(episode.initiator);
    const receiver = personAt(episode.recipient);
    const { kind } = episode;
    const elapsed = state.time - episode.startedAt;
    const cost = kind === "company" ? duration.companyMin + Math.floor(sender.social.traits.sociability / 10) :
      kind === "solicitation" ? duration.communication : duration[kind];
    if (elapsed < cost) return;
    if (!near(sender, receiver)) return close(episode, "interrupted", "Les participants se sont éloignés");
    let effect = null;
    if (kind === "communication") {
      effect = transmit(sender, receiver, episode.content, episode) ??
        guidance?.exchange(state, sender, receiver, episode, emit) ?? null;
    }
    if (kind === "solicitation") effect = transmit(receiver, sender, episode.answer, episode);
    if (kind === "share") {
      if (!sender.portion || receiver.portion) return close(episode, "failed", "La portion ne peut plus être remise");
      const held = sender.portion;
      sender.portion = null;
      receiver.portion = held;
      state.social.custody[held.harvest] = { owner: receiver.id, event: state.nextEvent, source: held.source, at: held.at };
      const entry = log(episode, "social-transfer", sender.id,
        { portion: held.harvest, source: held.source, harvestedAt: held.at, cell: receiver.pos });
      effect = { type: "portion", event: entry.id, need: "food", beneficiary: receiver.id, resource: held.source };
    }
    if (kind === "company") effect = { type: "compagnie", minutes: elapsed };
    close(episode, "completed", effect ? "Interaction réalisée" :
      kind === "contact" ? "Contact établi" : "Échange terminé sans information nouvelle", effect);
  }

  function advance() {
    for (const episode of Object.values(running)) {
      if (!running[episode.id]) continue;
      const actor = personAt(episode.initiator);
      const peer = personAt(episode.recipient);
      if (actor.death || peer.death) {
        close(episode, "interrupted", "Un participant est décédé");
      } else if (episode.stage === "waiting") {
        if (state.time >= episode.until || !near(actor, peer)) close(episode, "failed",
          state.time >= episode.until ? "Délai de réponse écoulé" : "Destinataire hors de portée");
      } else if (vitalCritical(actor.body).length || vitalCritical(peer.body).length) {
        close(episode, "interrupted", "Priorité vitale");
      } else if (episode.stage === "execution") {
        if (!near(actor, peer)) close(episode, "interrupted", "Les participants se sont éloignés");
      } else if (episode.stage === "coordination") {
        const destination = episode.content.destination;
        if (state.time > episode.until) close(episode, "failed", "Destination commune non atteinte dans le délai");
        else if (actor.pos === destination && peer.pos === destination &&
          actor.intention.action?.phase === "social" && peer.intention.action?.phase === "social") {
          const moved = peer.intention.travelled;
          const steps = moved + actor.intention.travelled;
          if (episode.kind === "help") {
            const resource = state.resources[episode.content.resource];
            const accessible = resource?.cell === destination && (resource.stock === null || resource.stock > 0);
            if (!accessible || !moved) close(episode, "failed", "Accès utile non établi");
            else close(episode, "completed", "Lieu utile atteint ensemble",
              { type: "accès", need: episode.content.need, beneficiary: peer.id, resource: resource.id, steps });
          } else if (steps) close(episode, "completed", "Trajet commun effectué", { type: "trajet", steps });
          else {
            // Les deux personnes peuvent rester ensemble si elles sont déjà sur place.
            episode.stage = "execution";
            episode.startedAt = state.time;
            episode.until = state.time + duration.companyMax;
          }
        }
      }
    }
  }

  function act(person) {
    const intention = person.intention;
    const action = intention.action;
    action.elapsed++;
    const episode = ownEpisode(person);
    if (intention.evidence.social.episode && (!episode || episode.stage === "waiting")) {
      if (action.elapsed >= duration.answer) answer(person, episode);
    } else if (!episode) {
      if (action.elapsed >= duration.solicitation) begin(person);
    } else if (episode.stage === "execution" && episode.initiator === person.id) {
      execute(episode);
    }
  }

  function finished(person, intention, event) {
    if (intention.task === "social") {
      const episode = running[intention.socialEpisode];
      if (episode) close(episode, event.facts.status, event.facts.outcome);
      else if (!event.facts.social && event.facts.status === "failed") {
        const perPerson = person.social.encounters[intention.target] ??= {};
        perPerson[intention.evidence.social.kind] = { at: event.at, event: event.id, count: 1 };
      }
      return;
    }
    const harvest = event.facts.harvest;
    if (harvest) delete state.social.custody[harvest];
    learnPreference(person, intention, event, history?.acquired);
  }

  function departed(person) {
    for (const [harvest, transfer] of Object.entries(state.social.custody)) {
      if (transfer.owner === person.id) delete state.social.custody[harvest];
    }
  }

  return { perceive, advance, candidates, adjust, knownOptions, stability, selected, arrived, act, finished, departed };
}
