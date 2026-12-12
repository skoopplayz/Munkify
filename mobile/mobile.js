(() => {
  'use strict';

  const C = window.__MunkifyMobileCore;
  const V = window.__MunkifyMobileViews;
  const S = window.__MunkifyMobileScreens;
  const G = window.__MunkifyMobileGestures;
  const A = window.__MunkifyMobileActions;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const state = {
    tab: 'home',
    prevTab: 'home',
    homeFilter: 'all',
    libFilter: 'all',
    libSort: 'recents',
    libGrid: false,
    collectionId: null,
    contextLabel: 'Munkify',
    shuffle: false,
    scrubbing: false,
    settings: Object.assign(
      { cleanOnly: true, autoLoop: false, defaultVolume: 85, darkMode: true, stageTheme: 'charcoal' },
      C.readJSON('munkify_settings', {})
    ),
    liked: C.readJSON('likedTracks', []),
    playlists: C.readJSON('munkify_playlists', []),
    recentSearches: C.readJSON('munkify_recent_searches', []),
    trending: [],
    recommended: [],
    artists: []
  };

  let engine = null;
  let actions = null;
  let deferredPrompt = null;

  const isExplicit = (t) =>
    !t ||
    t.trackExplicitness === 'explicit' ||
    t.collectionExplicitness === 'explicit' ||
    Boolean(t.explicit) ||
    C.EXPLICIT_RE.test(`${t.trackName || ''} ${t.artistName || ''}`);

  const allowTrack = (t) => Boolean(t && (!state.settings.cleanOnly || !isExplicit(t)));
  const isLiked = (id) => state.liked.some((t) => t.id === id);

  function saveState() {
    try {
      localStorage.setItem('munkify_settings', JSON.stringify(state.settings));
      localStorage.setItem('likedTracks', JSON.stringify(state.liked));
      localStorage.setItem('munkify_playlists', JSON.stringify(state.playlists));
      localStorage.setItem('munkify_recent_searches', JSON.stringify(state.recentSearches));
    } catch {}
  }

  function applyTheme() {
    document.body.classList.toggle('dark-mode', Boolean(state.settings.darkMode));
    document.body.dataset.stage = state.settings.stageTheme || 'charcoal';
    $('#mFilterBadge').textContent = state.settings.cleanOnly ? 'Clean' : 'All Tracks';
    $('#mSettingCleanOnly').checked = Boolean(state.settings.cleanOnly);
    $('#mSettingAutoLoop').checked = Boolean(state.settings.autoLoop);
    $('#mSettingDarkMode').checked = Boolean(state.settings.darkMode);
    $('#mSettingStageTheme').value = state.settings.stageTheme || 'charcoal';
    const vol = Number(state.settings.defaultVolume ?? 85);
    $('#mSettingVolume').value = vol;
    $('#mSettingVolLabel').textContent = `${vol}%`;
    if (engine && engine.audio) engine.audio.loop = Boolean(state.settings.autoLoop);
    $('#mNpRepeatBtn').classList.toggle('is-active', Boolean(state.settings.autoLoop));
    $('#mNpShuffleBtn').classList.toggle('is-active', Boolean(state.shuffle));
  }

  function setTab(tab) {
    if (tab !== state.tab && ['home', 'search', 'library', 'settings'].includes(state.tab)) {
      state.prevTab = state.tab;
    }
    state.tab = tab;
    $$('.sp-view').forEach((v) => {
      const on = v.dataset.tab === tab;
      v.hidden = !on;
      v.classList.toggle('active', on);
    });
    $$('.sp-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    $('#spScroll').scrollTop = 0;
    if (tab === 'home') renderHome();
    if (tab === 'library') renderLibrary();
    if (window.lucide) window.lucide.createIcons();
  }

  function bindEmpty(host) {
    const imp = host.querySelector('[data-emp-import]');
    const cre = host.querySelector('[data-emp-create]');
    if (imp) imp.onclick = () => actions.openSpotifyImportSheet();
    if (cre) cre.onclick = () => actions.openCreatePlaylistSheet();
  }

  function renderTrackRows(host, list, label) {
    host.innerHTML = '';
    const items = list.filter(allowTrack);
    if (!items.length) {
      host.innerHTML = '<p class="sp-muted-note">No tracks match the current filter.</p>';
      return;
    }
    items.forEach((t, i) => {
      const row = document.createElement('div');
      row.className = 'sp-track-row';
      row.innerHTML = `
        <img class="sp-track-art" src="${C.esc(t.artworkUrl100)}" alt="" loading="lazy" />
        <div class="sp-track-meta">
          <strong class="sp-track-title">${C.esc(t.trackName)}</strong>
          <span class="sp-track-sub">${C.esc(t.artistName)}</span>
        </div>
        <button type="button" class="sp-icon-plain" data-more aria-label="Options"><i data-lucide="more-vertical"></i></button>
      `;
      row.onclick = (e) => {
        if (e.target.closest('[data-more]')) {
          actions.openTrackMenu(t);
          return;
        }
        playTrack(t, items, label || 'Munkify', i);
      };
      host.appendChild(row);
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function playTrack(track, queue, label, idx) {
    if (!engine || !track) return;
    const list = (queue && queue.length ? queue : [track]).filter(allowTrack);
    if (!list.length) return;
    const startIdx =
      typeof idx === 'number' && idx >= 0 && idx < list.length
        ? idx
        : Math.max(0, list.findIndex((x) => x.id === track.id));
    state.contextLabel = label || 'Munkify';
    engine.setQueue(list, startIdx, true);
    syncPlayer(engine.getState());
  }

  function renderHome() {
    S.renderHomeView({
      homeFilter: state.homeFilter,
      likedTracks: state.liked.filter(allowTrack),
      playlists: state.playlists,
      trending: state.trending.filter(allowTrack),
      recommended: state.recommended.filter(allowTrack),
      artists: state.artists,
      recent: (engine ? engine.recent() : []).map(C.normalizeTrack).filter(allowTrack),
      onPlay: (t, q, label) => playTrack(t, q, label),
      onOpenCollection: openCollection,
      onOpenArtist: openArtist,
      onEmptyBind: bindEmpty
    });
    if (window.lucide) window.lucide.createIcons();
  }

  function renderLibrary() {
    const q = ($('#mLibFilterInput').value || '').trim().toLowerCase();
    const host = $('#mLibraryBody');
    const items = [];
    if (state.liked.length && (state.libFilter === 'all' || state.libFilter === 'liked')) {
      items.push({ title: 'Liked Songs', sub: `Playlist · ${state.liked.length} songs`, art: state.liked[0].artworkUrl100, fn: () => openCollection('collection-liked') });
    }
    if (state.libFilter === 'all' || state.libFilter === 'playlists') {
      state.playlists.forEach((p) => items.push({ title: p.name, sub: `Playlist · ${p.tracks.length} songs`, art: p.tracks?.[0]?.artworkUrl100 || '/munkify.png', fn: () => openCollection(p.id) }));
    }
    if (state.libFilter === 'artists') {
      state.artists.forEach((a) => items.push({ title: a.name, sub: 'Artist', art: a.artwork, circle: true, fn: () => openArtist(a.name, a.artwork) }));
    }
    const filtered = items.filter((x) => !q || x.title.toLowerCase().includes(q));
    if (state.libSort === 'az') filtered.sort((a, b) => a.title.localeCompare(b.title));
    if (!filtered.length) {
      host.innerHTML = V.emptyStateMarkup('Your library is empty', 'Create a playlist or import a Spotify playlist link.');
      bindEmpty(host);
      return;
    }
    host.className = state.libGrid ? 'sp-lib-grid' : 'sp-track-list';
    host.innerHTML = '';
    filtered.forEach((it) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = state.libGrid ? 'sp-card' : 'sp-track-row';
      el.innerHTML = `<img class="sp-track-art ${it.circle ? 'is-circle' : ''}" src="${C.esc(it.art)}" alt="" /><div class="sp-track-meta"><strong class="sp-track-title">${C.esc(it.title)}</strong><span class="sp-track-sub">${C.esc(it.sub)}</span></div>`;
      el.onclick = it.fn;
      host.appendChild(el);
    });
  }

  function openCollection(id) {
    state.collectionId = id;
    const isL = id === 'collection-liked';
    const pl = isL ? { name: 'Liked Songs', tracks: state.liked } : state.playlists.find((p) => p.id === id);
    if (!pl) return setTab('library');
    $('#mCollectionKicker').textContent = isL ? 'LIKED SONGS' : 'PLAYLIST';
    $('#mCollectionHero').innerHTML = `<img src="${C.esc(pl.tracks?.[0]?.artworkUrl100 || '/munkify.png')}" alt="" /><h2>${C.esc(pl.name)}</h2><p>${pl.tracks.length} songs</p>`;
    $('#mCollectionControls').innerHTML = `<button type="button" class="sp-btn-inverted" id="mColPlayAll">Play</button>`;
    $('#mColPlayAll').onclick = () => pl.tracks[0] && playTrack(pl.tracks[0], pl.tracks, pl.name, 0);
    renderTrackRows($('#mCollectionTracks'), pl.tracks, pl.name);
    setTab('collection');
  }

  async function openArtist(name, art) {
    $('#mArtistHero').innerHTML = `<img src="${C.esc(art || '/munkify.png')}" alt="" /><h2>${C.esc(name)}</h2><span>Artist</span>`;
    setTab('artist');
    try {
      const exp = state.settings.cleanOnly ? 'No' : 'Yes';
      const res = await fetch(`${C.SEARCH_EP}${encodeURIComponent(name)}&entity=song&explicit=${exp}&limit=20`);
      const data = await res.json();
      const tracks = (data.results || []).map(C.normalizeTrack).filter(allowTrack);
      renderTrackRows($('#mArtistTracks'), tracks, name);
      $('#mArtistReleases').innerHTML = tracks.slice(0, 6).map((t) => `<div class="sp-card"><div class="sp-card-art"><img src="${C.esc(t.artworkUrl100)}" alt="" /></div><div class="sp-card-title">${C.esc(t.collectionName)}</div></div>`).join('');
    } catch {}
  }

  async function runSearch(query) {
    const q = String(query || '').trim();
    $('#mSearchClear').style.display = q ? 'inline-flex' : 'none';
    $('#mBrowseWrap').style.display = q ? 'none' : 'block';
    $('#mSearchResultsWrap').style.display = q ? 'block' : 'none';
    if (!q) return;
    $('#mSearchResultsTitle').textContent = `Results for "${q}"`;
    try {
      const exp = state.settings.cleanOnly ? 'No' : 'Yes';
      const res = await fetch(`${C.SEARCH_EP}${encodeURIComponent(q)}&entity=song&explicit=${exp}&limit=25`);
      const data = await res.json();
      renderTrackRows($('#mSearchResultsList'), (data.results || []).map(C.normalizeTrack), `Search: ${q}`);
      state.recentSearches = [q, ...state.recentSearches.filter((x) => x !== q)].slice(0, 6);
      saveState();
    } catch {}
  }

  function syncPlayer(snapshot) {
    if (!engine) return;
    const st = snapshot || engine.getState();
    const t = st.track ? C.normalizeTrack(st.track) : null;
    $('#mMiniPlayer').style.display = t ? 'block' : 'none';
    if (!t) return;
    $('#mMiniArt').src = t.artworkUrl100;
    $('#mMiniTitle').textContent = t.trackName;
    $('#mMiniArtist').textContent = t.artistName;
    $('#mNpArtImg').src = t.artworkUrl100;
    $('#mNpTitle').textContent = t.trackName;
    $('#mNpArtistBtn').textContent = t.artistName;
    $('#mNpContextLabel').textContent = state.contextLabel;
    const liked = isLiked(t.id);
    $('#mMiniLikeBtn').classList.toggle('is-liked', liked);
    $('#mNpLikeBtn').classList.toggle('is-liked', liked);
    const playIcon = st.playing ? 'pause' : 'play';
    $('#mMiniPlayBtn').innerHTML = `<i data-lucide="${playIcon}"></i>`;
    $('#mNpPlayBtn').innerHTML = `<i data-lucide="${playIcon}"></i>`;
    const cur = Number(st.time) || 0;
    const dur = Number(st.duration) || 0;
    const pct = dur > 0 ? Math.min(100, (cur / dur) * 100) : 0;
    $('#mMiniProgressFill').style.width = `${pct}%`;
    if (!state.scrubbing) {
      $('#mNpScrub').value = Math.round(pct * 10);
      $('#mNpScrub').style.setProperty('--pct', `${pct}%`);
      $('#mNpCurrentTime').textContent = C.fmtTime(cur);
      $('#mNpDuration').textContent = C.fmtTime(dur);
    }
    if (window.lucide) window.lucide.createIcons();
  }

  function toggleLike(track) {
    if (!track) return;
    state.liked = isLiked(track.id) ? state.liked.filter((x) => x.id !== track.id) : [track, ...state.liked];
    saveState();
    syncPlayer();
  }

  async function loadFeeds() {
    try {
      const res = await fetch('https://itunes.apple.com/us/rss/topsongs/limit=40/explicit=false/json');
      const data = await res.json();
      const tracks = (data.feed?.entry || [])
        .map((entry) => {
          const images = entry['im:image'] || [];
          const art = (images[2] && images[2].label) || (images[images.length - 1] && images[images.length - 1].label) || '/munkify.png';
          return C.normalizeTrack({
            id: entry.id?.attributes?.['im:id'] || '',
            title: entry['im:name']?.label || 'Untitled',
            artist: entry['im:artist']?.label || 'Unknown Artist',
            album: entry['im:collection']?.['im:name']?.label || 'Single',
            artwork: art,
            trackExplicitness: 'notExplicit'
          });
        })
        .filter(Boolean);
      state.trending = tracks.slice(0, 12);
      state.recommended = tracks.slice(12, 24);
      const seen = new Set();
      state.artists = tracks
        .filter((t) => {
          const base = t.artistName.split(',')[0].split('&')[0].trim();
          return base && !seen.has(base) && seen.add(base);
        })
        .map((t) => ({ name: t.artistName.split(',')[0].split('&')[0].trim(), artwork: t.artworkUrl100 }));
      S.renderBrowseGrid(state.trending, (cat) => {
        $('#mSearchInput').value = cat.query;
        runSearch(cat.query);
      });
      renderHome();
    } catch {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    engine = window.__createMusicEngine ? window.__createMusicEngine() : null;
    actions = A.createActions({
      isCleanOnly: () => state.settings.cleanOnly,
      isLiked,
      toggleLike,
      getPlaylists: () => state.playlists,
      createPlaylist: (name) => {
        const pl = { id: `pl-${Date.now()}`, name, tracks: [] };
        state.playlists.unshift(pl);
        saveState();
        return pl;
      },
      addImportedPlaylist: (pl) => {
        state.playlists.unshift(pl);
        saveState();
      },
      addTrackToPlaylist: (id, track) => {
        const pl = state.playlists.find((p) => p.id === id);
        if (pl && !pl.tracks.some((x) => x.id === track.id)) pl.tracks.push(track);
        saveState();
      },
      openCollection,
      openArtist,
      closeNowPlaying: () => $('#mNowPlaying').classList.remove('open'),
      getQueue: () => (engine ? engine.getState().queue || [] : []).map(C.normalizeTrack).filter(Boolean),
      getQueueIndex: () => (engine ? engine.getState().index || 0 : 0),
      playQueueIndex: (i) => engine && engine.playAt(i)
    });

    G.bindPlayerGestures({
      engine,
      onOpenNp: () => $('#mNowPlaying').classList.add('open'),
      onCloseNp: () => $('#mNowPlaying').classList.remove('open'),
      onScrubState: (v) => { state.scrubbing = v; }
    });

    $$('.sp-tab').forEach((b) => (b.onclick = () => setTab(b.dataset.tab)));
    $$('[data-home-filter]').forEach((b) => (b.onclick = () => {
      $$('[data-home-filter]').forEach((x) => x.classList.toggle('active', x === b));
      state.homeFilter = b.dataset.homeFilter;
      renderHome();
    }));
    $$('[data-lib-filter]').forEach((b) => (b.onclick = () => {
      $$('[data-lib-filter]').forEach((x) => x.classList.toggle('active', x === b));
      state.libFilter = b.dataset.libFilter;
      renderLibrary();
    }));

    $('#homeSettingsBtn').onclick = () => setTab('settings');
    $('#libSettingsBtn').onclick = () => setTab('settings');
    $('#mSettingsBackBtn').onclick = () => setTab(state.prevTab);
    $('#mCollectionBackBtn').onclick = () => setTab(state.prevTab);
    $('#mArtistBackBtn').onclick = () => setTab(state.prevTab);
    $('#mLibCreateMenuBtn').onclick = () => actions.openCreateMenu();
    $('#mLibSearchToggle').onclick = () => {
      const box = $('#mLibFilterBox');
      box.style.display = box.style.display === 'none' ? 'flex' : 'none';
    };
    $('#mLibFilterInput').oninput = renderLibrary;
    $('#mLibSortBtn').onclick = () => {
      state.libSort = state.libSort === 'recents' ? 'az' : 'recents';
      $('#mLibSortLabel').textContent = state.libSort === 'recents' ? 'Recents' : 'A–Z';
      renderLibrary();
    };
    $('#mLibLayoutBtn').onclick = () => {
      state.libGrid = !state.libGrid;
      renderLibrary();
    };
    let sTimer = null;
    $('#mSearchInput').oninput = (e) => {
      clearTimeout(sTimer);
      sTimer = setTimeout(() => runSearch(e.target.value), 260);
    };
    $('#mSearchClear').onclick = () => {
      $('#mSearchInput').value = '';
      runSearch('');
    };
    $('#mMiniPlayBtn').onclick = () => engine && engine.toggle();
    $('#mNpPlayBtn').onclick = () => engine && engine.toggle();
    $('#mNpNextBtn').onclick = () => engine && engine.next();
    $('#mNpPrevBtn').onclick = () => engine && engine.prev();
    $('#mNpShuffleBtn').onclick = () => {
      state.shuffle = !state.shuffle;
      $('#mNpShuffleBtn').classList.toggle('is-active', state.shuffle);
    };
    $('#mNpRepeatBtn').onclick = () => {
      state.settings.autoLoop = !state.settings.autoLoop;
      saveState();
      applyTheme();
    };
    $('#mMiniLikeBtn').onclick = () => engine && toggleLike(C.normalizeTrack(engine.getState().track));
    $('#mNpLikeBtn').onclick = () => engine && toggleLike(C.normalizeTrack(engine.getState().track));
    $('#mNpMoreBtn').onclick = () => engine && actions.openTrackMenu(C.normalizeTrack(engine.getState().track));
    $('#mNpAddPlBtn').onclick = () => engine && actions.openAddToPlaylist(C.normalizeTrack(engine.getState().track));
    $('#mNpQueueBtn').onclick = () => actions.openQueueSheet();
    $('#mSettingCleanOnly').onchange = (e) => { state.settings.cleanOnly = e.target.checked; saveState(); applyTheme(); renderHome(); };
    $('#mSettingAutoLoop').onchange = (e) => { state.settings.autoLoop = e.target.checked; saveState(); applyTheme(); };
    $('#mSettingDarkMode').onchange = (e) => { state.settings.darkMode = e.target.checked; saveState(); applyTheme(); };
    $('#mSettingStageTheme').onchange = (e) => { state.settings.stageTheme = e.target.value; saveState(); applyTheme(); };
    $('#mSettingVolume').oninput = (e) => {
      state.settings.defaultVolume = Number(e.target.value);
      $('#mSettingVolLabel').textContent = `${e.target.value}%`;
      if (engine) engine.setVolume(Number(e.target.value) / 100, true);
      saveState();
    };
    $('#mSwitchDesktopBtn').onclick = () => {
      localStorage.setItem('munkify_force_desktop', '1');
      window.location.href = '/?desktop=1';
    };
    $('#mExportCacheBtn').onclick = () => {
      const data = {};
      C.CACHE_KEYS.forEach((k) => { const v = localStorage.getItem(k); if (v !== null) data[k] = v; });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'Munkify', data }, null, 2)], { type: 'application/json' }));
      a.download = 'munkify-backup.json';
      a.click();
    };
    $('#mImportCacheBtn').onclick = () => $('#mImportCacheInput').click();
    $('#mImportCacheInput').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        Object.entries(parsed.data || parsed).forEach(([k, v]) => C.CACHE_KEYS.includes(k) && localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)));
        window.location.reload();
      } catch {}
    };
    $('#mResetAllBtn').onclick = () => {
      C.CACHE_KEYS.forEach((k) => localStorage.removeItem(k));
      window.location.reload();
    };

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (localStorage.getItem('munkify_install_dismissed') !== '1') $('#mInstallBanner').style.display = 'flex';
    });
    $('#mInstallBtn').onclick = async () => {
      if (deferredPrompt) { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; }
      $('#mInstallBanner').style.display = 'none';
    };
    $('#mInstallDismiss').onclick = () => {
      localStorage.setItem('munkify_install_dismissed', '1');
      $('#mInstallBanner').style.display = 'none';
    };

    if (engine && engine.on) {
      engine.on((type, snapshot) => {
        syncPlayer(snapshot);
        if (type === 'playing' && state.tab === 'home') renderHome();
      });
    }
    applyTheme();
    syncPlayer();
    loadFeeds();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
})();
