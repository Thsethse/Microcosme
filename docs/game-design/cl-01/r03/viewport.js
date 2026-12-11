// Exécuter dans l’inspecteur Safari avant la rencontre.
globalThis.clViewport = (() => {
  const traces = [];
  const dialog = document.querySelector("#dialog");
  const map = document.querySelector("#map");
  const viewport = window.visualViewport;
  const controller = new AbortController();
  const options = { signal: controller.signal, passive: true };
  const rect = (selector) => document.querySelector(selector)?.getBoundingClientRect().toJSON();

  function sample(event) {
    const active = document.activeElement;
    const scroller = document.scrollingElement;
    traces.push({
      ms: Math.round(performance.now()), event, dialogue: dialog.open,
      titre: document.querySelector("#dialog-title").textContent,
      viewport: viewport && {
        width: viewport.width, height: viewport.height, scale: viewport.scale,
        offsetLeft: viewport.offsetLeft, offsetTop: viewport.offsetTop,
        pageLeft: viewport.pageLeft, pageTop: viewport.pageTop,
      },
      window: [innerWidth, innerHeight],
      scroll: [scrollX, scrollY, scroller.scrollLeft, scroller.scrollTop, dialog.scrollTop],
      focus: [active?.tagName, active?.getAttribute("type"), active?.dataset.act],
      orientation: matchMedia("(orientation: portrait)").matches ? "portrait" : "paysage",
      vitesse: document.querySelector("#speed").value,
      commandes: rect(".world-controls"), carte: rect("#map"), pied: rect(".world-footer"),
      bitmap: [map.width, map.height], zoom: document.querySelector("#inhabitants").style.getPropertyValue("--map-zoom"),
    });
  }

  for (const [source, events] of [
    [window, ["resize", "scroll"]],
    [viewport, ["resize", "scroll"]],
    [document, ["focusin", "focusout"]],
    [dialog, ["close", "cancel"]],
  ]) {
    for (const event of events) source?.addEventListener(event, () => sample(event), options);
  }
  const transitions = new MutationObserver(() => {
    sample("transition");
    requestAnimationFrame(() => { if (!controller.signal.aborted) sample("image suivante"); });
  });
  transitions.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  transitions.observe(document.querySelector("#dialog-body"), { childList: true });
  const dimensions = new ResizeObserver(() => sample("dimensions"));
  for (const selector of [".world-controls", "#map", ".world-footer"]) dimensions.observe(document.querySelector(selector));
  sample("début");
  return {
    sample: () => sample("relevé manuel"),
    stop() {
      sample("fin");
      controller.abort();
      transitions.disconnect();
      dimensions.disconnect();
      return JSON.stringify(traces, null, 2);
    },
  };
})();
