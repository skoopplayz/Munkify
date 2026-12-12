(() => {
  'use strict';

  const C = window.__MunkifyMobileCore;
  const V = window.__MunkifyMobileViews;

  function renderHomeView(ctx) {
    const {
      homeFilter,
      likedTracks,
      playlists,
      trending,
      recommended,
      artists,
      recent,
      onPlay,
      onOpenCollection,
      onOpenArtist,
      onEmptyBind
    } = ctx;

    const quick = [];
    if (likedTracks.length && (homeFilter === 'all' || homeFilter === 'liked')) {
      quick.push({
        label: 'Liked Songs',
        art: likedTracks[0].artworkUrl100,
        fn: () => onOpenCollection('collection-liked')
      });
    }
    if (homeFilter === 'all' || homeFilter === 'playlists') {
      playlists.slice(0, 4).forEach((p) => {
        quick.push({
          label: p.name,
          art: p.tracks?.[0]?.artworkUrl100 || '/munkify.png',
          fn: () => onOpenCollection(p.id)
        });
      });
    }
    if (homeFilter === 'all' || homeFilter === 'music') {
      [...recent, ...trending].forEach((t) => {
        if (quick.length < 6 && !quick.some((q) => q.label === t.trackName)) {
          quick.push({
            label: t.trackName,
            art: t.artworkUrl100,
            fn: () => onPlay(t, trending, 'Quick Picks')
          });
        }
      });
    }

    const qg = document.querySelector('#homeQuickGrid');
    qg.innerHTML = '';
    quick.slice(0, 6).forEach((q) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-quick-tile';
      b.innerHTML = `<img src="${C.esc(q.art)}" alt="" /><span>${C.esc(q.label)}</span>`;
      b.onclick = q.fn;
      qg.appendChild(b);
    });

    const host = document.querySelector('#homeShelvesContainer');
    host.innerHTML = '';

    if (homeFilter === 'playlists') {
      if (!playlists.length) {
        host.innerHTML = V.emptyStateMarkup(
          'No playlists yet',
          'Create a playlist or paste a Spotify link.'
        );
        onEmptyBind(host);
      } else {
        V.renderShelf(
          host,
          'Your Playlists',
          playlists.map((p) => ({
            title: p.name,
            sub: `${p.tracks.length} songs`,
            art: p.tracks?.[0]?.artworkUrl100 || '/munkify.png',
            fn: () => onOpenCollection(p.id)
          }))
        );
      }
      return;
    }

    if (recent.length) {
      V.renderShelf(
        host,
        'Jump back in',
        recent.slice(0, 8).map((t) => ({
          title: t.trackName,
          sub: t.artistName,
          art: t.artworkUrl100,
          fn: () => onPlay(t, recent, 'Recently Played')
        }))
      );
    }
    if (trending.length) {
      V.renderShelf(
        host,
        'Trending now',
        trending.slice(0, 10).map((t) => ({
          title: t.trackName,
          sub: t.artistName,
          art: t.artworkUrl100,
          fn: () => onPlay(t, trending, 'Trending')
        }))
      );
    }
    if (artists.length) {
      V.renderShelf(
        host,
        'Popular artists',
        artists.slice(0, 10).map((a) => ({
          title: a.name,
          sub: 'Artist',
          art: a.artwork,
          circle: true,
          fn: () => onOpenArtist(a.name, a.artwork)
        }))
      );
    }
    if (recommended.length) {
      V.renderShelf(
        host,
        'Made for you',
        recommended.slice(0, 10).map((t) => ({
          title: t.trackName,
          sub: t.artistName,
          art: t.artworkUrl100,
          fn: () => onPlay(t, recommended, 'Made for You')
        }))
      );
    }
  }

  function renderBrowseGrid(trending, onPickCategory) {
    const grid = document.querySelector('#mBrowseGrid');
    grid.innerHTML = '';
    C.BROWSE_CATS.forEach((cat, i) => {
      const thumb =
        (trending[i % Math.max(1, trending.length)] || {}).artworkUrl100 || '/munkify.png';
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sp-browse-tile';
      b.style.background = cat.color;
      b.innerHTML = `<span>${C.esc(cat.label)}</span><img src="${C.esc(thumb)}" alt="" class="sp-browse-thumb" />`;
      b.onclick = () => onPickCategory(cat);
      grid.appendChild(b);
    });
  }

  window.__MunkifyMobileScreens = { renderHomeView, renderBrowseGrid };
})();
