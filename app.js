// ==========================================
// Munkify - App Controller (YouTube Playback + Sidebar Design System)
// ==========================================

const SEARCH_EP = 'https://itunes.apple.com/search?term=';

const DEFAULT_SIDEBAR_WIDTH = 276;
const MIN_SIDEBAR_WIDTH = 230;
const MAX_SIDEBAR_WIDTH = 440;

const CACHE_KEYS = [
  'munkify_settings',
  'munkify_dark_default_v2',
  'munkify_playlists',
  'likedTracks',
  'munkify_user',
  'munkify_sidebar_width',
  'munkify_supabase_config',
  'niche-music-state',
  'niche-music-recent',
  'niche-music-volume',
  'munkify-yt-cache-v1'
];

// DOM Elements
const sidebar = document.querySelector('#sidebar');
const sidebarResizer = document.querySelector('#sidebarResizer');
const sidebarToggleBtn = document.querySelector('#sidebarToggleBtn');
const brandLogoHome = document.querySelector('#brandLogoHome');
const searchInput = document.querySelector('#searchInput');
const searchResults = document.querySelector('#searchResults');
const searchClearBtn = document.querySelector('#searchClearBtn');
const searchIcon = document.querySelector('#searchIcon');

// Mobile DOM
const mobileProfileBtn = document.querySelector('#mobileProfileBtn');
const mobileBrandHome = document.querySelector('#mobileBrandHome');
const mobileSettingsBtn = document.querySelector('#mobileSettingsBtn');
const mobileSearchInput = document.querySelector('#mobileSearchInput');
const mobileSearchBtn = document.querySelector('#mobileSearchBtn');

// Install Prompt DOM
const installBanner = document.querySelector('#installBanner');
const installBannerDesc = document.querySelector('#installBannerDesc');
const installPromptActionBtn = document.querySelector('#installPromptActionBtn');
const installPromptDismissBtn = document.querySelector('#installPromptDismissBtn');
const settingsInstallAppBtn = document.querySelector('#settingsInstallAppBtn');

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
const settingsSupabaseBtn = document.querySelector('#settingsSupabaseBtn');
const supabaseStatusDesc = document.querySelector('#supabaseStatusDesc');
const settingsExportCacheBtn = document.querySelector('#settingsExportCacheBtn');
const settingsImportCacheInput = document.querySelector('#settingsImportCacheInput');
const settingsImportCacheBtn = document.querySelector('#settingsImportCacheBtn');
const settingsClearRecentBtn = document.querySelector('#settingsClearRecentBtn');
const settingsResetAllBtn = document.querySelector('#settingsResetAllBtn');
const backFromSettingsBtn = document.querySelector('#backFromSettingsBtn');

// Spotify Import DOM
const importSpotifyBtn = document.querySelector('#importSpotifyBtn');
const libraryImportSpotifyBtn = document.querySelector('#libraryImportSpotifyBtn');
const spotifyImportModal = document.querySelector('#spotifyImportModal');
const closeSpotifyImportBtn = document.querySelector('#closeSpotifyImportBtn');
const spotifyImportForm = document.querySelector('#spotifyImportForm');
const spotifyLinkInput = document.querySelector('#spotifyLinkInput');
const spotifyImportSubmitBtn = document.querySelector('#spotifyImportSubmitBtn');
const spotifyImportStatus = document.querySelector('#spotifyImportStatus');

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
const playerLikeBtn = document.querySelector('#playerLikeBtn');
const playerAddPlaylistBtn = document.querySelector('#playerAddPlaylistBtn');
const playerMetaTap = document.querySelector('#playerMetaTap');
const expandPlayerBtn = document.querySelector('#expandPlayerBtn');
const queueBtn = document.querySelector('#queueBtn');
const queueModal = document.querySelector('#queueModal');
const queueTrackList = document.querySelector('#queueTrackList');
const closeQueueBtn = document.querySelector('#closeQueueBtn');
const seekBar = document.querySelector('#seekbar');
const progressBar = document.querySelector('#progress');
const miniProgressBar = document.querySelector('#miniProgress');
const currentTimeSpan = document.querySelector('#currentTime');
const totalTimeSpan = document.querySelector('#totalTime');

// Full-Screen Now Playing DOM
const nowPlayingView = document.querySelector('#nowPlayingView');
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
const expandedLikeBtn = document.querySelector('#expandedLikeBtn');
const expandedAddPlaylistBtn = document.querySelector('#expandedAddPlaylistBtn');
const expandedQueueList = document.querySelector('#expandedQueueList');
const expandedQueueCount = document.querySelector('#expandedQueueCount');

// Auth & Supabase DOM
const authSignedOut = document.querySelector('#authSignedOut');
const authSignedIn = document.querySelector('#authSignedIn');
const profileSetupBtn = document.querySelector('#profileSetupBtn');
const oauthModal = document.querySelector('#oauthModal');
const closeOauthModal = document.querySelector('#closeOauthModal');
const sbUrlInput = document.querySelector('#sbUrlInput');
const sbAnonKeyInput = document.querySelector('#sbAnonKeyInput');
const sbSaveConfigBtn = document.querySelector('#sbSaveConfigBtn');
const quickAuthForm = document.querySelector('#quickAuthForm');
const authNameInput = document.querySelector('#authNameInput');
const authEmailInput = document.querySelector('#authEmailInput');
const authPasswordInput = document.querySelector('#authPasswordInput');
const sbSignInBtn = document.querySelector('#sbSignInBtn');
const sbSignUpBtn = document.querySelector('#sbSignUpBtn');
const authStatusMsg = document.querySelector('#authStatusMsg');
const userAvatarEl = document.querySelector('#userAvatar');
const userNameDisplay = document.querySelector('#userNameDisplay');
const userEmailDisplay = document.querySelector('#userEmailDisplay');
const signOutBtn = document.querySelector('#signOutBtn');

// Playlist Picker DOM
const playlistPickerModal = document.querySelector('#playlistPickerModal');
const playlistPickerList = document.querySelector('#playlistPickerList');
const playlistPickerStatus = document.querySelector('#playlistPickerStatus');
const newPlaylistForm = document.querySelector('#newPlaylistForm');
const newPlaylistName = document.querySelector('#newPlaylistName');
const closePlaylistPickerBtn = document.querySelector('#closePlaylistPickerBtn');

// Context Menu DOM
const contextMenuEl = document.querySelector('#contextMenu');

// Engine, Supabase & State
const engine = typeof window.__createMusicEngine === 'function' ? window.__createMusicEngine() : null;
const sbSync = window.__munkifySupabase || null;

let deferredInstallPrompt = null;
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
  darkMode: true,
  stageTheme: 'charcoal',
  showAlbums: true
};

function safeReadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null ? fallback : parsed;
  } catch {
    return fallback;
  }
}

let storedSettings = safeReadJSON('munkify_settings', null);

if (localStorage.getItem('munkify_dark_default_v2') !== '1') {
  localStorage.setItem('munkify_dark_default_v2', '1');
  if (storedSettings && typeof storedSettings === 'object') {
    storedSettings.darkMode = true;
    localStorage.setItem('munkify_settings', JSON.stringify(storedSettings));
  }
}

let settings = {
  ...defaultSettings,
  ...(storedSettings || {})
};
if (typeof settings.darkMode !== 'boolean') {
  settings.darkMode = true;
}

let isLooping = Boolean(settings.autoLoop);
let currentUser = safeReadJSON('munkify_user', null);
// First-time users always start with empty liked songs, playlists, and library
let likedTracks = safeReadJSON('likedTracks', []);
if (!Array.isArray(likedTracks)) likedTracks = [];
let playlists = safeReadJSON('munkify_playlists', []);
if (!Array.isArray(playlists)) playlists = [];

