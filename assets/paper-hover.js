/* Mouse previews are temporary; native clicks and keyboard disclosures remain available. */
(() => {
  const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('.home-shell #papers .paper').forEach((paper) => {
    const details = paper.querySelector('.paper-summary');
    if (!details) return;
    let inside = false;
    let openedByHover = false;
    let enterTimer;
    let leaveTimer;

    const clearTimers = () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(leaveTimer);
    };
    const restore = () => {
      if (!openedByHover) return;
      // Do not hide controls from someone navigating the preview with a keyboard.
      if (paper.querySelector(':focus-visible')) return;
      details.open = false;
      openedByHover = false;
    };
    paper.addEventListener('pointerenter', (event) => {
      if (!hoverMedia.matches || event.pointerType === 'touch') return;
      inside = true;
      clearTimers();
      enterTimer = window.setTimeout(() => {
        if (!inside || !hoverMedia.matches || details.open) return;
        openedByHover = true;
        details.open = true;
      }, 350);
    });
    paper.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      inside = false;
      clearTimers();
      leaveTimer = window.setTimeout(restore, 400);
    });
    const summary = paper.querySelector('.paper-summary > summary');
    if (summary) summary.addEventListener('click', (event) => {
      clearTimers();
      // A deliberate click keeps a hover preview open; the next click closes it natively.
      if (openedByHover && details.open) {
        event.preventDefault();
        openedByHover = false;
      }
    });
    paper.addEventListener('focusout', () => {
      if (!inside) {
        window.clearTimeout(leaveTimer);
        leaveTimer = window.setTimeout(restore, 0);
      }
    });
    paper.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !openedByHover) return;
      clearTimers();
      details.open = false;
      openedByHover = false;
    });
    hoverMedia.addEventListener('change', () => {
      clearTimers();
      inside = false;
      restore();
    });
  });
})();
