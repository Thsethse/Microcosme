// Let the browser finish the press and dispatch its own click. Publishing a
// new readout in between can detach the target or put another control under it.
export function protectReadout(world, time) {
  const pointers = new Set();
  const pending = new Set();
  let releaseFrame;
  let clickTimer;

  function release() {
    if (pointers.size || releaseFrame !== undefined) return;
    clearTimeout(clickTimer);
    clickTimer = undefined;
    releaseFrame = requestAnimationFrame(() => {
      releaseFrame = undefined;
      time.style.inlineSize = "";
      for (const update of pending) update();
      pending.clear();
    });
  }

  world.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.target.closest("button:not(.pawn):not(:disabled), summary")) return;
    if (!pointers.size && releaseFrame === undefined && clickTimer === undefined) {
      time.style.inlineSize = `${time.getBoundingClientRect().width}px`;
    }
    clearTimeout(clickTimer);
    clickTimer = undefined;
    if (releaseFrame !== undefined) {
      cancelAnimationFrame(releaseFrame);
      releaseFrame = undefined;
    }
    pointers.add(event.pointerId);
  }, true);

  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    window.addEventListener(type, (event) => {
      if (!pointers.delete(event.pointerId) || pointers.size) return;
      // Some touch browsers dispatch click in a later frame. A drag off
      // the control can end without a click, so also bound the wait.
      if (type === "pointerup") clickTimer = setTimeout(release, 350);
      else release();
    }, true);
  }
  window.addEventListener("click", (event) => {
    if (clickTimer !== undefined && event.isTrusted && event.detail > 0) release();
  }, true);
  window.addEventListener("blur", () => {
    if (!pointers.size && clickTimer === undefined) return;
    pointers.clear();
    release();
  });

  return {
    defer(update) {
      if (!pointers.size && releaseFrame === undefined && clickTimer === undefined) return false;
      pending.add(update);
      return true;
    },
  };
}