function getCloudPayload() {
  const recentTracks = safeReadJSON('niche-music-recent', []);
  return {
    playlists,
    likedTracks,
    settings,
    recentTracks: Array.isArray(recentTracks) ? recentTracks : []
  };
}

function scheduleCloudSync() {
  if (!sbSync || typeof sbSync.schedulePush !== 'function') return;
  sbSync.schedulePush(getCloudPayload);
}

function savePlaylistsState() {
  localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  scheduleCloudSync();
}

function saveLikedState() {
  localStorage.setItem('likedTracks', JSON.stringify(likedTracks));
  scheduleCloudSync();
}

function getAllDisplayPlaylists({ includeLikedCollection = false } = {}) {
  const list = [...playlists];
  const cleanLiked = filterCleanTracks(likedTracks);
  if (includeLikedCollection && cleanLiked.length > 0) {
    list.unshift({
      id: 'collection-liked',
      name: 'Liked Songs',
      subtitle: 'Saved collection',
      isLikedCollection: true,
      tracks: cleanLiked
    });
  }
  return list;
}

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

  // Use whatever artwork source the track or YouTube provides directly
  const rawArt = raw.artwork || raw.artworkUrl100 || raw.youtubeThumbnail || '';
  const directArt =
    typeof window.__musicArtURL === 'function'
      ? window.__musicArtURL(rawArt)
      : rawArt
      ? String(rawArt).replace('100x100', '400x400')
      : '/munkify.png';

  const trackId =
    raw.id ||
    raw.trackId ||
    `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${artist.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const durationSec =
    Number(raw.duration) ||
    (Number(raw.trackTimeMillis) > 0 ? Math.round(Number(raw.trackTimeMillis) / 1000) : 0);

  return {
    id: String(trackId),
    source: 'yt',
    title,
    artist,
    album,
    artwork: directArt || '/munkify.png',
    youtubeVideoId: raw.youtubeVideoId || '',
    youtubeThumbnail: raw.youtubeThumbnail || '',
    duration: durationSec,
    trackName: title,
    artistName: artist,
    collectionName: album,
    artworkUrl100: directArt || '/munkify.png',
    explicit: Boolean(raw.explicit),
    trackExplicitness: raw.explicit ? 'explicit' : (raw.trackExplicitness || 'notExplicit'),
    collectionExplicitness: raw.collectionExplicitness || 'notExplicit'
  };
}

// ==========================================
// Lucide Icons & Slider Visual Progress
// ==========================================
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function syncSliderFill(sliderEl) {
  if (!sliderEl) return;
  const min = Number(sliderEl.min) || 0;
  const max = Number(sliderEl.max) || 100;
  const val = Number(sliderEl.value);
  const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
  sliderEl.style.setProperty('--slider-pct', `${pct}%`);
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
// Install-as-App Prompt (PWA + iOS Safari)
// ==========================================
function isStandaloneMode() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIosSafari() {
  const ua = window.navigator.userAgent || '';
  const iOS = /iPhone|iPad|iPod/i.test(ua);
  const webkit = /WebKit/i.test(ua);
  return iOS && webkit && !/CriOS|FxiOS|EdgiOS/i.test(ua);
}

function updateInstallUI() {
  const installed = isStandaloneMode();
  if (settingsInstallAppBtn) {
    settingsInstallAppBtn.textContent = installed ? 'Installed' : 'Install App';
    settingsInstallAppBtn.disabled = installed;
  }
  if (!installBanner) return;
  if (installed || localStorage.getItem('munkify_install_dismissed') === '1') {
    installBanner.style.display = 'none';
    return;
  }
  if (deferredInstallPrompt) {
    if (installBannerDesc) {
      installBannerDesc.textContent = 'Add Munkify to your device for quick full-screen playback.';
    }
    if (installPromptActionBtn) installPromptActionBtn.textContent = 'Install';
    installBanner.style.display = 'flex';
  } else if (isIosSafari()) {
    if (installBannerDesc) {
      installBannerDesc.textContent = 'Tap Share in Safari, then choose "Add to Home Screen" to install Munkify.';
    }
    if (installPromptActionBtn) installPromptActionBtn.textContent = 'Got it';
    installBanner.style.display = 'flex';
  } else {
    // Offer subtle install prompt banner for desktop/mobile visitors until dismissed
    if (installBannerDesc) {
      installBannerDesc.textContent = 'Add Munkify to your home screen or desktop for full-screen playback.';
    }
    if (installPromptActionBtn) installPromptActionBtn.textContent = 'Install';
    installBanner.style.display = 'flex';
  }
}

async function triggerInstallApp() {
  if (isStandaloneMode()) return;
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const outcome = await deferredInstallPrompt.userChoice.catch(() => null);
    deferredInstallPrompt = null;
    if (outcome && outcome.outcome === 'accepted') {
      localStorage.setItem('munkify_install_dismissed', '1');
    }
    updateInstallUI();
    return;
  }
  if (isIosSafari()) {
    alert('In Safari, tap the Share button and select "Add to Home Screen" to install Munkify.');
    localStorage.setItem('munkify_install_dismissed', '1');
    updateInstallUI();
    return;
  }
  alert('Use your browser menu (Install Munkify / Add to Home Screen) to install this app.');
}

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  updateInstallUI();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  localStorage.setItem('munkify_install_dismissed', '1');
  updateInstallUI();
});

installPromptActionBtn?.addEventListener('click', triggerInstallApp);
settingsInstallAppBtn?.addEventListener('click', triggerInstallApp);
installPromptDismissBtn?.addEventListener('click', () => {
  localStorage.setItem('munkify_install_dismissed', '1');
  if (installBanner) installBanner.style.display = 'none';
});

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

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
  if (window.innerWidth <= 768 || sidebar.classList.contains('collapsed')) return;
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
// Settings + Cache Export / Upload
// ==========================================
function saveSettings() {
  localStorage.setItem('munkify_settings', JSON.stringify(settings));
  scheduleCloudSync();
}

function applySettings() {
  if (settingAutoLoop) settingAutoLoop.checked = Boolean(settings.autoLoop);
  if (settingDefaultVolume) {
    settingDefaultVolume.value = Number(settings.defaultVolume);
    syncSliderFill(settingDefaultVolume);
  }
  if (settingVolumeValue) settingVolumeValue.textContent = `${Number(settings.defaultVolume)}%`;
  if (settingDarkMode) settingDarkMode.checked = Boolean(settings.darkMode);
  if (settingStageTheme) settingStageTheme.value = settings.stageTheme || 'charcoal';
  if (settingShowAlbums) settingShowAlbums.checked = settings.showAlbums !== false;

  document.body.setAttribute('data-stage', settings.stageTheme || 'charcoal');
  document.body.classList.toggle('hide-album-subtitles', settings.showAlbums === false);
  document.body.classList.toggle('dark-mode', Boolean(settings.darkMode));

  const vol = Number(settings.defaultVolume);
  volumeSlider.value = vol;
  expandedVolumeSlider.value = vol;
  syncSliderFill(volumeSlider);
  syncSliderFill(expandedVolumeSlider);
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
  expandedVolumeSlider.value = val;
  syncSliderFill(settingDefaultVolume);
  syncSliderFill(volumeSlider);
  syncSliderFill(expandedVolumeSlider);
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
  document.body.setAttribute('data-stage', settings.stageTheme || 'charcoal');
  saveSettings();
});

settingShowAlbums?.addEventListener('change', (e) => {
  settings.showAlbums = e.target.checked;
  document.body.classList.toggle('hide-album-subtitles', settings.showAlbums === false);
  saveSettings();
});

settingsExportCacheBtn?.addEventListener('click', () => {
  const dump = {};
  CACHE_KEYS.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (raw !== null) dump[key] = raw;
  });
  const payload = {
    app: 'Munkify',
    version: 2,
    exportedAt: new Date().toISOString(),
    data: dump
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `munkify-backup-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});

