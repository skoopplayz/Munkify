// ==========================================
// Munkify - Finalized App Controller
// ==========================================

const SEARCH_EP = 'https://itunes.apple.com/search?term=';

const DEFAULT_SIDEBAR_WIDTH = 276;
const MIN_SIDEBAR_WIDTH = 230;
const MAX_SIDEBAR_WIDTH = 440;

// DOM Elements
const sidebar = document.querySelector('#sidebar');
const sidebarResizer = document.querySelector('#sidebarResizer');
const sidebarToggleBtn = document.querySelector('#sidebarToggleBtn');
const collapseSidebarBtn = document.querySelector('#collapseSidebarBtn');
const brandLogoHome = document.querySelector('#brandLogoHome');
const searchInput = document.querySelector('#searchInput');
const searchResults = document.querySelector('#searchResults');
const searchClearBtn = document.querySelector('#searchClearBtn');
const searchIcon = document.querySelector('#searchIcon');

const trendingGrid = document.querySelector('#trendingGrid');
const artistsGrid = document.querySelector('#artistsGrid');
const recommendedGrid = document.querySelector('#recommendedGrid');
const recentList = document.querySelector('#recentList');

// Artist Page DOM
const backFromArtistBtn = document.querySelector('#backFromArtistBtn');
const artistHeroContainer = document.querySelector('#artistHeroContainer');
const artistTracksList = document.querySelector('#artistTracksList');
const artistAlbumsGrid = document.querySelector('#artistAlbumsGrid');

// Views DOM
const searchPageHeading = document.querySelector('#searchPageHeading');
const searchFullList = document.querySelector('#searchFullList');
const likedList = document.querySelector('#likedList');
const libraryList = document.querySelector('#libraryList');
const libraryPlaylistDetail = document.querySelector('#libraryPlaylistDetail');
const playlistsGrid = document.querySelector('#playlistsGrid');
const playlistDetailContainer = document.querySelector('#playlistDetailContainer');

// Settings DOM
const settingAutoLoop = document.querySelector('#settingAutoLoop');
const settingDefaultVolume = document.querySelector('#settingDefaultVolume');
const settingVolumeValue = document.querySelector('#settingVolumeValue');
const settingDarkMode = document.querySelector('#settingDarkMode');
const settingStageTheme = document.querySelector('#settingStageTheme');
const settingShowAlbums = document.querySelector('#settingShowAlbums');
const settingsClearRecentBtn = document.querySelector('#settingsClearRecentBtn');
const settingsResetAllBtn = document.querySelector('#settingsResetAllBtn');
const backFromSettingsBtn = document.querySelector('#backFromSettingsBtn');

// Player DOM
const trackTitleEl = document.querySelector('#trackTitle');
const artistNameEl = document.querySelector('#artistName');
const albumNameEl = document.querySelector('#albumName');
const albumCoverEl = document.querySelector('#albumCover');
const musicIconEl = document.querySelector('#musicIcon');
const playPauseBtn = document.querySelector('#playPauseBtn');
const prevBtn = document.querySelector('#prevBtn');
const nextBtn = document.querySelector('#nextBtn');
const volumeBtn = document.querySelector('#volumeBtn');
const volumeSlider = document.querySelector('#volumeSlider');
const loopToggle = document.querySelector('#loopToggle');
const queueBtn = document.querySelector('#queueBtn');
const queueModal = document.querySelector('#queueModal');
const queueTrackList = document.querySelector('#queueTrackList');
const closeQueueBtn = document.querySelector('#closeQueueBtn');
const seekBar = document.querySelector('#seekbar');
const progressBar = document.querySelector('#progress');
const currentTimeSpan = document.querySelector('#currentTime');
const expandedAlbumCover = document.querySelector('#expandedAlbumCover');
const expandedTrackTitle = document.querySelector('#expandedTrackTitle');
const expandedArtistName = document.querySelector('#expandedArtistName');
const expandedAlbumName = document.querySelector('#expandedAlbumName');
const expandedPlayPauseBtn = document.querySelector('#expandedPlayPauseBtn');
const expandedProgressBar = document.querySelector('#expandedProgress');
const expandedCurrentTime = document.querySelector('#expandedCurrentTime');
const expandedDuration = document.querySelector('#expandedDuration');
const expandedSeekBar = document.querySelector('#expandedSeekbar');
const expandedVolumeBtn = document.querySelector('#expandedVolumeBtn');
const expandedVolumeSlider = document.querySelector('#expandedVolumeSlider');
const expandedLoopToggle = document.querySelector('#expandedLoopToggle');
const nowPlayingView = document.querySelector('#nowPlayingView');

// Auth DOM
const authSignedOut = document.querySelector('#authSignedOut');
const authSignedIn = document.querySelector('#authSignedIn');
const profileSetupBtn = document.querySelector('#profileSetupBtn');
const oauthModal = document.querySelector('#oauthModal');
const closeOauthModal = document.querySelector('#closeOauthModal');
const quickAuthForm = document.querySelector('#quickAuthForm');
const authNameInput = document.querySelector('#authNameInput');
const authEmailInput = document.querySelector('#authEmailInput');
const userAvatarEl = document.querySelector('#userAvatar');
const userNameDisplay = document.querySelector('#userNameDisplay');
const userEmailDisplay = document.querySelector('#userEmailDisplay');
const signOutBtn = document.querySelector('#signOutBtn');
const playlistPickerModal = document.querySelector('#playlistPickerModal');
const playlistPickerList = document.querySelector('#playlistPickerList');
const playlistPickerStatus = document.querySelector('#playlistPickerStatus');
const newPlaylistForm = document.querySelector('#newPlaylistForm');
const newPlaylistName = document.querySelector('#newPlaylistName');
const closePlaylistPickerBtn = document.querySelector('#closePlaylistPickerBtn');

// Engine & State
const engine = typeof window.__createMusicEngine === 'function' ? window.__createMusicEngine() : null;

let isDragging = false;
let activeSeekTarget = null;
let isResizingSidebar = false;
let searchTimeout = null;
let currentView = 'catalog';
let activePlaylistId = null;
let pendingPlaylistTrack = null;

let trendingTracks = [];
let recommendedTracks = [];
let popularArtists = [];
let activeQueue = [];
let currentTrackObj = null;

let savedSidebarWidth = Number(localStorage.getItem('munkify_sidebar_width')) || DEFAULT_SIDEBAR_WIDTH;

const defaultSettings = {
  autoLoop: false,
  defaultVolume: 85,
  darkMode: false,
  stageTheme: 'charcoal',
  showAlbums: true
};

let settings = {
  ...defaultSettings,
  ...(JSON.parse(localStorage.getItem('munkify_settings')) || {})
};
let isLooping = Boolean(settings.autoLoop);

let currentUser = JSON.parse(localStorage.getItem('munkify_user')) || null;
let likedTracks = JSON.parse(localStorage.getItem('likedTracks')) || [];
let playlists = JSON.parse(localStorage.getItem('munkify_playlists') || '[]');

