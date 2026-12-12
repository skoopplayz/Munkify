(() => {
  'use strict';

  const C = window.__MunkifyMobileCore;
  const $ = (s) => document.querySelector(s);

  function bindPlayerGestures({ engine, onOpenNp, onCloseNp, onScrubState }) {
    // Swipe left/right on floating mini-player bar to skip Next / Previous
    let mx = 0;
    let mdx = 0;
    const mini = $('#mMiniPlayer');
    const miniInner = $('#mMiniInner');
    mini.addEventListener('touchstart', (e) => {
      mx = e.touches[0].clientX;
      mdx = 0;
    }, { passive: true });
    mini.addEventListener('touchmove', (e) => {
      mdx = e.touches[0].clientX - mx;
      if (Math.abs(mdx) > 8) {
        miniInner.style.transform = `translateX(${Math.max(-64, Math.min(64, mdx))}px)`;
      }
    }, { passive: true });
    mini.addEventListener('touchend', () => {
      miniInner.style.transform = '';
      if (mdx < -52 && engine) engine.next();
      else if (mdx > 52 && engine) engine.prev();
    }, { passive: true });

    // Swipe down header to dismiss full-screen Now Playing
    let ny = 0;
    let ndy = 0;
    const sheet = $('#mNowPlaying');
    $('#mNpDragArea').addEventListener('touchstart', (e) => {
      ny = e.touches[0].clientY;
      ndy = 0;
      sheet.style.transition = 'none';
    }, { passive: true });
    $('#mNpDragArea').addEventListener('touchmove', (e) => {
      ndy = Math.max(0, e.touches[0].clientY - ny);
      sheet.style.transform = `translate(-50%, ${ndy}px)`;
    }, { passive: true });
    $('#mNpDragArea').addEventListener('touchend', () => {
      sheet.style.transition = '';
      sheet.style.transform = '';
      if (ndy > 95) onCloseNp();
    }, { passive: true });

    // Swipe left/right on album cover to skip Next / Previous
    let ax = 0;
    let adx = 0;
    const artCard = $('#mNpArtCard');
    $('#mNpArtStage').addEventListener('touchstart', (e) => {
      ax = e.touches[0].clientX;
      adx = 0;
    }, { passive: true });
    $('#mNpArtStage').addEventListener('touchmove', (e) => {
      adx = e.touches[0].clientX - ax;
      artCard.style.transform = `translateX(${Math.max(-90, Math.min(90, adx))}px) rotate(${adx * 0.03}deg)`;
    }, { passive: true });
    $('#mNpArtStage').addEventListener('touchend', () => {
      artCard.style.transform = '';
      if (adx < -65 && engine) engine.next();
      else if (adx > 65 && engine) engine.prev();
    }, { passive: true });

    $('#mMiniOpenTap').onclick = onOpenNp;
    $('#mMiniArt').onclick = onOpenNp;
    $('#mNpCloseBtn').onclick = onCloseNp;

    $('#mNpScrub').oninput = (e) => {
      onScrubState(true);
      const min = Number(e.target.min) || 0;
      const max = Number(e.target.max) || 100;
      e.target.style.setProperty('--pct', `${((Number(e.target.value) - min) / (max - min)) * 100}%`);
      const dur = engine ? Number(engine.getState().duration) || 0 : 0;
      if (dur > 0) $('#mNpCurrentTime').textContent = C.fmtTime((Number(e.target.value) / 1000) * dur);
    };
    $('#mNpScrub').onchange = (e) => {
      const dur = engine ? Number(engine.getState().duration) || 0 : 0;
      if (dur > 0 && engine) engine.seek((Number(e.target.value) / 1000) * dur);
      onScrubState(false);
    };
  }

  window.__MunkifyMobileGestures = { bindPlayerGestures };
})();