settingsImportCacheBtn?.addEventListener('click', () => {
  settingsImportCacheInput?.click();
});

settingsImportCacheInput?.addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const sourceMap = parsed && typeof parsed.data === 'object' && parsed.data ? parsed.data : parsed;
    if (!sourceMap || typeof sourceMap !== 'object') {
      throw new Error('Invalid backup format');
    }
    let restoredCount = 0;
    CACHE_KEYS.forEach((key) => {
      if (!Object.prototype.hasOwnProperty.call(sourceMap, key)) return;
      const val = sourceMap[key];
      const serialized = typeof val === 'string' ? val : JSON.stringify(val);
      localStorage.setItem(key, serialized);
      restoredCount += 1;
    });
    if (!restoredCount) {
      throw new Error('No Munkify cache entries found in file');
    }

    settings = { ...defaultSettings, ...(safeReadJSON('munkify_settings', {}) || {}) };
    playlists = Array.isArray(safeReadJSON('munkify_playlists', []))
      ? safeReadJSON('munkify_playlists', [])
      : [];
    likedTracks = Array.isArray(safeReadJSON('likedTracks', []))
      ? safeReadJSON('likedTracks', [])
      : [];
    currentUser = safeReadJSON('munkify_user', null);
    savedSidebarWidth = Number(localStorage.getItem('munkify_sidebar_width')) || DEFAULT_SIDEBAR_WIDTH;
    activePlaylistId = null;

    applySidebarWidth(savedSidebarWidth);
    applySettings();
    updateAuthUI();
    renderRecentlyPlayed();
    renderPlaylistsView();
    renderLibraryView();
    renderLikedView();
    renderCatalogShelves();
    scheduleCloudSync();
    alert(`Restored ${restoredCount} saved cache entries.`);
  } catch (err) {
    alert(`Could not import backup: ${err?.message || 'Invalid JSON file'}`);
  }
});

settingsClearRecentBtn?.addEventListener('click', () => {
  localStorage.removeItem('niche-music-recent');
  renderRecentlyPlayed();
  scheduleCloudSync();
});

settingsResetAllBtn?.addEventListener('click', () => {
  if (!confirm('Reset your profile, liked songs, playlists, recent tracks, and settings?')) return;
  localStorage.clear();
  localStorage.setItem('munkify_dark_default_v2', '1');
  currentUser = null;
  likedTracks = [];
  playlists = [];
  activePlaylistId = null;
  settings = { ...defaultSettings };
  applySidebarWidth(DEFAULT_SIDEBAR_WIDTH);
  applySettings();
  updateAuthUI();
  renderRecentlyPlayed();
  renderPlaylistsView();
  renderLibraryView();
  renderLikedView();
  renderCatalogShelves();
});

// ==========================================
// Navigation & Views (Desktop + Spotify Mobile Tabs)
// ==========================================
function switchView(viewName) {
  currentView = viewName;

  document.querySelectorAll('.nav-btn, .mobile-tab-btn').forEach((btn) => {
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

document.querySelectorAll('.nav-btn, .mobile-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.view));
});

sidebarToggleBtn?.addEventListener('click', () => {
  switchView(currentView === 'settings' ? 'catalog' : 'settings');
});

mobileSettingsBtn?.addEventListener('click', () => {
  switchView(currentView === 'settings' ? 'catalog' : 'settings');
});

mobileProfileBtn?.addEventListener('click', openAccountModal);
settingsSupabaseBtn?.addEventListener('click', openAccountModal);

mobileBrandHome?.addEventListener('click', () => switchView('catalog'));
backFromSettingsBtn?.addEventListener('click', () => switchView('catalog'));
backFromArtistBtn?.addEventListener('click', () => switchView('catalog'));
brandLogoHome?.addEventListener('click', () => switchView('catalog'));

document.querySelector('#playAllLikedBtn')?.addEventListener('click', () => {
  const cleanLiked = filterCleanTracks(likedTracks);
  if (cleanLiked.length) playSong(cleanLiked[0], cleanLiked);
});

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
  closeNowPlaying();
  switchView('artist');

  artistHeroContainer.innerHTML = `
    <img class="artist-hero-avatar" src="${fallbackArtwork}" alt="${cleanArtist}" />
    <div class="artist-hero-info">
      <div class="artist-hero-tag">Artist</div>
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

artistNameEl?.addEventListener('click', (e) => {
  if (window.innerWidth <= 768) return;
  if (currentTrackObj?.artistName) {
    e.stopPropagation();
    openArtistPage(currentTrackObj.artistName, currentTrackObj.artworkUrl100);
  }
});

// ==========================================
// Supabase Accounts & Cloud Sync
// ==========================================
function setAuthStatus(message) {
  if (authStatusMsg) authStatusMsg.textContent = message || '';
}

function populateSupabaseConfigInputs() {
  if (!sbSync) return;
  const cfg = sbSync.loadConfig();
  if (sbUrlInput) sbUrlInput.value = cfg?.url || '';
  if (sbAnonKeyInput) sbAnonKeyInput.value = cfg?.anonKey || '';
}

function updateAuthUI() {
  const cfg = sbSync?.loadConfig?.();
  if (supabaseStatusDesc) {
    if (currentUser && currentUser.provider === 'supabase') {
      supabaseStatusDesc.textContent = `Signed in as ${currentUser.email || currentUser.name} — library, liked songs, and playlists sync automatically.`;
    } else if (cfg) {
      supabaseStatusDesc.textContent = 'Supabase connected. Sign in or create an account to sync across devices.';
    } else {
      supabaseStatusDesc.textContent = 'Connect your Supabase project to sync accounts, library, liked songs, and playlists.';
    }
  }

  if (currentUser && (currentUser.name || currentUser.email)) {
    const label = currentUser.name || currentUser.email.split('@')[0];
    const avatarUrl =
      currentUser.picture ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(label)}&background=141414&color=ffffff`;
    authSignedOut.style.display = 'none';
    authSignedIn.style.display = 'flex';
    userNameDisplay.textContent = label;
    userEmailDisplay.textContent =
      currentUser.provider === 'supabase'
        ? currentUser.email || 'Supabase Sync Active'
        : currentUser.email || 'Signed in';
    userAvatarEl.src = avatarUrl;
    if (mobileProfileBtn) {
      mobileProfileBtn.innerHTML = `<img src="${avatarUrl}" alt="${label}" style="width:100%;height:100%;object-fit:cover;" />`;
    }
  } else {
    authSignedOut.style.display = 'flex';
    authSignedIn.style.display = 'none';
    if (mobileProfileBtn) {
      mobileProfileBtn.innerHTML = '<i data-lucide="user"></i>';
    }
  }
  refreshIcons();
}

function openAccountModal() {
  populateSupabaseConfigInputs();
  setAuthStatus('');
  oauthModal.style.display = 'flex';
  refreshIcons();
}

