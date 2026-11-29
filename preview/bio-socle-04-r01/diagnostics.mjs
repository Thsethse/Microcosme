const sampleLimit = 300;
const labels = {
  generation: 'Génération',
  display: 'Premier affichage / agrandissement',
  restore: 'Affichage après restauration',
  selection: 'Ouverture de fiche',
  preview: 'Prévisualisation',
  update: 'Actualisation individuelle',
  frames: 'Navigation, intervalle entre images échantillonnées'
};

function distribution(values) {
  if (!values.length) return 'aucun relevé';
  const sorted = [...values].sort((a, b) => a - b);
  const value = fraction => sorted[Math.ceil(sorted.length * fraction) - 1].toFixed(1);
  return `n=${sorted.length} · médiane ${value(.5)} · p95 ${value(.95)} · max ${value(1)} ms`;
}

export function createDiagnostics() {
  const samples = new Map();
  let manifest = null;
  let epoch = 0;

  function record(name, value, context) {
    if (!samples.has(context)) samples.set(context, new Map());
    const group = samples.get(context);
    if (!group.has(name)) group.set(name, []);
    const series = group.get(name);
    series.push(value);
    if (series.length > sampleLimit) series.shift();
  }

  function afterPaint(name, start, context) {
    const currentEpoch = epoch;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (epoch === currentEpoch) record(name, performance.now() - start, context);
    }));
  }

  return {
    record,
    afterPaint,
    identify(value) { manifest = value; },
    reset() { epoch++; samples.clear(); },
    format({count, pawns, cache}) {
      const memory = performance.memory?.usedJSHeapSize;
      return [
        'BIO-SOCLE-04-R01',
        manifest ? 'Révision ' + manifest.sourceCommit : 'Révision locale sans manifeste',
        navigator.userAgent,
        `${innerWidth} × ${innerHeight} px CSS · ratio ${devicePixelRatio}`,
        `${count} adultes · ${pawns} pions montés`,
        `Cache · ${cache.entries}/${cache.maxEntries} dessins · ${cache.bytes}/${cache.maxBytes} octets SVG UTF-8 · ${cache.hits} réutilisations · ${cache.misses} défauts · ${cache.evictions} évictions`,
        'Calculs de rendu · ' + Object.entries(cache.renders).map(([view, number]) => view + ' ' + number).join(' · '),
        Number.isFinite(memory) ? `Tas JavaScript approximatif · ${memory} octets` : 'Mesure du tas JavaScript indisponible',
        'Définition · froid = dessin absent du cache · chaud = dessin réutilisé.',
        'Affichages mesurés jusqu’au deuxième rappel d’image. Navigation échantillonnée pendant les gestes.',
        ...Array.from(samples, ([context, group]) => [
          '', context,
          ...Array.from(group, ([name, series]) => labels[name] + ' · ' + distribution(series))
        ]).flat()
      ].join('\n');
    }
  };
}