// ==========================================
// Strict Non-Explicit Music Filter
// ==========================================
const EXPLICIT_REGEX = /\b(explicit|uncensored|dirty version|nsfw)\b/i;

function isCleanTrack(item) {
  if (!item) return false;
  if (item.explicit === true) return false;
  if (item.trackExplicitness && item.trackExplicitness.toLowerCase() === 'explicit') return false;
  if (item.collectionExplicitness && item.collectionExplicitness.toLowerCase() === 'explicit') return false;
  const title = item.trackName || item.title || '';
  const album = item.collectionName || item.album || '';
  if (EXPLICIT_REGEX.test(`${title} ${album}`)) return false;
  return true;
}

function filterCleanTracks(list) {
  return (list || []).filter(isCleanTrack);
}

function normalizeTrack(raw) {
  if (!raw) return null;
  const title = raw.title || raw.trackName || 'Untitled';
  const artist =
    typeof raw.artist === 'string'
      ? raw.artist
      : (raw.artist && raw.artist.name) || raw.artistName || 'Unknown Artist';
  const album =
    typeof raw.album === 'string'
      ? raw.album
      : (raw.album && raw.album.title) || raw.collectionName || 'Single';
  const rawArt = raw.artwork || raw.artworkUrl100 || '';
  const hiResArt = rawArt.includes('100x100') ? rawArt.replace('100x100', '400x400') : rawArt;
  const proxiedArt =
    hiResArt && typeof window.__musicArtURL === 'function' && /^https?:\/\//i.test(hiResArt)
      ? window.__musicArtURL(hiResArt)
      : hiResArt || '/munkify.png';

  const trackId =
    raw.id ||
    raw.trackId ||
    `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${artist.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const durationSec =
    Number(raw.duration) ||
    (Number(raw.trackTimeMillis) > 0 ? Math.round(Number(raw.trackTimeMillis) / 1000) : 0);

  return {
    id: String(trackId),
    source: raw.source || 'ytm',
    title,
    artist,
    album,
    artwork: hiResArt || '/munkify.png',
    duration: durationSec,
    isrc: raw.isrc || '',
    trackName: title,
    artistName: artist,
    collectionName: album,
    artworkUrl100: proxiedArt || '/munkify.png',
    explicit: Boolean(raw.explicit),
    trackExplicitness: raw.explicit ? 'explicit' : (raw.trackExplicitness || 'notExplicit'),
    collectionExplicitness: raw.collectionExplicitness || 'notExplicit'
  };
}

// ==========================================
// Lucide Icons
// ==========================================
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function disableImageDragging(root = document) {
  if (root instanceof HTMLImageElement) root.draggable = false;
  root.querySelectorAll?.('img').forEach((image) => {
    image.draggable = false;
  });
}

disableImageDragging();
new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node instanceof Element) disableImageDragging(node);
    });
  });
}).observe(document.body, { childList: true, subtree: true });

// ==========================================
// Sidebar Resize
// ==========================================
function applySidebarWidth(px) {
  const clamped = Math.max(MIN_SIDEBAR_WIDTH, Math.min(MAX_SIDEBAR_WIDTH, Math.round(px)));
  savedSidebarWidth = clamped;
  document.documentElement.style.setProperty('--sidebar-width', `${clamped}px`);
  localStorage.setItem('munkify_sidebar_width', String(clamped));
}

sidebarResizer?.addEventListener('mousedown', (e) => {
  if (window.innerWidth <= 900 || sidebar.classList.contains('collapsed')) return;
  e.preventDefault();
  isResizingSidebar = true;
  document.body.classList.add('is-resizing-sidebar');
});

sidebarResizer?.addEventListener('dblclick', () => applySidebarWidth(DEFAULT_SIDEBAR_WIDTH));

document.addEventListener('mousemove', (e) => {
  if (!isResizingSidebar) return;
  const shellRect = document.querySelector('.app-shell')?.getBoundingClientRect();
  const offsetLeft = shellRect ? shellRect.left + 14 : 14;
  applySidebarWidth(e.clientX - offsetLeft);
});

document.addEventListener('mouseup', () => {
  if (!isResizingSidebar) return;
  isResizingSidebar = false;
  document.body.classList.remove('is-resizing-sidebar');
});

// ==========================================
// Settings
// ==========================================
const stageThemeColors = {
  charcoal: '#262626',
  obsidian: '#161616',
  slate: '#272c35'
};

function saveSettings() {
  localStorage.setItem('munkify_settings', JSON.stringify(settings));
}

function applySettings() {
  if (settingAutoLoop) settingAutoLoop.checked = Boolean(settings.autoLoop);
  if (settingDefaultVolume) settingDefaultVolume.value = Number(settings.defaultVolume);
  if (settingVolumeValue) settingVolumeValue.textContent = `${Number(settings.defaultVolume)}%`;
  if (settingDarkMode) settingDarkMode.checked = Boolean(settings.darkMode);
  if (settingStageTheme) settingStageTheme.value = settings.stageTheme || 'charcoal';
  if (settingShowAlbums) settingShowAlbums.checked = settings.showAlbums !== false;

  const stageBg = stageThemeColors[settings.stageTheme] || '#262626';
  document.documentElement.style.setProperty('--surface-dark', stageBg);
  document.body.classList.toggle('hide-album-subtitles', settings.showAlbums === false);
  document.body.classList.toggle('dark-mode', Boolean(settings.darkMode));

  const vol = Number(settings.defaultVolume);
  volumeSlider.value = vol;
  expandedVolumeSlider.value = vol;
  if (engine) engine.setVolume(vol / 100, true);

  isLooping = Boolean(settings.autoLoop);
  updateLoopButtonUI();
}

function updateLoopButtonUI() {
  loopToggle.classList.toggle('loop-active', isLooping);
  loopToggle.innerHTML = `<i data-lucide="${isLooping ? 'repeat-1' : 'repeat-2'}"></i>`;
  expandedLoopToggle.classList.toggle('loop-active', isLooping);
  expandedLoopToggle.innerHTML = `<i data-lucide="${isLooping ? 'repeat-1' : 'repeat-2'}"></i>`;
  if (engine && engine.audio) engine.audio.loop = isLooping;
  refreshIcons();
}

settingAutoLoop?.addEventListener('change', (e) => {
  settings.autoLoop = e.target.checked;
  isLooping = e.target.checked;
  updateLoopButtonUI();
  saveSettings();
});

settingDefaultVolume?.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  settings.defaultVolume = val;
  settingVolumeValue.textContent = `${val}%`;
  volumeSlider.value = val;
  if (engine) engine.setVolume(val / 100, true);
  saveSettings();
});

settingDarkMode?.addEventListener('change', (e) => {
  settings.darkMode = e.target.checked;
  document.body.classList.toggle('dark-mode', settings.darkMode);
  saveSettings();
});

settingStageTheme?.addEventListener('change', (e) => {
  settings.stageTheme = e.target.value;
  applySettings();
  saveSettings();
});

settingShowAlbums?.addEventListener('change', (e) => {
  settings.showAlbums = e.target.checked;
  applySettings();
  saveSettings();
});

settingsClearRecentBtn?.addEventListener('click', () => {
  localStorage.removeItem('niche-music-recent');
  renderRecentlyPlayed();
});

settingsResetAllBtn?.addEventListener('click', () => {
  if (!confirm('Reset your profile, liked songs, playlists, recent tracks, and settings?')) return;
  localStorage.clear();
  currentUser = null;
  likedTracks = [];
  playlists = [];
  activePlaylistId = null;
  settings = { ...defaultSettings };
  applySidebarWidth(DEFAULT_SIDEBAR_WIDTH);
  applySettings();
  updateAuthUI();
  renderRecentlyPlayed();
  renderCatalogShelves();
});

// ==========================================
// Navigation & Views
// ==========================================
function switchView(viewName) {
  currentView = viewName;

  document.querySelectorAll('.nav-btn').forEach((btn) => {
    const isMatch = btn.dataset.view === viewName;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-current', isMatch ? 'page' : 'false');
  });

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.style.display = 'none';
    sec.classList.remove('active');
  });

  const targetView = document.querySelector(`#view-${viewName}`);
  if (targetView) {
    targetView.style.display = 'block';
    targetView.classList.add('active');
  }

  if (viewName === 'liked') renderLikedView();
  if (viewName === 'library') renderLibraryView();
  if (viewName === 'playlists') renderPlaylistsView();
  refreshIcons();
}