async function hydrateFromSupabaseCloud() {
  if (!sbSync) return;
  try {
    const remote = await sbSync.pullUserData();
    if (!remote) {
      // Seed new cloud row if user already has local state
      if (playlists.length || likedTracks.length) {
        await sbSync.pushUserDataNow(getCloudPayload());
      }
      return;
    }
    if (Array.isArray(remote.playlists)) {
      playlists = remote.playlists;
      localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
    }
    if (Array.isArray(remote.liked_tracks)) {
      likedTracks = remote.liked_tracks;
      localStorage.setItem('likedTracks', JSON.stringify(likedTracks));
    }
    if (remote.settings && typeof remote.settings === 'object' && Object.keys(remote.settings).length > 0) {
      settings = { ...defaultSettings, ...remote.settings };
      localStorage.setItem('munkify_settings', JSON.stringify(settings));
      applySettings();
    }
    if (Array.isArray(remote.recent_tracks)) {
      localStorage.setItem('niche-music-recent', JSON.stringify(remote.recent_tracks));
      renderRecentlyPlayed();
    }
    renderPlaylistsView();
    renderLibraryView();
    renderLikedView();
    renderCatalogShelves();
  } catch (err) {
    setAuthStatus(`Sync note: ${err?.message || 'Unable to pull remote data.'}`);
  }
}

async function restoreSupabaseSession() {
  if (!sbSync) return;
  const user = await sbSync.getSessionUser();
  if (!user) return;
  const displayName =
    user.user_metadata?.display_name || (user.email ? user.email.split('@')[0] : 'Listener');
  currentUser = {
    id: user.id,
    name: displayName,
    email: user.email || '',
    picture: '',
    provider: 'supabase'
  };
  localStorage.setItem('munkify_user', JSON.stringify(currentUser));
  updateAuthUI();
  await hydrateFromSupabaseCloud();
}

profileSetupBtn?.addEventListener('click', openAccountModal);

closeOauthModal?.addEventListener('click', () => {
  oauthModal.style.display = 'none';
});
oauthModal?.addEventListener('click', (e) => {
  if (e.target === oauthModal) oauthModal.style.display = 'none';
});

sbSaveConfigBtn?.addEventListener('click', () => {
  if (!sbSync) return;
  const url = sbUrlInput?.value.trim() || '';
  const anonKey = sbAnonKeyInput?.value.trim() || '';
  if (!url || !anonKey) {
    setAuthStatus('Enter both your Supabase Project URL and Anon Public Key.');
    return;
  }
  const client = sbSync.saveConfig(url, anonKey);
  if (client) {
    setAuthStatus('Supabase connection saved. You can now sign in or create an account.');
  } else {
    setAuthStatus('Saved credentials, waiting for Supabase client library to load.');
  }
  updateAuthUI();
});

quickAuthForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const emailVal = authEmailInput?.value.trim() || '';
  const passVal = authPasswordInput?.value || '';
  if (!emailVal || !passVal) return;
  if (!sbSync || !sbSync.getClient()) {
    setAuthStatus('Save your Supabase URL and Anon Key first.');
    return;
  }
  try {
    setAuthStatus('Signing in...');
    const data = await sbSync.signIn(emailVal, passVal);
    const user = data?.user;
    const displayName =
      user?.user_metadata?.display_name || authNameInput?.value.trim() || emailVal.split('@')[0];
    currentUser = {
      id: user?.id || '',
      name: displayName,
      email: user?.email || emailVal,
      picture: '',
      provider: 'supabase'
    };
    localStorage.setItem('munkify_user', JSON.stringify(currentUser));
    updateAuthUI();
    await hydrateFromSupabaseCloud();
    setAuthStatus('Signed in and synced.');
    quickAuthForm.reset();
    setTimeout(() => {
      oauthModal.style.display = 'none';
    }, 450);
  } catch (err) {
    setAuthStatus(err?.message || 'Could not sign in.');
  }
});

sbSignUpBtn?.addEventListener('click', async () => {
  const nameVal = authNameInput?.value.trim() || '';
  const emailVal = authEmailInput?.value.trim() || '';
  const passVal = authPasswordInput?.value || '';
  if (!emailVal || passVal.length < 6) {
    setAuthStatus('Enter a valid email and a password of at least 6 characters.');
    return;
  }
  if (!sbSync || !sbSync.getClient()) {
    setAuthStatus('Save your Supabase URL and Anon Key first.');
    return;
  }
  try {
    setAuthStatus('Creating account...');
    const data = await sbSync.signUp(emailVal, passVal, nameVal || emailVal.split('@')[0]);
    const user = data?.user;
    if (data?.session && user) {
      currentUser = {
        id: user.id,
        name: nameVal || emailVal.split('@')[0],
        email: user.email || emailVal,
        picture: '',
        provider: 'supabase'
      };
      localStorage.setItem('munkify_user', JSON.stringify(currentUser));
      updateAuthUI();
      await sbSync.pushUserDataNow(getCloudPayload()).catch(() => {});
      setAuthStatus('Account created and synced.');
      quickAuthForm.reset();
      setTimeout(() => {
        oauthModal.style.display = 'none';
      }, 450);
    } else {
      setAuthStatus('Account created! Check your email to confirm, then click Sign In.');
    }
  } catch (err) {
    setAuthStatus(err?.message || 'Could not create account.');
  }
});

signOutBtn?.addEventListener('click', async () => {
  if (sbSync) await sbSync.signOut();
  currentUser = null;
  localStorage.removeItem('munkify_user');
  updateAuthUI();
});

// ==========================================
// Spotify Playlist Link Importer
// ==========================================
function parseSpotifyPlaylistId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  const uriMatch = raw.match(/spotify:playlist:([a-zA-Z0-9]{15,32})/);
  if (uriMatch) return uriMatch[1];
  const urlMatch = raw.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/([a-zA-Z0-9]{15,32})/i);
  if (urlMatch) return urlMatch[1];
  if (/^[a-zA-Z0-9]{22}$/.test(raw)) return raw;
  return null;
}

