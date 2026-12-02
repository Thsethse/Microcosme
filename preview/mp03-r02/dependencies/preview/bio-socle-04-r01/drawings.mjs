import {renderResident} from '../../bio-yeux-01/resident.mjs';

const referencePattern = /url\(#([^\s)]+)\)/g;
let sequence = 0;
export const provisionalCache = Object.freeze({entries: 48, bytes: 4 * 1024 * 1024});

function references(svg) {
  const bindings = [];
  for (const [index, node] of [svg, ...svg.querySelectorAll('*')].entries()) {
    for (const attr of node.attributes) {
      if (attr.localName === 'id' || attr.value.includes('url(#') ||
          (attr.localName === 'href' && attr.value.startsWith('#'))) {
        bindings.push({index, name: attr.name, namespace: attr.namespaceURI, value: attr.value});
      }
    }
  }
  return bindings;
}

export function createDrawingCache({entries = provisionalCache.entries, bytes = provisionalCache.bytes} = {}) {
  const cache = new Map();
  const previewCache = new Map();
  let previewResident;
  const encoder = new TextEncoder();
  let occupied = 0;
  let hits = 0;
  let misses = 0;
  let evictions = 0;
  const renders = {pawn: 0, portrait: 0, thumbnail: 0};

  function remove(key) {
    occupied -= cache.get(key).size;
    cache.delete(key);
  }

  function store(key, item) {
    if (item.size > bytes || entries <= 0) return;
    while (cache.size >= entries || occupied + item.size > bytes) {
      remove(cache.keys().next().value);
      evictions++;
    }
    cache.set(key, item);
    occupied += item.size;
  }

  function discardPreview() {
    previewResident = undefined;
    previewCache.clear();
  }

  function invalidate(id) {
    for (const key of cache.keys()) if (JSON.parse(key)[0] === id) remove(key);
  }

  function draw(resident, representation, {preview = false} = {}) {
    const key = JSON.stringify([resident.identity.id, representation]);
    if (preview && previewResident !== resident) {
      discardPreview();
      previewResident = resident;
    }
    let item = preview ? previewCache.get(key) : cache.get(key);
    if (item && !preview) {
      hits++;
      cache.delete(key);
      cache.set(key, item);
    } else if (!item) {
      if (!preview) misses++;
      renders[representation]++;
      const template = document.createElement('template');
      template.innerHTML = renderResident(resident, {representation, instance: 'cache'});
      const svg = template.content.firstElementChild;
      if (svg?.namespaceURI !== 'http://www.w3.org/2000/svg') throw new Error('Le rendu résident est invalide.');
      const size = encoder.encode(svg.outerHTML).byteLength;
      item = {svg, size, bindings: references(svg)};
      if (preview) previewCache.set(key, item);
      else store(key, item);
    }

    const svg = item.svg.cloneNode(true);
    const nodes = [svg, ...svg.querySelectorAll('*')];
    const prefix = 'clairiere-' + (++sequence) + '-';
    for (const {index, name, namespace, value} of item.bindings) {
      let scoped = value.replace(referencePattern, (_, id) => 'url(#' + prefix + id + ')');
      if (name === 'id') scoped = prefix + scoped;
      if (scoped.startsWith('#')) scoped = '#' + prefix + scoped.slice(1);
      nodes[index].setAttributeNS(namespace, name, scoped);
    }
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    return svg;
  }

  return {
    draw,
    discardPreview,
    adoptPreview(resident) {
      invalidate(resident.identity.id);
      if (previewResident === resident) {
        for (const [key, item] of previewCache) store(key, item);
      }
      discardPreview();
    },
    clear() {
      cache.clear();
      occupied = 0;
    },
    stats() {
      return {hits, misses, evictions, renders: {...renders}, entries: cache.size, bytes: occupied,
        maxEntries: entries, maxBytes: bytes};
    }
  };
}
