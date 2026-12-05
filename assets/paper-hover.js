/* Temporary hover previews share the whole Papers region; deliberate clicks pin them. */
(() => {
  const section = document.querySelector('.home-shell #papers');
  if (!section) return;
  const hoverMedia = window.matchMedia('(hover: hover) and (pointer: fine)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const previews = [];
  let insideSection = false;
  let leaveTimer;

  section.querySelectorAll('.paper').forEach((paper) => {
    const details = paper.querySelector('.paper-summary');
    const summary = details && details.querySelector('summary');
    if (!summary) return;
    const content = document.createElement('div');
    content.className = 'paper-summary-content';
    Array.from(details.children).forEach((child) => {
      if (child !== summary) content.append(child);
    });
    details.append(content);
    let expanded = details.open;
    let openedByHover = false;
    let closingOnLeave = false;
    let insidePaper = false;
    let enterTimer;
    let animation;

    const finish = () => {
      animation = null;
      details.open = expanded;
      content.style.height = '';
      content.style.overflow = '';
      if (!expanded) {
        openedByHover = false;
        closingOnLeave = false;
      }
    };
    const setExpanded = (open) => {
      if (expanded === open) return;
      const from = details.open ? content.getBoundingClientRect().height : 0;
      if (animation) {
        animation.onfinish = null;
        animation.cancel();
        animation = null;
      }
      expanded = open;
      details.dataset.expanded = String(open);
      summary.setAttribute('aria-expanded', String(open));
      if (open) details.open = true;
      content.style.height = '';
      content.style.overflow = '';
      if (reducedMotion.matches || typeof content.animate !== 'function') {
        finish();
        return;
      }
      const to = open ? content.getBoundingClientRect().height : 0;
      if (Math.abs(from - to) < 1) {
        finish();
        return;
      }
      content.style.overflow = 'hidden';
      animation = content.animate(
        [{ height: from + 'px' }, { height: to + 'px' }],
        { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
      );
      animation.onfinish = finish;
    };
    const cancelEnter = () => window.clearTimeout(enterTimer);
    const restore = () => {
      if (!openedByHover || paper.querySelector(':focus-visible')) return;
      closingOnLeave = true;
      setExpanded(false);
    };
    previews.push({
      cancelEnter,
      restore,
      returnToSection: () => {
        if (closingOnLeave) {
          closingOnLeave = false;
          setExpanded(true);
        }
      },
      finishMotion: () => { if (animation) animation.finish(); }
    });

    paper.addEventListener('pointerenter', (event) => {
      if (!hoverMedia.matches || event.pointerType === 'touch') return;
      insidePaper = true;
      cancelEnter();
      enterTimer = window.setTimeout(() => {
        if (!insideSection || !insidePaper || !hoverMedia.matches || expanded) return;
        openedByHover = true;
        closingOnLeave = false;
        setExpanded(true);
      }, 350);
    });
    paper.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'touch') return;
      insidePaper = false;
      cancelEnter();
      // Moving to another paper or into the section's whitespace keeps this preview open.
    });
    summary.addEventListener('click', (event) => {
      event.preventDefault();
      cancelEnter();
      if (openedByHover && expanded) {
        openedByHover = false;
        closingOnLeave = false;
        return;
      }
      openedByHover = false;
      closingOnLeave = false;
      setExpanded(!expanded);
    });
    paper.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !openedByHover) return;
      cancelEnter();
      closingOnLeave = false;
      setExpanded(false);
    });
  });

  const scheduleRestore = () => {
    window.clearTimeout(leaveTimer);
    leaveTimer = window.setTimeout(() => {
      if (!insideSection) previews.forEach((preview) => preview.restore());
    }, 400);
  };
  section.addEventListener('pointerenter', (event) => {
    if (!hoverMedia.matches || event.pointerType === 'touch') return;
    insideSection = true;
    window.clearTimeout(leaveTimer);
    previews.forEach((preview) => preview.returnToSection());
  });
  section.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'touch') return;
    insideSection = false;
    previews.forEach((preview) => preview.cancelEnter());
    scheduleRestore();
  });
  section.addEventListener('focusout', () => {
    if (!insideSection) scheduleRestore();
  });
  hoverMedia.addEventListener('change', () => {
    window.clearTimeout(leaveTimer);
    insideSection = false;
    previews.forEach((preview) => { preview.cancelEnter(); preview.restore(); });
  });
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) previews.forEach((preview) => preview.finishMotion());
  });
})();