async function fetchTextWithCorsFallback(targetUrl) {
  const attempts = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(targetUrl)}`,
    `https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`,
    targetUrl
  ];
  let lastError = null;
  for (const url of attempts) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const text = await res.text();
        if (text && text.length > 200) return text;
      }
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Unable to reach Spotify playlist embed.');
}

async function importSpotifyPlaylistByLink(linkText) {
  const playlistId = parseSpotifyPlaylistId(linkText);
  if (!playlistId) {
    throw new Error('Paste a valid Spotify playlist link (open.spotify.com/playlist/...).');
  }

  const embedUrl = `https://open.spotify.com/embed/playlist/${playlistId}`;
  const html = await fetchTextWithCorsFallback(embedUrl);
  const match = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  if (!match || !match[1]) {
    throw new Error('Could not read playlist tracks. Ensure the playlist is public.');
  }

  const nextData = JSON.parse(match[1]);
  const entity =
    nextData?.props?.pageProps?.state?.data?.entity ||
    nextData?.props?.pageProps?.state?.data?.playlist ||
    null;

  if (!entity || !Array.isArray(entity.trackList) || !entity.trackList.length) {
    throw new Error('No tracks found in that Spotify playlist.');
  }

  const coverSources = entity.coverArt?.sources || [];
  const playlistCover = coverSources[0]?.url || '/munkify.png';
  let skippedExplicit = 0;

  const importedTracks = [];
  entity.trackList.forEach((entry, idx) => {
    const isExp = Boolean(entry.isExplicit);
    const title = String(entry.title || '').trim();
    const artist = String(entry.subtitle || 'Unknown Artist')
      .replace(/\u00a0/g, ' ')
      .trim();
    if (!title) return;
    if (isExp || EXPLICIT_REGEX.test(title)) {
      skippedExplicit += 1;
      return;
    }
    importedTracks.push(
      normalizeTrack({
        id: `sp-${playlistId}-${idx}-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        title,
        artist,
        album: entity.name || 'Spotify Import',
        artwork: playlistCover,
        duration: Number(entry.duration) > 0 ? Math.round(Number(entry.duration) / 1000) : 0,
        explicit: false,
        trackExplicitness: 'notExplicit'
      })
    );
  });

  if (!importedTracks.length) {
    throw new Error('All tracks in that playlist were filtered out as explicit.');
  }

  const newPlaylist = {
    id: `pl-sp-${Date.now()}`,
    name: String(entity.name || 'Spotify Playlist').trim(),
    subtitle: 'Imported from Spotify',
    tracks: importedTracks
  };

  playlists.unshift(newPlaylist);
  activePlaylistId = newPlaylist.id;
  savePlaylistsState();
  renderPlaylistsView();
  renderLibraryView();

  return { playlist: newPlaylist, skippedExplicit };
}

function openSpotifyImportModal() {
  if (!spotifyImportModal) return;
  if (spotifyImportStatus) spotifyImportStatus.textContent = '';
  spotifyImportModal.style.display = 'flex';
  spotifyImportModal.setAttribute('aria-hidden', 'false');
  spotifyLinkInput?.focus();
  refreshIcons();
}

function closeSpotifyImportModal() {
  if (!spotifyImportModal) return;
  spotifyImportModal.style.display = 'none';
  spotifyImportModal.setAttribute('aria-hidden', 'true');
}

importSpotifyBtn?.addEventListener('click', openSpotifyImportModal);
libraryImportSpotifyBtn?.addEventListener('click', openSpotifyImportModal);
closeSpotifyImportBtn?.addEventListener('click', closeSpotifyImportModal);
spotifyImportModal?.addEventListener('click', (event) => {
  if (event.target === spotifyImportModal) closeSpotifyImportModal();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && spotifyImportModal?.style.display === 'flex') {
    closeSpotifyImportModal();
  }
});

spotifyImportForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const link = spotifyLinkInput?.value.trim() || '';
  if (!link) return;
  if (spotifyImportSubmitBtn) spotifyImportSubmitBtn.disabled = true;
  if (spotifyImportStatus) spotifyImportStatus.textContent = 'Importing non-explicit tracks from Spotify...';
  try {
    const { playlist, skippedExplicit } = await importSpotifyPlaylistByLink(link);
    const note =
      skippedExplicit > 0
        ? `Imported "${playlist.name}" (${playlist.tracks.length} clean tracks, ${skippedExplicit} explicit skipped).`
        : `Imported "${playlist.name}" (${playlist.tracks.length} tracks).`;
    if (spotifyImportStatus) spotifyImportStatus.textContent = note;
    spotifyImportForm.reset();
    setTimeout(closeSpotifyImportModal, 700);
  } catch (err) {
    if (spotifyImportStatus) {
      spotifyImportStatus.textContent = err?.message || 'Unable to import Spotify playlist.';
    }
  } finally {
    if (spotifyImportSubmitBtn) spotifyImportSubmitBtn.disabled = false;
  }
});

// ==========================================
// Music Engine Bindings (YouTube IFrame API)
// ==========================================
function setPlayButtonIcon(playing) {
  playPauseBtn.innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i>`;
  expandedPlayPauseBtn.innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i>`;
  refreshIcons();
}

function updatePlayerLikeStatus() {
  const liked = currentTrackObj ? isTrackLiked(currentTrackObj) : false;
  [playerLikeBtn, expandedLikeBtn].forEach((btn) => {
    if (!btn) return;
    btn.classList.toggle('liked', liked);
  });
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
  updatePlayerLikeStatus();
  renderExpandedQueue();
}

function renderExpandedQueue() {
  if (!expandedQueueList) return;
  const state = engine?.getState();
  const queue = state?.queue || [];
  if (expandedQueueCount) {
    expandedQueueCount.textContent = `${queue.length} ${queue.length === 1 ? 'track' : 'tracks'}`;
  }
  expandedQueueList.innerHTML = '';
  if (!queue.length) {
    expandedQueueList.innerHTML = `<div class="empty-state-msg" style="color: var(--ink-muted); font-size: 12px;">Pick any song to fill your queue.</div>`;
    return;
  }

  queue.forEach((raw, idx) => {
    const item = normalizeTrack(raw);
    if (!item) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `np-queue-item ${idx === state?.index ? 'is-active' : ''}`;
    btn._ctxPayload = { type: 'track', track: item, queue };
    btn.innerHTML = `
      <img src="${item.artworkUrl100}" alt="${item.trackName}" />
      <div class="np-queue-meta">
        <div class="np-queue-title">${item.trackName}</div>
        <div class="np-queue-sub">${item.artistName}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      if (engine) engine.playAt(idx);
    });
    expandedQueueList.appendChild(btn);
  });
}

function playSong(trackInput, queueList = null) {
  const norm = normalizeTrack(trackInput);
  if (!norm || !isCleanTrack(norm)) return;

  syncPlayerUIWithTrack(norm);
  progressBar.style.width = '0%';
  expandedProgressBar.style.width = '0%';
  if (miniProgressBar) miniProgressBar.style.width = '0%';
  currentTimeSpan.textContent = '0:00';
  expandedCurrentTime.textContent = '0:00';
  setPlayButtonIcon(true);

  if (!engine) return;
  if (engine.audio) engine.audio.loop = isLooping;

  const sourceQueue =
    Array.isArray(queueList) && queueList.length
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
      renderExpandedQueue();
      scheduleCloudSync();
    } else if (type === 'pause' || type === 'stop') {
      setPlayButtonIcon(false);
    } else if (type === 'time') {
      if (isDragging) return;
      const cur = Number(snapshot.time) || 0;
      const dur = Number(snapshot.duration) || 0;
      currentTimeSpan.textContent = formatTime(cur);
      expandedCurrentTime.textContent = formatTime(cur);
      if (totalTimeSpan) totalTimeSpan.textContent = formatTime(dur);
      expandedDuration.textContent = formatTime(dur);
      if (dur > 0) {
        const progress = `${Math.min(100, (cur / dur) * 100)}%`;
        progressBar.style.width = progress;
        expandedProgressBar.style.width = progress;
        if (miniProgressBar) miniProgressBar.style.width = progress;
      }
    } else if (type === 'volume') {
      const pct = Math.round((Number(snapshot.volume) || 0) * 100);
      if (!isDragging) {
        volumeSlider.value = pct;
        expandedVolumeSlider.value = pct;
        syncSliderFill(volumeSlider);
        syncSliderFill(expandedVolumeSlider);
      }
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
    if (totalTimeSpan) totalTimeSpan.textContent = formatTime(initial.duration || 0);
    expandedDuration.textContent = formatTime(initial.duration || 0);
    if (initial.duration > 0) {
      const progress = `${Math.min(100, ((initial.time || 0) / initial.duration) * 100)}%`;
      progressBar.style.width = progress;
      expandedProgressBar.style.width = progress;
      if (miniProgressBar) miniProgressBar.style.width = progress;
    }
  }
}

playPauseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!engine) return;
  const snap = engine.getState();
  if (!snap.track && trendingTracks.length > 0) {
    playSong(trendingTracks[0], trendingTracks);
    return;
  }
  engine.toggle();
});

playerLikeBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (currentTrackObj) toggleLikeTrack(currentTrackObj);
});

expandedLikeBtn?.addEventListener('click', () => {
  if (currentTrackObj) toggleLikeTrack(currentTrackObj);
});

playerAddPlaylistBtn?.addEventListener('click', () => {
  openPlaylistPicker(currentTrackObj || null);
});

expandedAddPlaylistBtn?.addEventListener('click', () => {
  openPlaylistPicker(currentTrackObj || null);
});

