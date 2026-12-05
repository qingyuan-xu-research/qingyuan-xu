/* Preview-only enhancement: original GIF images remain a no-JavaScript fallback. */
(() => {
  const sources = {
    'soft-separation-no-formula.gif': ['soft-separation.mp4', 'Soft Separation for Adaptive Robust Optimization'],
    'missing-covariates-v2.gif': ['missing-covariates.mp4', 'Robust Contextual Optimization with Missing Covariates']
  };
  const format = (seconds) => {
    const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
  };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const states = [];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const state = states.find((s) => s.video === entry.target);
      if (state) { state.visible = entry.isIntersecting; state.sync(); }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('.paper-animation').forEach((figure) => {
    const image = figure.querySelector('img');
    const file = image && image.getAttribute('src').split('/').pop();
    if (!sources[file]) return;
    const [mp4, title] = sources[file];
    const player = document.createElement('div');
    player.className = 'paper-player';
    player.dataset.playing = 'false';
    const video = document.createElement('video');
    video.src = '/assets/paper-animations/' + mp4;
    video.width = 720;
    video.height = 450;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', image.alt);
    const controls = document.createElement('div');
    controls.className = 'paper-player-controls';
    controls.innerHTML = '<button type="button" class="paper-player-toggle"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path class="player-icon-play" d="M4 2.5 13 8l-9 5.5z"/><path class="player-icon-pause" d="M3 2h3.5v12H3zm6.5 0H13v12H9.5z"/></svg></button><input class="paper-player-seek" type="range" min="0" max="1000" step="1" value="0" disabled>';
    player.append(video, controls);
    image.replaceWith(player);
    const toggle = controls.querySelector('button');
    const seek = controls.querySelector('input');
    const details = figure.closest('details');
    seek.setAttribute('aria-label', 'Animation progress: ' + title);
    const state = { video, visible: false, userPaused: reduced.matches, scrubbing: false };
    state.update = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const progress = duration ? Math.min(1000, video.currentTime / duration * 1000) : 0;
      seek.disabled = !duration;
      if (!state.scrubbing) seek.value = String(progress);
      seek.style.setProperty('--progress', Number(seek.value) / 10 + '%');
      seek.setAttribute('aria-valuetext', format(video.currentTime) + ' of ' + format(duration));
      player.dataset.playing = String(!video.paused);
      toggle.setAttribute('aria-label', (video.paused ? 'Play' : 'Pause') + ' animation: ' + title);
    };
    state.sync = () => {
      const shouldPlay = state.visible && (!details || details.open) && !document.hidden && !state.userPaused && !state.scrubbing;
      if (shouldPlay) video.play().catch(() => state.update());
      else video.pause();
      state.update();
    };
    toggle.addEventListener('click', () => {
      state.userPaused = !video.paused;
      if (state.userPaused) video.pause();
      else video.play().catch(() => state.update());
      state.update();
    });
    seek.addEventListener('pointerdown', () => {
      state.scrubbing = true;
      video.pause();
    });
    seek.addEventListener('input', () => {
      if (!Number.isFinite(video.duration)) return;
      video.currentTime = Number(seek.value) / 1000 * video.duration;
      state.update();
    });
    const endScrub = () => {
      if (!state.scrubbing) return;
      state.scrubbing = false;
      state.sync();
    };
    seek.addEventListener('change', endScrub);
    seek.addEventListener('blur', endScrub);
    window.addEventListener('pointerup', endScrub);
    window.addEventListener('pointercancel', endScrub);
    ['loadedmetadata', 'timeupdate', 'play', 'pause', 'seeked'].forEach((event) => video.addEventListener(event, state.update));
    if (details) details.addEventListener('toggle', state.sync);
    states.push(state);
    state.update();
    observer.observe(video);
  });
  document.addEventListener('visibilitychange', () => states.forEach((s) => s.sync()));
})();