document.querySelectorAll('.nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

sidebarToggleBtn?.addEventListener('click', () => {
  switchView(currentView === 'settings' ? 'catalog' : 'settings');
});

backFromSettingsBtn?.addEventListener('click', () => switchView('catalog'));
backFromArtistBtn?.addEventListener('click', () => switchView('catalog'));

collapseSidebarBtn?.addEventListener('click', () => {
  const isCollapsed = sidebar.classList.toggle('collapsed');
  collapseSidebarBtn.setAttribute('aria-expanded', String(!isCollapsed));
  collapseSidebarBtn.setAttribute('title', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
  collapseSidebarBtn.setAttribute('aria-label', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
  collapseSidebarBtn.innerHTML = `<i data-lucide="${isCollapsed ? 'panel-left-open' : 'panel-left-close'}"></i>`;
  refreshIcons();
});
brandLogoHome?.addEventListener('click', () => switchView('catalog'));
queueBtn?.addEventListener('click', () => {
  renderQueue();
  queueModal.style.display = 'flex';
  queueModal.setAttribute('aria-hidden', 'false');
  refreshIcons();
});

closeQueueBtn?.addEventListener('click', closeQueue);
queueModal?.addEventListener('click', (event) => {
  if (event.target === queueModal) closeQueue();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && queueModal.style.display === 'flex') closeQueue();
});

function closeQueue() {
  queueModal.style.display = 'none';
  queueModal.setAttribute('aria-hidden', 'true');
}

// ==========================================
// Artist Profile Pages
// ==========================================
async function openArtistPage(artistName, fallbackArtwork = '/munkify.png', subtitle = 'Featured Artist') {
  const cleanArtist = artistName.trim();
  switchView('artist');

  artistHeroContainer.innerHTML = `
    <img class="artist-hero-avatar" src="${fallbackArtwork}" alt="${cleanArtist}" />
    <div class="artist-hero-info">
      <div class="artist-hero-tag">Verified Clean Catalog • Artist</div>
      <h1 class="artist-hero-name">${cleanArtist}</h1>
      <div class="artist-hero-sub">${subtitle}</div>
      <div class="flex items-center gap-3 flex-wrap">
        <button type="button" class="primary-pill-btn" id="artistPlayAllBtn">
          <i data-lucide="play"></i>
          <span>Play Artist Radio</span>
        </button>
      </div>
    </div>
  `;
  artistTracksList.innerHTML = `<div class="empty-state-msg">Loading non-explicit songs by ${cleanArtist}...</div>`;
  artistAlbumsGrid.innerHTML = '';
  refreshIcons();

  try {
    const res = await fetch(
      `${SEARCH_EP}${encodeURIComponent(cleanArtist)}&entity=song&attribute=artistTerm&explicit=No&limit=25`
    );
    const data = await res.json();
    const artistTracks = filterCleanTracks(
      (data.results || [])
        .filter((item) => item.trackName && item.artistName)
        .map(normalizeTrack)
        .filter(Boolean)
    );

    const heroImg = artistHeroContainer.querySelector('.artist-hero-avatar');
    if (heroImg && artistTracks[0]?.artworkUrl100) {
      heroImg.src = artistTracks[0].artworkUrl100;
    }

    document.querySelector('#artistPlayAllBtn')?.addEventListener('click', () => {
      if (artistTracks.length > 0) {
        activeQueue = [...artistTracks];
        playSong(artistTracks[0], artistTracks);
      }
    });

    if (!artistTracks.length) {
      artistTracksList.innerHTML = `<div class="empty-state-msg">No non-explicit tracks found for ${cleanArtist}.</div>`;
      return;
    }

    renderTrackRows(artistTracksList, artistTracks.slice(0, 12));

    const albumMap = new Map();
    artistTracks.forEach((t) => {
      if (t.collectionName && !albumMap.has(t.collectionName)) {
        albumMap.set(t.collectionName, t);
      }
    });
    renderSquareCardGrid(artistAlbumsGrid, Array.from(albumMap.values()).slice(0, 8));
    refreshIcons();
  } catch {
    artistTracksList.innerHTML = `<div class="empty-state-msg">Unable to load artist catalog right now.</div>`;
  }
}

artistNameEl?.addEventListener('click', () => {
  if (currentTrackObj?.artistName) {
    openArtistPage(currentTrackObj.artistName, currentTrackObj.artworkUrl100);
  }
});

// ==========================================
// Local User Profile
// ==========================================
function updateAuthUI() {
  if (currentUser && currentUser.name) {
    authSignedOut.style.display = 'none';
    authSignedIn.style.display = 'flex';
    userNameDisplay.textContent = currentUser.name;
    userEmailDisplay.textContent = currentUser.email || 'Signed in locally';
    userAvatarEl.src =
      currentUser.picture ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=141414&color=ffffff`;
  } else {
    authSignedOut.style.display = 'flex';
    authSignedIn.style.display = 'none';
  }
  refreshIcons();
}
profileSetupBtn.addEventListener('click', () => {
  oauthModal.style.display = 'flex';
  refreshIcons();
});

closeOauthModal.addEventListener('click', () => (oauthModal.style.display = 'none'));
oauthModal.addEventListener('click', (e) => {
  if (e.target === oauthModal) oauthModal.style.display = 'none';
});

quickAuthForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const nameVal = authNameInput.value.trim();
  const emailVal = authEmailInput.value.trim();
  if (!nameVal) return;
  currentUser = { name: nameVal, email: emailVal, picture: '', provider: 'local-oauth' };
  localStorage.setItem('munkify_user', JSON.stringify(currentUser));
  oauthModal.style.display = 'none';
  quickAuthForm.reset();
  updateAuthUI();
});

signOutBtn.addEventListener('click', () => {
  currentUser = null;
  localStorage.removeItem('munkify_user');
  updateAuthUI();
});

// ==========================================
// Music Engine Bindings
// ==========================================
function setPlayButtonIcon(playing) {
  playPauseBtn.innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i>`;
  expandedPlayPauseBtn.innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i>`;
  refreshIcons();
}

function syncPlayerUIWithTrack(track) {
  if (!track) return;
  const norm = normalizeTrack(track);
  currentTrackObj = norm;
  trackTitleEl.textContent = norm.trackName;
  artistNameEl.textContent = norm.artistName;
  if (albumNameEl) albumNameEl.textContent = norm.collectionName || 'Single';
  albumCoverEl.src = norm.artworkUrl100;
  expandedAlbumCover.src = norm.artworkUrl100;
  expandedTrackTitle.textContent = norm.trackName;
  expandedArtistName.textContent = norm.artistName;
  expandedAlbumName.textContent = norm.collectionName || 'Single';
  albumCoverEl.style.display = 'block';
  if (musicIconEl) musicIconEl.style.display = 'none';
}

function playSong(trackInput, queueList = null) {
  const norm = normalizeTrack(trackInput);
  if (!norm || !isCleanTrack(norm)) return;

  syncPlayerUIWithTrack(norm);
  progressBar.style.width = '0%';
  expandedProgressBar.style.width = '0%';
  currentTimeSpan.textContent = '0:00';
  expandedCurrentTime.textContent = '0:00';
  setPlayButtonIcon(true);

  if (!engine) return;
  if (engine.audio) engine.audio.loop = isLooping;

  const sourceQueue = Array.isArray(queueList) && queueList.length
    ? filterCleanTracks(queueList.map(normalizeTrack).filter(Boolean))
    : activeQueue.length
    ? activeQueue
    : [norm];

  const startIdx = Math.max(
    0,
    sourceQueue.findIndex(
      (t) => t.id === norm.id || (t.trackName === norm.trackName && t.artistName === norm.artistName)
    )
  );

  engine.setQueue(sourceQueue, startIdx, true);
}

function bindMusicEngineEvents() {
  if (!engine) return;
  if (engine.audio) engine.audio.loop = isLooping;

  engine.on(function (type, snapshot) {
    if (snapshot && snapshot.track) {
      syncPlayerUIWithTrack(snapshot.track);
    }

    if (type === 'playing') {
      setPlayButtonIcon(true);
      renderRecentlyPlayed();
    } else if (type === 'pause' || type === 'stop') {
      setPlayButtonIcon(false);
    } else if (type === 'time') {
      if (isDragging) return;
      const cur = Number(snapshot.time) || 0;
      const dur = Number(snapshot.duration) || 0;
      currentTimeSpan.textContent = formatTime(cur);
      expandedCurrentTime.textContent = formatTime(cur);
      expandedDuration.textContent = formatTime(dur);
      if (dur > 0) {
        const progress = `${Math.min(100, (cur / dur) * 100)}%`;
        progressBar.style.width = progress;
        expandedProgressBar.style.width = progress;
      }
    } else if (type === 'volume') {
      const pct = Math.round((Number(snapshot.volume) || 0) * 100);
      if (!isDragging) volumeSlider.value = pct;
      if (!isDragging) expandedVolumeSlider.value = pct;
      const mutedNow = pct === 0;
      volumeBtn.innerHTML = `<i data-lucide="${mutedNow ? 'volume-x' : 'volume-2'}"></i>`;
      expandedVolumeBtn.innerHTML = `<i data-lucide="${mutedNow ? 'volume-x' : 'volume-2'}"></i>`;
      refreshIcons();
    } else if (type === 'error') {
      setPlayButtonIcon(false);
    }

    if (queueModal.style.display === 'flex' && (type === 'track' || type === 'playing')) renderQueue();
  });

  const initial = engine.getState();
  if (initial && initial.track) {
    syncPlayerUIWithTrack(initial.track);
    currentTimeSpan.textContent = formatTime(initial.time || 0);
    expandedCurrentTime.textContent = formatTime(initial.time || 0);
    expandedDuration.textContent = formatTime(initial.duration || 0);
    if (initial.duration > 0) {
      const progress = `${Math.min(100, ((initial.time || 0) / initial.duration) * 100)}%`;
      progressBar.style.width = progress;
      expandedProgressBar.style.width = progress;
    }
  }
}

playPauseBtn.addEventListener('click', () => {
  if (!engine) return;
  const snap = engine.getState();
  if (!snap.track && trendingTracks.length > 0) {
    playSong(trendingTracks[0], trendingTracks);
    return;
  }
  engine.toggle();
});

expandedPlayPauseBtn.addEventListener('click', () => playPauseBtn.click());
document.querySelector('#expandedPrevBtn').addEventListener('click', () => prevBtn.click());
document.querySelector('#expandedNextBtn').addEventListener('click', () => nextBtn.click());
expandedVolumeBtn.addEventListener('click', () => volumeBtn.click());
expandedVolumeSlider.addEventListener('input', (e) => {
  volumeSlider.value = e.target.value;
  volumeSlider.dispatchEvent(new Event('input', { bubbles: true }));
});
expandedLoopToggle.addEventListener('click', () => loopToggle.click());
expandedArtistName.addEventListener('click', () => artistNameEl.click());

document.querySelector('#openNowPlayingBtn').addEventListener('click', () => {
  nowPlayingView.style.display = 'flex';
  nowPlayingView.setAttribute('aria-hidden', 'false');
  refreshIcons();
});
document.querySelector('#closeNowPlayingBtn').addEventListener('click', closeNowPlaying);
nowPlayingView.addEventListener('click', (event) => {
  if (event.target === nowPlayingView) closeNowPlaying();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nowPlayingView.style.display === 'flex') closeNowPlaying();
});

function closeNowPlaying() {
  nowPlayingView.style.display = 'none';
  nowPlayingView.setAttribute('aria-hidden', 'true');
}

prevBtn.addEventListener('click', () => engine?.prev());
nextBtn.addEventListener('click', () => engine?.next());

volumeBtn.addEventListener('click', () => engine?.toggleMute());
volumeSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value) || 0;
  engine?.setVolume(val / 100, true);
});

loopToggle.addEventListener('click', () => {
  isLooping = !isLooping;
  updateLoopButtonUI();
});

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function startSeek(e) {
  isDragging = true;
  activeSeekTarget = { bar: e.currentTarget };
  dragSeek(e);
}

function dragSeek(e) {
  if (!isDragging || !activeSeekTarget) return;
  const rect = activeSeekTarget.bar.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const progress = `${pct * 100}%`;
  progressBar.style.width = progress;
  expandedProgressBar.style.width = progress;
}

function endSeek(e) {
  if (!isDragging || !activeSeekTarget) return;
  isDragging = false;
  const rect = activeSeekTarget.bar.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  const dur = Number(engine?.getState()?.duration) || 0;
  if (dur > 0 && engine) {
    engine.seek(pct * dur);
  }
  activeSeekTarget = null;
}

seekBar.addEventListener('mousedown', startSeek);
expandedSeekBar.addEventListener('mousedown', startSeek);
document.addEventListener('mousemove', dragSeek);
document.addEventListener('mouseup', endSeek);

// ==========================================
// Likes, Library & Playlists
// ==========================================
function isTrackLiked(track) {
  return likedTracks.some(
    (t) => t.trackName === track.trackName && t.artistName === track.artistName
  );
}

function toggleLikeTrack(track) {
  const idx = likedTracks.findIndex(
    (t) => t.trackName === track.trackName && t.artistName === track.artistName
  );
  if (idx > -1) likedTracks.splice(idx, 1);
  else likedTracks.unshift(track);
  localStorage.setItem('likedTracks', JSON.stringify(likedTracks));

  if (currentView === 'catalog') renderCatalogShelves();
  else if (currentView === 'liked') renderLikedView();
  else if (currentView === 'library') renderLibraryView();
  refreshIcons();
}

function openPlaylistPicker(track = null) {
  pendingPlaylistTrack = track;
  playlistPickerStatus.textContent = '';
  document.querySelector('#playlistPickerTitle').textContent = track ? 'Add to playlist' : 'Your playlists';
  renderPlaylistPicker();
  playlistPickerModal.style.display = 'flex';
  playlistPickerModal.setAttribute('aria-hidden', 'false');
  newPlaylistName.focus();
  refreshIcons();
}

function closePlaylistPicker() {
  playlistPickerModal.style.display = 'none';
  playlistPickerModal.setAttribute('aria-hidden', 'true');
  pendingPlaylistTrack = null;
}

function renderPlaylistPicker() {
  playlistPickerList.innerHTML = '';
  if (!playlists.length) {
    playlistPickerList.innerHTML = '<div class="playlist-picker-empty"><i data-lucide="list-music"></i><span>No playlists yet. Create one below.</span></div>';
    refreshIcons();
    return;
  }

  playlists.forEach((playlist) => {
    const alreadyAdded = pendingPlaylistTrack && playlist.tracks.some(
      (item) => item.trackName === pendingPlaylistTrack.trackName && item.artistName === pendingPlaylistTrack.artistName
    );
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'playlist-choice-btn';
    button.disabled = Boolean(alreadyAdded);
    button.innerHTML = `
      <span class="playlist-choice-icon"><i data-lucide="${alreadyAdded ? 'check' : 'list-music'}"></i></span>
      <span class="playlist-choice-copy"><strong>${playlist.name}</strong><small>${playlist.tracks.length} ${playlist.tracks.length === 1 ? 'track' : 'tracks'}</small></span>
      <i data-lucide="${alreadyAdded ? 'check' : 'plus'}" class="playlist-choice-end"></i>
    `;
    button.addEventListener('click', () => {
      if (pendingPlaylistTrack) {
        playlist.tracks.unshift(pendingPlaylistTrack);
        localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
        playlistPickerStatus.textContent = `Added to ${playlist.name}`;
        renderPlaylistPicker();
        renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
        renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
        return;
      }

      activePlaylistId = playlist.id;
      closePlaylistPicker();
      if (currentView === 'library') renderLibraryView();
      else renderPlaylistsView();
    });
    playlistPickerList.appendChild(button);
  });
  refreshIcons();
}

newPlaylistForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = newPlaylistName.value.trim();
  if (!name) return;

  const playlist = { id: `pl-${Date.now()}`, name, tracks: [] };
  if (pendingPlaylistTrack) playlist.tracks.push(pendingPlaylistTrack);
  playlists.unshift(playlist);
  activePlaylistId = playlist.id;
  localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  newPlaylistForm.reset();
  closePlaylistPicker();
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
});

closePlaylistPickerBtn.addEventListener('click', closePlaylistPicker);
playlistPickerModal.addEventListener('click', (event) => {
  if (event.target === playlistPickerModal) closePlaylistPicker();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && playlistPickerModal.style.display === 'flex') closePlaylistPicker();
});

// ==========================================
// Search (Strict Non-Explicit Only)
// ==========================================
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  const query = searchInput.value.trim();

  if (query.length > 0) {
    searchClearBtn.title = 'Clear Search';
    searchIcon.setAttribute('data-lucide', 'x');
    refreshIcons();
  } else {
    searchClearBtn.title = 'Search';
    searchIcon.setAttribute('data-lucide', 'search');
    refreshIcons();
    hideSearchDropdown();
    return;
  }

  searchTimeout = setTimeout(() => {
    if (query.length > 1) {
      searchSongs(query, { showDropdown: true, updateView: false });
    }
  }, 260);
});

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const query = searchInput.value.trim();
    if (query.length > 0) {
      hideSearchDropdown();
      switchView('search');
      searchSongs(query, { showDropdown: false, updateView: true });
    }
  }
});

searchClearBtn.addEventListener('click', () => {
  if (searchInput.value.trim().length > 0) {
    searchInput.value = '';
    searchIcon.setAttribute('data-lucide', 'search');
    refreshIcons();
    hideSearchDropdown();
  } else {
    searchInput.focus();
  }
});

async function searchSongs(query, { showDropdown = true, updateView = false } = {}) {
  if (showDropdown) {
    searchResults.innerHTML = `<div class="dropdown-item"><div class="dropdown-meta"><div class="dropdown-title">Searching clean catalog...</div></div></div>`;
    searchResults.classList.add('active');
  }

  if (updateView) {
    searchPageHeading.textContent = `Search: "${query}"`;
    searchFullList.innerHTML = `<div class="empty-state-msg">Searching non-explicit tracks and artists...</div>`;
  }

  try {
    const response = await fetch(
      `${SEARCH_EP}${encodeURIComponent(query)}&media=music&explicit=No&limit=30`
    );
    const data = await response.json();
    const results = filterCleanTracks(
      (data.results || [])
        .filter((item) => item.trackName && item.artistName)
        .map(normalizeTrack)
        .filter(Boolean)
    );

    if (showDropdown) displaySearchDropdown(results.slice(0, 8));
    if (updateView) displaySearchFullView(results);
  } catch {
    if (showDropdown) {
      searchResults.innerHTML = `<div class="dropdown-item"><div class="dropdown-meta"><div class="dropdown-title">Search unavailable</div></div></div>`;
    }
  }
}

function displaySearchDropdown(results) {
  if (!results.length) {
    searchResults.innerHTML = `<div class="dropdown-item"><div class="dropdown-meta"><div class="dropdown-title">No non-explicit matches found</div></div></div>`;
    return;
  }

  searchResults.innerHTML = '';
  results.forEach((item) => {
    const el = document.createElement('div');
    el.className = 'dropdown-item';
    el.innerHTML = `
      <img src="${item.artworkUrl100}" alt="${item.trackName}" />
      <div class="dropdown-meta">
        <div class="dropdown-title">${item.trackName}</div>
        <div class="dropdown-artist">${item.artistName}</div>
      </div>
    `;
    el.addEventListener('click', () => {
      playSong(item, results);
      hideSearchDropdown();
    });
    searchResults.appendChild(el);
  });
}

function displaySearchFullView(results) {
  if (!results.length) {
    searchFullList.innerHTML = `<div class="empty-state-msg">No non-explicit tracks found.</div>`;
    return;
  }
  activeQueue = [...results];
  renderTrackRows(searchFullList, results);
}

function hideSearchDropdown() {
  searchResults.classList.remove('active');
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('.search-wrapper')) {
    hideSearchDropdown();
  }
});

// ==========================================
// Non-Explicit Catalog Feeds & Rendering
// ==========================================
async function fetchTrendingFeed() {
  try {
    const response = await fetch(
      'https://itunes.apple.com/us/rss/topsongs/limit=40/explicit=false/json'
    );
    const data = await response.json();
    const entries = data.feed?.entry || [];

    const parsed = entries.map((entry) => {
      const contentAdvisory = entry['im:contentType']?.attributes?.term || '';
      return normalizeTrack({
        id: entry.id?.attributes?.['im:id'] || '',
        title: entry['im:name']?.label || 'Untitled',
        artist: entry['im:artist']?.label || 'Unknown Artist',
        album: entry['im:collection']?.['im:name']?.label || 'Single',
        artwork: entry['im:image']?.[2]?.label || '/munkify.png',
        trackExplicitness: contentAdvisory.toLowerCase() === 'explicit' ? 'explicit' : 'notExplicit'
      });
    }).filter(Boolean);

    trendingTracks = filterCleanTracks(parsed);
    recommendedTracks = trendingTracks.slice(8, 16);
    popularArtists = buildArtistsFromTracks(trendingTracks);
    activeQueue = [...trendingTracks];

    renderCatalogShelves();
  } catch {
    trendingTracks = [
      normalizeTrack({
        id: 'oasis-wonderwall',
        title: 'Wonderwall',
        artist: 'Oasis',
        album: "(What's the Story) Morning Glory?",
        artwork: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      }),
      normalizeTrack({
        id: 'weeknd-blinding-lights',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        artwork: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      })
    ].filter(Boolean);
    recommendedTracks = [...trendingTracks];
    popularArtists = buildArtistsFromTracks(trendingTracks);
    renderCatalogShelves();
  }
}

function buildArtistsFromTracks(tracks) {
  const map = new Map();
  tracks.forEach((t) => {
    const baseArtist = t.artistName.split(',')[0].split('&')[0].trim();
    if (!map.has(baseArtist) && map.size < 10) {
      map.set(baseArtist, {
        name: baseArtist,
        subtitle: t.collectionName || 'Top Artist',
        artwork: t.artworkUrl100
      });
    }
  });
  return Array.from(map.values());
}

function renderCatalogShelves() {
  renderSquareCardGrid(trendingGrid, trendingTracks.slice(0, 8));
  renderArtistCircleGrid(artistsGrid, popularArtists);
  renderSquareCardGrid(recommendedGrid, recommendedTracks.slice(0, 8));
  refreshIcons();
}

function renderSquareCardGrid(container, items) {
  container.innerHTML = '';
  items.forEach((item, idx) => {
    const liked = isTrackLiked(item);
    const card = document.createElement('div');
    card.className = 'media-card';
    card.style.animationDelay = `${Math.min(idx * 35, 280)}ms`;
    card.innerHTML = `
      <div class="cover-box">
        <img src="${item.artworkUrl100}" alt="${item.trackName}" />
        <button type="button" class="card-add-badge" title="Add to playlist" aria-label="Add ${item.trackName} to a playlist">
          <i data-lucide="list-plus"></i>
        </button>
        <button type="button" class="card-like-badge ${liked ? 'liked' : ''}" title="Like Track">
          <i data-lucide="heart"></i>
        </button>
      </div>
      <div class="card-title">${item.trackName}</div>
      <div class="card-subtitle hover:underline">${item.artistName}</div>
      <div class="card-meta">${item.collectionName || ''}</div>
    `;

    card.addEventListener('click', () => playSong(item, items));

    card.querySelector('.card-subtitle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openArtistPage(item.artistName, item.artworkUrl100);
    });

    card.querySelector('.card-add-badge').addEventListener('click', (e) => {
      e.stopPropagation();
      openPlaylistPicker(item);
    });

    card.querySelector('.card-like-badge').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLikeTrack(item);
    });

    container.appendChild(card);
  });
}

function renderArtistCircleGrid(container, artists) {
  container.innerHTML = '';
  artists.forEach((artist, idx) => {
    const card = document.createElement('div');
    card.className = 'media-card';
    card.style.animationDelay = `${Math.min(idx * 35, 280)}ms`;
    card.innerHTML = `
      <div class="artist-circle-wrap">
        <img src="${artist.artwork}" alt="${artist.name}" />
      </div>
      <div class="card-title">${artist.name}</div>
      <div class="card-subtitle">${artist.subtitle}</div>
    `;

    card.addEventListener('click', () => openArtistPage(artist.name, artist.artwork, artist.subtitle));
    container.appendChild(card);
  });
}

function renderRecentlyPlayed() {
  recentList.innerHTML = '';
  const recentItems = engine && typeof engine.recent === 'function' ? engine.recent() : [];

  if (!recentItems.length) {
    recentList.innerHTML = `
      <div class="recent-item">
        <div class="recent-placeholder-box"></div>
        <div class="recent-info">
          <div class="recent-title">No recent tracks</div>
          <div class="recent-sub">Click any song to play</div>
        </div>
      </div>
    `;
    return;
  }

  recentItems.slice(0, 6).forEach((raw) => {
    const item = normalizeTrack(raw);
    if (!item) return;
    const row = document.createElement('div');
    row.className = 'recent-item';
    row.innerHTML = `
      <img class="recent-thumb" src="${item.artworkUrl100}" alt="${item.trackName}" />
      <div class="recent-info">
        <div class="recent-title">${item.trackName} - ${item.artistName}</div>
        <div class="recent-sub">${item.collectionName || ''}</div>
      </div>
    `;
    row.addEventListener('click', () => playSong(item, recentItems.map(normalizeTrack).filter(Boolean)));
    recentList.appendChild(row);
  });
}

function renderTrackRows(container, tracks) {
  container.innerHTML = '';
  if (!tracks.length) {
    const message = container === likedList
      ? 'No liked songs yet.'
      : container === queueTrackList
      ? 'Queue is empty. Drag a song here to add it.'
      : container.classList.contains('active-playlist-tracks')
      ? 'This playlist is empty. Add tracks from the catalog or search results.'
      : 'No non-explicit tracks here yet.';
    container.innerHTML = `<div class="empty-state-msg">${message}</div>`;
    return;
  }

  tracks.forEach((item, index) => {
    const liked = isTrackLiked(item);
    const row = document.createElement('div');
    row.className = 'track-row-item';
    row.draggable = true;
    row.dataset.dragSource = container.dataset.dragSource || (container === likedList ? 'liked' : 'catalog');
    row.dataset.trackIndex = String(index);
    if (container.dataset.playlistId) row.dataset.playlistId = container.dataset.playlistId;
    row._trackData = item;
    row.innerHTML = `
      <div class="track-row-num">${index + 1}</div>
      <img class="track-row-thumb" src="${item.artworkUrl100}" alt="${item.trackName}" />
      <div class="track-row-info">
        <div class="track-row-title">${item.trackName}</div>
        <div class="track-row-artist hover:underline">${item.artistName}</div>
      </div>
      <div class="track-row-actions">
        <button type="button" class="row-icon-btn like-toggle ${liked ? 'liked' : ''}" title="Like">
          <i data-lucide="heart"></i>
        </button>
        <button type="button" class="row-icon-btn add-pl" title="Add to Playlist">
          <i data-lucide="list-plus"></i>
        </button>
      </div>
    `;

    row.addEventListener('click', () => playSong(item, tracks));

    row.querySelector('.track-row-artist')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openArtistPage(item.artistName, item.artworkUrl100);
    });

    row.querySelector('.like-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleLikeTrack(item);
    });

    row.querySelector('.add-pl').addEventListener('click', (e) => {
      e.stopPropagation();
      openPlaylistPicker(item);
    });

    container.appendChild(row);
  });
  refreshIcons();
}

function renderLikedView() {
  likedList.dataset.dragSource = 'liked';
  renderTrackRows(likedList, filterCleanTracks(likedTracks));
}

function renderLibraryView() {
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
}

function renderPlaylistsView() {
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
}

function renderSavedPlaylistCards(grid, detailContainer) {
  grid.innerHTML = '';
  if (!playlists.length) {
    grid.innerHTML = `
      <div class="playlist-empty-state">
        <i data-lucide="list-music"></i>
        <div><strong>No playlists yet</strong><span>Make a playlist to keep your favorite tracks together.</span></div>
        <button type="button" class="profile-setup-btn" data-create-playlist><i data-lucide="plus"></i><span>Create playlist</span></button>
      </div>
    `;
    grid.querySelector('[data-create-playlist]').addEventListener('click', () => openPlaylistPicker());
    detailContainer.innerHTML = '';
    refreshIcons();
    return;
  }

  playlists.forEach((pl) => {
    const cover = pl.tracks[0]?.artworkUrl100 || '/munkify.png';
    const card = document.createElement('div');
    card.className = 'media-card';
    card.draggable = true;
    card.dataset.playlistId = pl.id;
    card.dataset.playlistIndex = String(playlists.indexOf(pl));
    card.innerHTML = `
      <div class="cover-box">
        <img src="${cover}" alt="${pl.name}" />
      </div>
      <div class="card-title">${pl.name}</div>
      <div class="card-subtitle">${pl.tracks.length} songs</div>
    `;
    card.addEventListener('click', () => {
      activePlaylistId = pl.id;
      renderPlaylistDetail(detailContainer);
    });
    grid.appendChild(card);
  });

  if (activePlaylistId) renderPlaylistDetail(detailContainer);
  else detailContainer.innerHTML = '';
}

function renderPlaylistDetail(detailContainer = playlistDetailContainer) {
  const pl = playlists.find((p) => p.id === activePlaylistId);
  if (!pl) {
    detailContainer.innerHTML = '';
    return;
  }
  detailContainer.innerHTML = `<h2 class="mb-3 text-[18px] font-bold text-white">${pl.name}</h2><div class="active-playlist-tracks" data-drag-source="playlist" data-playlist-id="${pl.id}"></div>`;
  renderTrackRows(detailContainer.querySelector('.active-playlist-tracks'), filterCleanTracks(pl.tracks));
}

function renderQueue() {
  const state = engine?.getState();
  const queue = state?.queue || [];
  queueTrackList.dataset.dragSource = 'queue';
  renderTrackRows(queueTrackList, queue);
  queueTrackList.querySelectorAll('.track-row-item').forEach((row, index) => {
    if (index === state?.index) row.classList.add('queue-current-track');
  });
}

const dragDataType = 'application/x-munkify-item';

document.addEventListener('dragstart', (event) => {
  const row = event.target.closest('.track-row-item[draggable="true"]');
  const playlistCard = event.target.closest('.media-card[data-playlist-id][draggable="true"]');
  if (row) {
    if (!row._trackData) return;
    event.dataTransfer.setData(dragDataType, JSON.stringify({
      type: 'track',
      track: row._trackData,
      kind: row.dataset.dragSource,
      index: Number(row.dataset.trackIndex),
      playlistId: row.dataset.playlistId || ''
    }));
    event.dataTransfer.effectAllowed = row.dataset.dragSource === 'catalog' ? 'copy' : 'move';
    row.classList.add('is-dragging');
    return;
  }
  if (playlistCard) {
    event.dataTransfer.setData(dragDataType, JSON.stringify({
      type: 'playlist',
      playlistId: playlistCard.dataset.playlistId,
      index: Number(playlistCard.dataset.playlistIndex)
    }));
    event.dataTransfer.effectAllowed = 'move';
    playlistCard.classList.add('is-dragging');
  }
});

document.addEventListener('dragend', () => {
  document.querySelectorAll('.is-dragging, .drop-target').forEach((element) => {
    element.classList.remove('is-dragging', 'drop-target');
  });
});

document.addEventListener('dragover', (event) => {
  if (!Array.from(event.dataTransfer.types).includes(dragDataType)) return;
  const target = event.target.closest('.track-row-item, .media-card[data-playlist-id], .active-playlist-tracks, #likedList, #queueTrackList, #libraryList[data-drag-source], #playlistsGrid[data-drag-source], .queue-modal-card');
  if (!target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  target.classList.add('drop-target');
});

document.addEventListener('dragleave', (event) => {
  const target = event.target.closest('.drop-target');
  if (target && !target.contains(event.relatedTarget)) target.classList.remove('drop-target');
});

document.addEventListener('drop', (event) => {
  if (!Array.from(event.dataTransfer.types).includes(dragDataType)) return;
  const raw = event.dataTransfer.getData(dragDataType);
  if (!raw) return;
  event.preventDefault();
  event.stopPropagation();

  let dragged;
  try {
    dragged = JSON.parse(raw);
  } catch {
    return;
  }

  const playlistCard = event.target.closest('.media-card[data-playlist-id]');
  if (playlistCard) {
    if (dragged.type === 'track') addTrackToPlaylist(playlistCard.dataset.playlistId, dragged.track);
    else if (dragged.type === 'playlist') reorderPlaylists(dragged.index, Number(playlistCard.dataset.playlistIndex));
    return;
  }

  const targetRow = event.target.closest('.track-row-item');
  if (targetRow && dragged.type === 'track') {
    dropTrackOnRow(dragged, targetRow);
    return;
  }

  if (event.target.closest('.queue-modal-card') && dragged.type === 'track') {
    const queueLength = engine?.getState()?.queue.length || 0;
    if (dragged.kind === 'queue') reorderTracks('queue', dragged.index, queueLength);
    else insertIntoQueue(dragged.track, queueLength);
    return;
  }

  const collection = event.target.closest('.active-playlist-tracks, #likedList, #queueTrackList, #libraryList[data-drag-source], #playlistsGrid[data-drag-source]');
  if (!collection) return;
  const kind = collection.dataset.dragSource || (collection.classList.contains('active-playlist-tracks') ? 'playlist' : '');
  if (dragged.type === 'playlist' && kind === 'playlists') {
    reorderPlaylists(dragged.index, playlists.length);
  } else if (dragged.type === 'track') {
    if (kind === 'playlist') {
      const playlistId = collection.dataset.playlistId;
      const playlist = playlists.find((item) => item.id === playlistId);
      if (dragged.kind === 'playlist' && dragged.playlistId === playlistId) {
        reorderTracks('playlist', dragged.index, playlist?.tracks.length || 0, playlistId);
      } else {
        addTrackToPlaylist(playlistId, dragged.track);
      }
    } else if (kind === 'liked') {
      if (dragged.kind === 'liked') reorderTracks('liked', dragged.index, likedTracks.length);
      else addTrackToLiked(dragged.track);
    } else if (kind === 'queue') {
      const queueLength = engine?.getState()?.queue.length || 0;
      if (dragged.kind === 'queue') reorderTracks('queue', dragged.index, queueLength);
      else insertIntoQueue(dragged.track, queueLength);
    }
  }
});

function dropTrackOnRow(dragged, targetRow) {
  const kind = targetRow.dataset.dragSource;
  const index = Number(targetRow.dataset.trackIndex);
  const playlistId = targetRow.dataset.playlistId || '';
  const sameCollection = dragged.kind === kind && (kind !== 'playlist' || dragged.playlistId === playlistId);
  if (sameCollection) {
    reorderTracks(kind, dragged.index, index, playlistId);
  } else if (kind === 'playlist') {
    addTrackToPlaylist(playlistId, dragged.track, index);
  } else if (kind === 'liked') {
    addTrackToLiked(dragged.track, index);
  } else if (kind === 'queue') {
    insertIntoQueue(dragged.track, index);
  }
}

function reorderTracks(kind, fromIndex, targetIndex, playlistId = '') {
  if (fromIndex === targetIndex) return;
  let tracks;
  if (kind === 'liked') tracks = likedTracks;
  else if (kind === 'playlist') tracks = playlists.find((playlist) => playlist.id === playlistId)?.tracks;
  else if (kind === 'queue') tracks = engine?.getState()?.queue;
  if (!tracks || fromIndex < 0 || targetIndex < 0 || fromIndex >= tracks.length || targetIndex > tracks.length) return;

  const state = kind === 'queue' ? engine.getState() : null;
  const [track] = tracks.splice(fromIndex, 1);
  const insertAt = targetIndex === tracks.length
    ? tracks.length - 1
    : fromIndex < targetIndex
    ? targetIndex - 1
    : targetIndex;
  tracks.splice(insertAt, 0, track);

  if (kind === 'liked') {
    localStorage.setItem('likedTracks', JSON.stringify(likedTracks));
    renderLikedView();
  } else if (kind === 'playlist') {
    localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
    renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
    renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
  } else {
    let activeIndex = state.index;
    if (fromIndex === activeIndex) activeIndex = insertAt;
    else if (fromIndex < activeIndex && insertAt >= activeIndex) activeIndex -= 1;
    else if (insertAt <= activeIndex && fromIndex > activeIndex) activeIndex += 1;
    engine.setQueue(tracks, activeIndex, state.playing, state.time);
    renderQueue();
  }
}

function addTrackToPlaylist(playlistId, track, insertIndex = null) {
  const playlist = playlists.find((item) => item.id === playlistId);
  if (!playlist || !track || playlist.tracks.some((item) => item.id === track.id)) return;
  if (insertIndex === null || insertIndex > playlist.tracks.length) playlist.tracks.push(track);
  else playlist.tracks.splice(Math.max(0, insertIndex), 0, track);
  localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
}

function addTrackToLiked(track, insertIndex = null) {
  if (!track || likedTracks.some((item) => item.id === track.id)) return;
  if (insertIndex === null || insertIndex > likedTracks.length) likedTracks.push(track);
  else likedTracks.splice(Math.max(0, insertIndex), 0, track);
  localStorage.setItem('likedTracks', JSON.stringify(likedTracks));
  renderLikedView();
}

function insertIntoQueue(track, insertIndex) {
  if (!engine || !track) return;
  const state = engine.getState();
  const queue = state.queue.slice();
  queue.splice(Math.max(0, Math.min(insertIndex, queue.length)), 0, track);
  const activeIndex = state.index >= insertIndex ? state.index + 1 : state.index;
  engine.setQueue(queue, Math.max(0, activeIndex), state.playing, state.time);
  renderQueue();
}

function reorderPlaylists(fromIndex, targetIndex) {
  if (fromIndex === targetIndex || fromIndex < 0 || targetIndex < 0 || fromIndex >= playlists.length || targetIndex > playlists.length) return;
  const [playlist] = playlists.splice(fromIndex, 1);
  const insertAt = targetIndex === playlists.length + 1
    ? playlists.length
    : fromIndex < targetIndex
    ? targetIndex - 1
    : targetIndex;
  playlists.splice(insertAt, 0, playlist);
  localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail);
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
}

document.querySelector('#createPlaylistBtn').addEventListener('click', () => openPlaylistPicker());

// ==========================================
// Boot
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  applySidebarWidth(savedSidebarWidth);
  refreshIcons();
  applySettings();
  updateAuthUI();
  bindMusicEngineEvents();
  renderRecentlyPlayed();
  fetchTrendingFeed();
});