expandedPlayPauseBtn.addEventListener('click', () => playPauseBtn.click());
document.querySelector('#expandedPrevBtn').addEventListener('click', () => prevBtn.click());
document.querySelector('#expandedNextBtn').addEventListener('click', () => nextBtn.click());
expandedVolumeBtn.addEventListener('click', () => volumeBtn.click());
expandedVolumeSlider.addEventListener('input', (e) => {
  syncSliderFill(expandedVolumeSlider);
  volumeSlider.value = e.target.value;
  syncSliderFill(volumeSlider);
  volumeSlider.dispatchEvent(new Event('input', { bubbles: true }));
});
expandedLoopToggle.addEventListener('click', () => loopToggle.click());
expandedArtistName.addEventListener('click', () => {
  if (currentTrackObj?.artistName) {
    openArtistPage(currentTrackObj.artistName, currentTrackObj.artworkUrl100);
  }
});

function openNowPlaying() {
  nowPlayingView.style.display = 'flex';
  nowPlayingView.setAttribute('aria-hidden', 'false');
  renderExpandedQueue();
  refreshIcons();
}

function closeNowPlaying() {
  nowPlayingView.style.display = 'none';
  nowPlayingView.setAttribute('aria-hidden', 'true');
}

document.querySelector('#openNowPlayingBtn')?.addEventListener('click', openNowPlaying);
expandPlayerBtn?.addEventListener('click', openNowPlaying);
playerMetaTap?.addEventListener('click', () => {
  if (window.innerWidth <= 768) openNowPlaying();
});
document.querySelector('#closeNowPlayingBtn')?.addEventListener('click', closeNowPlaying);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nowPlayingView.style.display === 'flex') closeNowPlaying();
});

prevBtn.addEventListener('click', () => engine?.prev());
nextBtn.addEventListener('click', () => engine?.next());

volumeBtn.addEventListener('click', () => engine?.toggleMute());
volumeSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value) || 0;
  syncSliderFill(volumeSlider);
  expandedVolumeSlider.value = val;
  syncSliderFill(expandedVolumeSlider);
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
  if (miniProgressBar) miniProgressBar.style.width = progress;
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
// Likes, Library & Playlists (Starts Empty for New Users)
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
  saveLikedState();

  updatePlayerLikeStatus();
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
  const selectable = getAllDisplayPlaylists();

  selectable.forEach((playlist) => {
    const alreadyAdded =
      pendingPlaylistTrack &&
      playlist.tracks.some(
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
        savePlaylistsState();
        playlistPickerStatus.textContent = `Added to ${playlist.name}`;
        renderPlaylistPicker();
        renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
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
  savePlaylistsState();
  newPlaylistForm.reset();
  closePlaylistPicker();
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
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

mobileSearchInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const query = mobileSearchInput.value.trim();
    if (query.length > 0) {
      searchSongs(query, { showDropdown: false, updateView: true });
    }
  }
});

