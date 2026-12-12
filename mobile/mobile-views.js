(() => {
  'use strict';

  const C = window.__MunkifyMobileCore;

  async function importSpotifyPlaylist(linkText, explicitFilterOn) {
    const playlistId = C.parseSpotifyPlaylistId(linkText);
    if (!playlistId) throw new Error('Paste a valid Spotify playlist URL.');
    const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;
    const mirrors = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(embedUrl)}`,
      `https://corsproxy.io/?url=${encodeURIComponent(embedUrl)}`,
      embedUrl
    ];
    let html = '';
    for (const url of mirrors) {
      try {
        const res = await fetch(url);
        if (res.ok) {
          const body = await res.text();
          if (body.length > 200) {
            html = body;
            break;
          }
        }
      } catch {}
    }
    const marker = '<script id="__NEXT_DATA__" type="application/json">';
    const start = html.indexOf(marker);
    if (start === -1) throw new Error('Ensure the Spotify playlist is public.');
    const end = html.indexOf('</script>', start + marker.length);
    if (end === -1) throw new Error('Could not parse playlist data.');
    const parsed = JSON.parse(html.slice(start + marker.length, end));
    const entity =
      parsed?.props?.pageProps?.state?.data?.entity ||
      parsed?.props?.pageProps?.state?.data?.playlist ||
      null;
    if (!entity || !Array.isArray(entity.trackList) || !entity.trackList.length) {
      throw new Error('No tracks found in that Spotify playlist.');
    }
    const cover = entity.coverArt?.sources?.[0]?.url || '/munkify.png';
    const tracks = [];
    entity.trackList.forEach((entry, idx) => {
      const exp = Boolean(entry.isExplicit);
      const title = String(entry.title || '').trim();
      const artist = String(entry.subtitle || 'Unknown Artist').replace(/\u00a0/g, ' ').trim();
      if (!title) return;
      if (explicitFilterOn && (exp || C.EXPLICIT_RE.test(title))) return;
      tracks.push(
        C.normalizeTrack({
          id: `sp-${playlistId}-${idx}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          title,
          artist,
          album: entity.name || 'Spotify Import',
          artwork: cover,
          duration: Number(entry.duration) > 0 ? Math.round(Number(entry.duration) / 1000) : 0,
          explicit: exp
        })
      );
    });
    if (!tracks.length) throw new Error('No playable tracks matched your filter.');
    return {
      id: `pl-sp-${Date.now()}`,
      name: String(entity.name || 'Spotify Playlist').trim(),
      subtitle: 'Imported from Spotify',
      tracks
    };
  }

  function renderShelf(host, title, cards) {
    const sec = document.createElement('section');
    sec.className = 'sp-shelf';
    sec.innerHTML = `<div class="sp-section-head"><h2>${C.esc(title)}</h2></div><div class="sp-hscroll"></div>`;
    const row = sec.querySelector('.sp-hscroll');
    cards.forEach((c) => {
      const el = document.createElement('div');
      el.className = 'sp-card';
      el.innerHTML = `
        <div class="sp-card-art ${c.circle ? 'is-circle' : ''}">
          <img src="${C.esc(c.art)}" alt="" loading="lazy" />
        </div>
        <div class="sp-card-title">${C.esc(c.title)}</div>
        <div class="sp-card-sub">${C.esc(c.sub)}</div>
      `;
      el.onclick = c.fn;
      row.appendChild(el);
    });
    host.appendChild(sec);
  }

  function emptyStateMarkup(title, sub) {
    return `
      <div class="sp-empty-card">
        <strong>${C.esc(title)}</strong>
        <p>${C.esc(sub)}</p>
        <div class="sp-empty-actions">
          <button type="button" class="sp-btn-outline" data-emp-import>Import Spotify</button>
          <button type="button" class="sp-btn-inverted" data-emp-create>New Playlist</button>
        </div>
      </div>
    `;
  }

  window.__MunkifyMobileViews = {
    importSpotifyPlaylist,
    renderShelf,
    emptyStateMarkup
  };
})();