mobileSearchBtn?.addEventListener('click', () => {
  const query = mobileSearchInput?.value.trim() || '';
  if (query.length > 0) {
    searchSongs(query, { showDropdown: false, updateView: true });
  } else {
    mobileSearchInput?.focus();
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
    el._ctxPayload = { type: 'track', track: item, queue: results };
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
// Non-Explicit Catalog Feeds & Rendering (YouTube playback + direct feed art)
// ==========================================
async function fetchTrendingFeed() {
  try {
    const response = await fetch(
      'https://itunes.apple.com/us/rss/topsongs/limit=40/explicit=false/json'
    );
    const data = await response.json();
    const entries = data.feed?.entry || [];

    const parsed = entries
      .map((entry) => {
        const contentAdvisory = entry['im:contentType']?.attributes?.term || '';
        const images = entry['im:image'] || [];
        const bestArt = (images[2] && images[2].label) || (images[images.length - 1] && images[images.length - 1].label) || '/munkify.png';
        return normalizeTrack({
          id: entry.id?.attributes?.['im:id'] || '',
          title: entry['im:name']?.label || 'Untitled',
          artist: entry['im:artist']?.label || 'Unknown Artist',
          album: entry['im:collection']?.['im:name']?.label || 'Single',
          artwork: bestArt,
          trackExplicitness: contentAdvisory.toLowerCase() === 'explicit' ? 'explicit' : 'notExplicit'
        });
      })
      .filter(Boolean);

    trendingTracks = filterCleanTracks(parsed);
    recommendedTracks = trendingTracks.slice(8, 16);
    popularArtists = buildArtistsFromTracks(trendingTracks);
    activeQueue = [...trendingTracks];

    renderCatalogShelves();
  } catch {
    trendingTracks = [
      normalizeTrack({
        id: 'weeknd-blinding-lights',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        album: 'After Hours',
        artwork: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&h=400&fit=crop',
        trackExplicitness: 'notExplicit'
      }),
      normalizeTrack({
        id: 'stay-laroi-bieber',
        title: 'Stay',
        artist: 'The Kid LAROI & Justin Bieber',
        album: 'F*CK LOVE 3',
        artwork: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop',
        trackExplicitness: 'notExplicit'
      }),
      normalizeTrack({
        id: 'as-it-was-styles',
        title: 'As It Was',
        artist: 'Harry Styles',
        album: "Harry's House",
        artwork: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&h=400&fit=crop',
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
    card._ctxPayload = { type: 'track', track: item, queue: items };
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
    card._ctxPayload = { type: 'artist', artist };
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
          <div class="recent-title">Ready to play</div>
          <div class="recent-sub">Click any song to start</div>
        </div>
      </div>
    `;
    return;
  }

  recentItems.slice(0, 8).forEach((raw) => {
    const item = normalizeTrack(raw);
    if (!item) return;
    const row = document.createElement('div');
    row.className = 'recent-item';
    row._ctxPayload = { type: 'track', track: item, queue: recentItems.map(normalizeTrack).filter(Boolean) };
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
    const message =
      container === likedList
        ? 'Tap the heart on any song to collect your favorites here.'
        : container === queueTrackList
        ? 'Queue is empty. Drag a song here to add it.'
        : container.classList.contains('active-playlist-tracks')
        ? 'Add tracks from the catalog or search results to fill this playlist.'
        : 'Type a song or artist above to search the clean catalog.';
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
    row._ctxPayload = { type: 'track', track: item, queue: tracks };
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
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
}

function renderPlaylistsView() {
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer, { includeLikedCollection: false });
}

function buildPlaylistCoverMarkup(pl) {
  const arts = (pl.tracks || [])
    .map((t) => t.artworkUrl100)
    .filter((src) => src && src !== '/munkify.png');
  if (arts.length >= 4) {
    return `<div class="cover-box playlist-collage-box">${arts
      .slice(0, 4)
      .map((src) => `<img src="${src}" alt="${pl.name}" />`)
      .join('')}</div>`;
  }
  const cover = arts[0] || '/munkify.png';
  return `<div class="cover-box"><img src="${cover}" alt="${pl.name}" /></div>`;
}

function renderSavedPlaylistCards(grid, detailContainer, { includeLikedCollection = false } = {}) {
  grid.innerHTML = '';
  const allPlaylists = getAllDisplayPlaylists({ includeLikedCollection });

  if (!allPlaylists.length) {
    const heading = includeLikedCollection ? 'Start your library' : 'Start your first playlist';
    const sub = includeLikedCollection
      ? 'Save songs, start a playlist, or import one from Spotify.'
      : 'Build a playlist from scratch or paste a Spotify link.';
    detailContainer.innerHTML = `
      <div class="collection-empty-panel">
        <div class="collection-empty-title">${heading}</div>
        <div class="collection-empty-sub">${sub}</div>
        <div class="header-action-group" style="justify-content:center; margin-top:12px;">
          <button type="button" class="secondary-outline-btn" data-empty-import-sp>Import Spotify</button>
          <button type="button" class="primary-pill-btn" data-empty-create-pl>
            <i data-lucide="plus"></i>
            <span>New Playlist</span>
          </button>
        </div>
      </div>
    `;
    detailContainer.querySelector('[data-empty-import-sp]')?.addEventListener('click', openSpotifyImportModal);
    detailContainer.querySelector('[data-empty-create-pl]')?.addEventListener('click', () => openPlaylistPicker());
    refreshIcons();
    return;
  }

  allPlaylists.forEach((pl) => {
    const isUserPlaylist = !pl.isLikedCollection;
    const card = document.createElement('div');
    card.className = 'media-card';
    card.draggable = isUserPlaylist;
    card.dataset.playlistId = pl.id;
    if (isUserPlaylist) {
      card.dataset.playlistIndex = String(playlists.findIndex((item) => item.id === pl.id));
    }
    card._ctxPayload = { type: 'playlist', playlist: pl, isUserPlaylist };
    const subLabel = pl.subtitle
      ? `${pl.tracks.length} songs · ${pl.subtitle}`
      : `${pl.tracks.length} ${pl.tracks.length === 1 ? 'song' : 'songs'}`;
    card.innerHTML = `
      ${buildPlaylistCoverMarkup(pl)}
      <div class="card-title">${pl.name}</div>
      <div class="card-subtitle">${subLabel}</div>
    `;
    card.addEventListener('click', () => {
      activePlaylistId = pl.id;
      renderPlaylistDetail(detailContainer, allPlaylists);
    });
    grid.appendChild(card);
  });

  const targetId =
    allPlaylists.some((item) => item.id === activePlaylistId)
      ? activePlaylistId
      : allPlaylists[0] && allPlaylists[0].id;
  if (targetId) {
    activePlaylistId = targetId;
    renderPlaylistDetail(detailContainer, allPlaylists);
  } else {
    detailContainer.innerHTML = '';
  }
  refreshIcons();
}

function renderPlaylistDetail(detailContainer = playlistDetailContainer, poolOverride = null) {
  const pool = poolOverride || getAllDisplayPlaylists({ includeLikedCollection: true });
  const pl = pool.find((p) => p.id === activePlaylistId);
  if (!pl) {
    detailContainer.innerHTML = '';
    return;
  }
  detailContainer.innerHTML = `
    <div class="flex items-center justify-between gap-3 mb-3 flex-wrap">
      <h2 class="detail-section-heading" style="margin-bottom:0;">${pl.name}</h2>
      <button type="button" class="primary-pill-btn" data-play-active-pl>
        <i data-lucide="play"></i>
        <span>Play Playlist</span>
      </button>
    </div>
    <div class="active-playlist-tracks" data-drag-source="playlist" data-playlist-id="${pl.id}"></div>
  `;
  const cleanTracks = filterCleanTracks(pl.tracks || []);
  detailContainer.querySelector('[data-play-active-pl]')?.addEventListener('click', () => {
    if (cleanTracks.length) playSong(cleanTracks[0], cleanTracks);
  });
  renderTrackRows(detailContainer.querySelector('.active-playlist-tracks'), cleanTracks);
  refreshIcons();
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

// ==========================================
// Drag & Drop Reordering
// ==========================================
const dragDataType = 'application/x-munkify-item';

document.addEventListener('dragstart', (event) => {
  const row = event.target.closest('.track-row-item[draggable="true"]');
  const playlistCard = event.target.closest('.media-card[data-playlist-id][draggable="true"]');
  if (row) {
    if (!row._trackData) return;
    event.dataTransfer.setData(
      dragDataType,
      JSON.stringify({
        type: 'track',
        track: row._trackData,
        kind: row.dataset.dragSource,
        index: Number(row.dataset.trackIndex),
        playlistId: row.dataset.playlistId || ''
      })
    );
    event.dataTransfer.effectAllowed = row.dataset.dragSource === 'catalog' ? 'copy' : 'move';
    row.classList.add('is-dragging');
    return;
  }
  if (playlistCard) {
    event.dataTransfer.setData(
      dragDataType,
      JSON.stringify({
        type: 'playlist',
        playlistId: playlistCard.dataset.playlistId,
        index: Number(playlistCard.dataset.playlistIndex)
      })
    );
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
  const target = event.target.closest(
    '.track-row-item, .media-card[data-playlist-id], .active-playlist-tracks, #likedList, #queueTrackList, #libraryList[data-drag-source], #playlistsGrid[data-drag-source], .queue-modal-card'
  );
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
    else if (dragged.type === 'playlist')
      reorderPlaylists(dragged.index, Number(playlistCard.dataset.playlistIndex));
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

  const collection = event.target.closest(
    '.active-playlist-tracks, #likedList, #queueTrackList, #libraryList[data-drag-source], #playlistsGrid[data-drag-source]'
  );
  if (!collection) return;
  const kind =
    collection.dataset.dragSource || (collection.classList.contains('active-playlist-tracks') ? 'playlist' : '');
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
  const insertAt =
    targetIndex === tracks.length ? tracks.length - 1 : fromIndex < targetIndex ? targetIndex - 1 : targetIndex;
  tracks.splice(insertAt, 0, track);

  if (kind === 'liked') {
    saveLikedState();
    renderLikedView();
  } else if (kind === 'playlist') {
    savePlaylistsState();
    renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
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
  savePlaylistsState();
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
}

function addTrackToLiked(track, insertIndex = null) {
  if (!track || likedTracks.some((item) => item.id === track.id)) return;
  if (insertIndex === null || insertIndex > likedTracks.length) likedTracks.push(track);
  else likedTracks.splice(Math.max(0, insertIndex), 0, track);
  saveLikedState();
  renderLikedView();
}

function insertIntoQueue(track, insertIndex) {
  if (!engine || !track) return;
  const state = engine.getState();
  const queue = state.queue.slice();
  const safeIndex = Math.max(0, Math.min(insertIndex, queue.length));
  queue.splice(safeIndex, 0, track);
  const activeIndex = state.index >= safeIndex ? state.index + 1 : state.index;
  engine.setQueue(queue, Math.max(0, activeIndex), state.playing, state.time);
  renderQueue();
  renderExpandedQueue();
}

function reorderPlaylists(fromIndex, targetIndex) {
  if (
    fromIndex === targetIndex ||
    fromIndex < 0 ||
    targetIndex < 0 ||
    fromIndex >= playlists.length ||
    targetIndex > playlists.length
  )
    return;
  const [playlist] = playlists.splice(fromIndex, 1);
  const insertAt =
    targetIndex === playlists.length + 1
      ? playlists.length
      : fromIndex < targetIndex
      ? targetIndex - 1
      : targetIndex;
  playlists.splice(insertAt, 0, playlist);
  savePlaylistsState();
  renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
  renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
}

document.querySelector('#createPlaylistBtn')?.addEventListener('click', () => openPlaylistPicker());
document.querySelector('#libraryCreatePlaylistBtn')?.addEventListener('click', () => openPlaylistPicker());

// ==========================================
// Sidebar-Styled Right-Click Context Menu
// ==========================================
function hideContextMenu() {
  if (!contextMenuEl) return;
  contextMenuEl.style.display = 'none';
  contextMenuEl.setAttribute('aria-hidden', 'true');
  contextMenuEl.innerHTML = '';
}

function openContextMenu(x, y, config) {
  if (!contextMenuEl || !config) return;
  const headerHtml = config.title
    ? `
      <div class="ctx-header">
        <img class="ctx-thumb" src="${config.artwork || '/munkify.png'}" alt="" />
        <div class="ctx-meta">
          <div class="ctx-title">${config.title}</div>
          <div class="ctx-sub">${config.subtitle || 'Munkify'}</div>
        </div>
      </div>
    `
    : '';

  const list = document.createElement('div');
  list.className = 'ctx-list';

  config.items.forEach((entry) => {
    if (entry.divider) {
      const sep = document.createElement('div');
      sep.className = 'ctx-divider';
      list.appendChild(sep);
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `ctx-item ${entry.danger ? 'is-danger' : ''}`;
    btn.setAttribute('role', 'menuitem');
    btn.innerHTML = `<span>${entry.label}</span><i data-lucide="${entry.icon}"></i>`;
    btn.addEventListener('click', () => {
      hideContextMenu();
      entry.action?.();
    });
    list.appendChild(btn);
  });

  contextMenuEl.innerHTML = headerHtml;
  contextMenuEl.appendChild(list);
  contextMenuEl.style.display = 'block';
  contextMenuEl.setAttribute('aria-hidden', 'false');
  refreshIcons();

  const rect = contextMenuEl.getBoundingClientRect();
  const pad = 10;
  const clampedX = Math.min(window.innerWidth - rect.width - pad, Math.max(pad, x));
  const clampedY = Math.min(window.innerHeight - rect.height - pad, Math.max(pad, y));
  contextMenuEl.style.left = `${clampedX}px`;
  contextMenuEl.style.top = `${clampedY}px`;
}

function buildTrackContextConfig(track, queue) {
  const liked = isTrackLiked(track);
  const state = engine?.getState();
  const nextPos = state && state.index >= 0 ? state.index + 1 : 0;
  return {
    title: track.trackName,
    subtitle: track.artistName,
    artwork: track.artworkUrl100,
    items: [
      { label: 'Play now', icon: 'play', action: () => playSong(track, queue || [track]) },
      { label: 'Play next', icon: 'list-start', action: () => insertIntoQueue(track, nextPos) },
      {
        label: 'Add to queue',
        icon: 'list-end',
        action: () => insertIntoQueue(track, engine?.getState()?.queue.length || 0)
      },
      { divider: true },
      {
        label: liked ? 'Remove from Liked' : 'Save to Liked',
        icon: 'heart',
        action: () => toggleLikeTrack(track)
      },
      { label: 'Add to playlist', icon: 'list-plus', action: () => openPlaylistPicker(track) },
      {
        label: 'Go to artist',
        icon: 'user',
        action: () => openArtistPage(track.artistName, track.artworkUrl100)
      },
      { divider: true },
      {
        label: 'Open on YouTube',
        icon: 'external-link',
        action: () => {
          const url = track.youtubeVideoId
            ? `https://www.youtube.com/watch?v=${encodeURIComponent(track.youtubeVideoId)}`
            : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${track.trackName} ${track.artistName}`)}`;
          window.open(url, '_blank', 'noopener');
        }
      },
      {
        label: 'Copy song info',
        icon: 'copy',
        action: () => navigator.clipboard?.writeText(`${track.trackName} - ${track.artistName}`).catch(() => {})
      }
    ]
  };
}

document.addEventListener('contextmenu', (event) => {
  let node = event.target;
  let payload = null;
  while (node && node !== document.body) {
    if (node._ctxPayload) {
      payload = node._ctxPayload;
      break;
    }
    node = node.parentElement;
  }

  if (!payload && (event.target.closest('.bottom-player') || event.target.closest('.now-playing-panel'))) {
    if (currentTrackObj) {
      payload = { type: 'track', track: currentTrackObj, queue: engine?.getState()?.queue || [currentTrackObj] };
    }
  }

  if (!payload) {
    hideContextMenu();
    return;
  }

  event.preventDefault();
  if (payload.type === 'track') {
    openContextMenu(event.clientX, event.clientY, buildTrackContextConfig(payload.track, payload.queue));
  } else if (payload.type === 'artist') {
    const artist = payload.artist;
    openContextMenu(event.clientX, event.clientY, {
      title: artist.name,
      subtitle: artist.subtitle || 'Artist',
      artwork: artist.artwork,
      items: [
        {
          label: 'Open artist page',
          icon: 'user',
          action: () => openArtistPage(artist.name, artist.artwork, artist.subtitle)
        },
        {
          label: 'Search clean tracks',
          icon: 'search',
          action: () => {
            switchView('search');
            searchSongs(artist.name, { showDropdown: false, updateView: true });
          }
        },
        {
          label: 'Copy artist name',
          icon: 'copy',
          action: () => navigator.clipboard?.writeText(artist.name).catch(() => {})
        }
      ]
    });
  } else if (payload.type === 'playlist') {
    const pl = payload.playlist;
    const cover = pl.tracks?.[0]?.artworkUrl100 || '/munkify.png';
    const items = [
      {
        label: 'Open playlist',
        icon: 'folder-open',
        action: () => {
          activePlaylistId = pl.id;
          if (currentView === 'library') renderLibraryView();
          else renderPlaylistsView();
        }
      },
      {
        label: 'Play playlist',
        icon: 'play',
        action: () => {
          const clean = filterCleanTracks(pl.tracks || []);
          if (clean.length) playSong(clean[0], clean);
        }
      }
    ];
    if (payload.isUserPlaylist) {
      items.push({ divider: true });
      items.push({
        label: 'Rename playlist',
        icon: 'pencil',
        action: () => {
          const nextName = prompt('Rename playlist:', pl.name);
          if (nextName && nextName.trim()) {
            pl.name = nextName.trim();
            savePlaylistsState();
            renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
            renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
          }
        }
      });
      items.push({
        label: 'Delete playlist',
        icon: 'trash-2',
        danger: true,
        action: () => {
          playlists = playlists.filter((item) => item.id !== pl.id);
          if (activePlaylistId === pl.id) activePlaylistId = null;
          savePlaylistsState();
          renderSavedPlaylistCards(libraryList, libraryPlaylistDetail, { includeLikedCollection: true });
          renderSavedPlaylistCards(playlistsGrid, playlistDetailContainer);
        }
      });
    }
    openContextMenu(event.clientX, event.clientY, {
      title: pl.name,
      subtitle: `${pl.tracks?.length || 0} songs`,
      artwork: cover,
      items
    });
  }
});

document.addEventListener('click', (event) => {
  if (contextMenuEl.style.display === 'block' && !event.target.closest('#contextMenu')) {
    hideContextMenu();
  }
});
document.addEventListener('keydown', (event) => {
  if (contextMenuEl.style.display !== 'block') return;
  if (event.key === 'Escape') {
    hideContextMenu();
  } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const items = Array.from(contextMenuEl.querySelectorAll('.ctx-item'));
    if (!items.length) return;
    event.preventDefault();
    const cur = items.indexOf(document.activeElement);
    const next = event.key === 'ArrowDown' ? (cur + 1) % items.length : (cur - 1 + items.length) % items.length;
    items[next].focus();
  }
});
window.addEventListener('resize', hideContextMenu);
document.addEventListener('scroll', hideContextMenu, true);

// ==========================================
// Boot
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  applySidebarWidth(savedSidebarWidth);
  refreshIcons();
  applySettings();
  populateSupabaseConfigInputs();
  updateAuthUI();
  updateInstallUI();
  bindMusicEngineEvents();
  renderRecentlyPlayed();
  renderPlaylistsView();
  renderLibraryView();
  fetchTrendingFeed();
  restoreSupabaseSession();
});
