// ==========================================
// Munkify - Full-Song Clean Streaming Engine
// ==========================================

const YT_KEY = 'AIzaSyBQpYqy6P7hBtUCoTPJCEVjZKx5BzB-ItU';
const SEARCH_EP = 'https://itunes.apple.com/search?term=';
const GOOGLE_OAUTH_CLIENT_ID = '';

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

const welcomeHeading = document.querySelector('#welcomeHeading');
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
const playlistsGrid = document.querySelector('#playlistsGrid');
const playlistDetailContainer = document.querySelector('#playlistDetailContainer');

// Settings DOM
const settingAudioMode = document.querySelector('#settingAudioMode');
const settingAutoLoop = document.querySelector('#settingAutoLoop');
const settingDefaultVolume = document.querySelector('#settingDefaultVolume');
const settingVolumeValue = document.querySelector('#settingVolumeValue');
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
const seekBar = document.querySelector('#seekbar');
const progressBar = document.querySelector('#progress');
const currentTimeSpan = document.querySelector('#currentTime');
const fallbackAudio = document.querySelector('#fallbackAudio');

// Auth DOM
const authSignedOut = document.querySelector('#authSignedOut');
const authSignedIn = document.querySelector('#authSignedIn');
const googleSignInBtn = document.querySelector('#googleSignInBtn');
const oauthModal = document.querySelector('#oauthModal');
const closeOauthModal = document.querySelector('#closeOauthModal');
const quickAuthForm = document.querySelector('#quickAuthForm');
const authNameInput = document.querySelector('#authNameInput');
const authEmailInput = document.querySelector('#authEmailInput');
const userAvatarEl = document.querySelector('#userAvatar');
const userNameDisplay = document.querySelector('#userNameDisplay');
const userEmailDisplay = document.querySelector('#userEmailDisplay');
const signOutBtn = document.querySelector('#signOutBtn');

// State
let ytPlayer = null;
let ytReady = false;
let activeEngine = 'youtube'; // 'youtube' | 'html5'
let isPlaying = false;
let isMuted = false;
let isDragging = false;
let isResizingSidebar = false;
let searchTimeout = null;
let currentView = 'catalog';
let activePlaylistId = null;

let trendingTracks = [];
let recommendedTracks = [];
let popularArtists = [];
let activeQueue = [];
let currentTrackObj = null;

let savedSidebarWidth = Number(localStorage.getItem('munkify_sidebar_width')) || DEFAULT_SIDEBAR_WIDTH;

const defaultSettings = {
  audioMode: 'full',
  autoLoop: false,
  defaultVolume: 100,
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
let recentlyPlayed = JSON.parse(localStorage.getItem('munkify_recent')) || [];
let libraryTracks = JSON.parse(localStorage.getItem('munkify_library')) || [];
let playlists = JSON.parse(localStorage.getItem('munkify_playlists')) || [
  { id: 'pl-favorites', name: 'Munkify Clean Mix', tracks: [] }
];

// ==========================================
// Non-Explicit Music Filter Helpers
// ==========================================
const EXPLICIT_REGEX = /\b(explicit|uncensored|dirty version|nsfw)\b/i;

function isCleanTrack(item) {
  if (!item) return false;
  if (item.trackExplicitness && item.trackExplicitness.toLowerCase() === 'explicit') return false;
  if (item.collectionExplicitness && item.collectionExplicitness.toLowerCase() === 'explicit') return false;
  const combined = `${item.trackName || ''} ${item.collectionName || ''}`;
  if (EXPLICIT_REGEX.test(combined)) return false;
  return true;
}

function filterCleanTracks(list) {
  return (list || []).filter(isCleanTrack);
}

// ==========================================
// Lucide Icons
// ==========================================
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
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
  if (window.innerWidth <= 900 || sidebar.classList.contains('collapsed')) return;
  e.preventDefault();
  isResizingSidebar = true;
  document.body.classList.add('is-resizing-sidebar');
});

sidebarResizer?.addEventListener('dblclick', () => {
  applySidebarWidth(DEFAULT_SIDEBAR_WIDTH);
});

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
  if (settingAudioMode) settingAudioMode.value = settings.audioMode || 'full';
  if (settingAutoLoop) settingAutoLoop.checked = Boolean(settings.autoLoop);
  if (settingDefaultVolume) settingDefaultVolume.value = Number(settings.defaultVolume);
  if (settingVolumeValue) settingVolumeValue.textContent = `${Number(settings.defaultVolume)}%`;
  if (settingStageTheme) settingStageTheme.value = settings.stageTheme || 'charcoal';
  if (settingShowAlbums) settingShowAlbums.checked = settings.showAlbums !== false;

  const stageBg = stageThemeColors[settings.stageTheme] || '#262626';
  document.documentElement.style.setProperty('--surface-dark', stageBg);
  document.body.classList.toggle('hide-album-subtitles', settings.showAlbums === false);

  const vol = Number(settings.defaultVolume);
  volumeSlider.value = vol;
  setMasterVolume(vol);

  isLooping = Boolean(settings.autoLoop);
  updateLoopButtonUI();
}

function updateLoopButtonUI() {
  loopToggle.classList.toggle('loop-active', isLooping);
  loopToggle.innerHTML = `<i data-lucide="${isLooping ? 'repeat-1' : 'repeat-2'}"></i>`;
  fallbackAudio.loop = isLooping;
  refreshIcons();
}

settingAudioMode?.addEventListener('change', (e) => {
  settings.audioMode = e.target.value;
  saveSettings();
});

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
  setMasterVolume(val);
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
  recentlyPlayed = [];
  localStorage.removeItem('munkify_recent');
  renderRecentlyPlayed();
});

settingsResetAllBtn?.addEventListener('click', () => {
  if (!confirm('Reset your profile, liked songs, library, playlists, and settings?')) return;
  localStorage.clear();
  currentUser = null;
  likedTracks = [];
  recentlyPlayed = [];
  libraryTracks = [];
  playlists = [{ id: 'pl-favorites', name: 'Munkify Clean Mix', tracks: [] }];
  settings = { ...defaultSettings };
  applySidebarWidth(DEFAULT_SIDEBAR_WIDTH);
  applySettings();
  updateAuthUI();
  renderRecentlyPlayed();
  renderCatalogShelves();
});

// ==========================================
// Navigation & Views (Active Tab Enlarges & Turns Black)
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
  btn.addEventListener('click', () => {
    switchView(btn.dataset.view);
  });
});

sidebarToggleBtn?.addEventListener('click', () => {
  switchView(currentView === 'settings' ? 'catalog' : 'settings');
});

backFromSettingsBtn?.addEventListener('click', () => switchView('catalog'));
backFromArtistBtn?.addEventListener('click', () => switchView('catalog'));

collapseSidebarBtn?.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
});

brandLogoHome?.addEventListener('click', () => switchView('catalog'));
queueBtn?.addEventListener('click', () => switchView('library'));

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
        .map((item) => ({
          trackName: item.trackName,
          artistName: item.artistName,
          collectionName: item.collectionName || 'Single',
          artworkUrl100: (item.artworkUrl100 || fallbackArtwork).replace('100x100', '400x400'),
          previewUrl: item.previewUrl || '',
          trackExplicitness: item.trackExplicitness || 'notExplicit',
          collectionExplicitness: item.collectionExplicitness || 'notExplicit'
        }))
    );

    const heroImg = artistHeroContainer.querySelector('.artist-hero-avatar');
    if (heroImg && artistTracks[0]?.artworkUrl100) {
      heroImg.src = artistTracks[0].artworkUrl100;
    }

    const playAllBtn = document.querySelector('#artistPlayAllBtn');
    playAllBtn?.addEventListener('click', () => {
      if (artistTracks.length > 0) {
        activeQueue = [...artistTracks];
        playSong(artistTracks[0]);
      }
    });

    if (!artistTracks.length) {
      artistTracksList.innerHTML = `<div class="empty-state-msg">No non-explicit tracks found for ${cleanArtist}.</div>`;
      return;
    }

    renderTrackRows(artistTracksList, artistTracks.slice(0, 12));

    // Unique Clean Albums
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
// Google OAuth & User Profile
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
    welcomeHeading.textContent = `Welcome, ${currentUser.name}`;
  } else {
    authSignedOut.style.display = 'flex';
    authSignedIn.style.display = 'none';
    welcomeHeading.textContent = 'Welcome, [User]';
  }
  refreshIcons();
}

function decodeJwtPayload(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function handleGoogleCredentialResponse(response) {
  const payload = decodeJwtPayload(response.credential);
  if (payload) {
    currentUser = {
      name: payload.name || payload.given_name || 'Google User',
      email: payload.email || '',
      picture: payload.picture || '',
      provider: 'google'
    };
    localStorage.setItem('munkify_user', JSON.stringify(currentUser));
    oauthModal.style.display = 'none';
    updateAuthUI();
  }
}

function initGoogleIdentity() {
  if (!GOOGLE_OAUTH_CLIENT_ID || !window.google?.accounts?.id) return;
  try {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_OAUTH_CLIENT_ID,
      callback: handleGoogleCredentialResponse
    });
    const slot = document.querySelector('#g_id_signin_container');
    if (slot) {
      window.google.accounts.id.renderButton(slot, {
        theme: 'outline',
        size: 'large',
        shape: 'pill',
        width: 320
      });
    }
  } catch {}
}

googleSignInBtn.addEventListener('click', () => {
  if (GOOGLE_OAUTH_CLIENT_ID && window.google?.accounts?.id) {
    window.google.accounts.id.prompt();
  }
  oauthModal.style.display = 'flex';
  refreshIcons();
});

closeOauthModal.addEventListener('click', () => {
  oauthModal.style.display = 'none';
});

oauthModal.addEventListener('click', (e) => {
  if (e.target === oauthModal) oauthModal.style.display = 'none';
});

quickAuthForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const nameVal = authNameInput.value.trim();
  const emailVal = authEmailInput.value.trim();
  if (!nameVal) return;

  currentUser = {
    name: nameVal,
    email: emailVal,
    picture: '',
    provider: 'local-oauth'
  };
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
// Full-Song Dual-Engine Audio Playback
// (YouTube IFrame + Piped/Invidious Full Streams + HTML5 Audio)
// ==========================================
function loadYouTubeAPI() {
  return new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existing) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.onerror = () => reject(new Error('Failed to load YouTube API'));
      document.head.appendChild(tag);
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve();
    };
  });
}

async function initPlayer() {
  try {
    await loadYouTubeAPI();
    ytPlayer = new window.YT.Player('ytPlayer', {
      height: '135',
      width: '240',
      videoId: '',
      playerVars: {
        playsinline: 1,
        enablejsapi: 1,
        modestbranding: 1,
        rel: 0,
        origin: window.location.origin.startsWith('http') ? window.location.origin : undefined
      },
      events: {
        onReady: () => {
          ytReady = true;
          ytPlayer.setVolume(Number(volumeSlider.value) || 100);
        },
        onStateChange: (event) => {
          if (activeEngine !== 'youtube') return;
          if (event.data === window.YT.PlayerState.PLAYING) {
            isPlaying = true;
            setPlayButtonIcon(true);
          } else if (event.data === window.YT.PlayerState.PAUSED) {
            isPlaying = false;
            setPlayButtonIcon(false);
          } else if (event.data === window.YT.PlayerState.ENDED) {
            if (isLooping) {
              ytPlayer.seekTo(0, true);
              ytPlayer.playVideo();
            } else {
              playNextInQueue();
            }
          }
        },
        onError: () => {
          if (currentTrackObj) {
            playFullAudioStreamFallback(currentTrackObj);
          }
        }
      }
    });
  } catch {
    console.warn('YouTube IFrame API unavailable, using direct stream engine');
  }
}

fallbackAudio.addEventListener('play', () => {
  if (activeEngine !== 'html5') return;
  isPlaying = true;
  setPlayButtonIcon(true);
});

fallbackAudio.addEventListener('pause', () => {
  if (activeEngine !== 'html5') return;
  isPlaying = false;
  setPlayButtonIcon(false);
});

fallbackAudio.addEventListener('ended', () => {
  if (activeEngine !== 'html5') return;
  if (isLooping) {
    fallbackAudio.currentTime = 0;
    fallbackAudio.play().catch(() => {});
  } else {
    playNextInQueue();
  }
});

function setPlayButtonIcon(playing) {
  playPauseBtn.innerHTML = `<i data-lucide="${playing ? 'pause' : 'play'}"></i>`;
  refreshIcons();
}

function stopBothEngines() {
  try {
    if (ytPlayer && ytReady && typeof ytPlayer.stopVideo === 'function') {
      ytPlayer.stopVideo();
    }
  } catch {}
  try {
    fallbackAudio.pause();
    fallbackAudio.currentTime = 0;
  } catch {}
}

function togglePlayback() {
  if (!currentTrackObj && trendingTracks.length > 0) {
    playSong(trendingTracks[0]);
    return;
  }

  if (activeEngine === 'youtube' && ytPlayer && ytReady) {
    if (isPlaying) ytPlayer.pauseVideo();
    else ytPlayer.playVideo();
  } else if (activeEngine === 'html5' && fallbackAudio.src) {
    if (fallbackAudio.paused) fallbackAudio.play().catch(() => {});
    else fallbackAudio.pause();
  }
}

function playNextInQueue() {
  const list = activeQueue.length ? activeQueue : trendingTracks;
  if (!list.length || !currentTrackObj) return;
  const idx = list.findIndex(
    (t) => t.trackName === currentTrackObj.trackName && t.artistName === currentTrackObj.artistName
  );
  const nextTrack = list[(idx + 1) % list.length];
  if (nextTrack) playSong(nextTrack);
}

playPauseBtn.addEventListener('click', togglePlayback);

prevBtn.addEventListener('click', () => {
  if (activeEngine === 'youtube' && ytPlayer && ytReady) {
    const now = ytPlayer.getCurrentTime() || 0;
    ytPlayer.seekTo(Math.max(0, now - 10), true);
  } else if (activeEngine === 'html5') {
    fallbackAudio.currentTime = Math.max(0, (fallbackAudio.currentTime || 0) - 10);
  }
});

nextBtn.addEventListener('click', () => {
  playNextInQueue();
});

function setMasterVolume(val) {
  const clamped = Math.max(0, Math.min(100, Number(val)));
  fallbackAudio.volume = clamped / 100;
  if (ytPlayer && ytReady && typeof ytPlayer.setVolume === 'function') {
    ytPlayer.setVolume(clamped);
  }
}

volumeBtn.addEventListener('click', () => {
  if (isMuted) {
    isMuted = false;
    const vol = Number(volumeSlider.value) || 80;
    fallbackAudio.muted = false;
    setMasterVolume(vol);
    if (ytPlayer && ytReady) ytPlayer.unMute();
    volumeBtn.innerHTML = `<i data-lucide="volume-2"></i>`;
  } else {
    isMuted = true;
    fallbackAudio.muted = true;
    if (ytPlayer && ytReady) ytPlayer.mute();
    volumeBtn.innerHTML = `<i data-lucide="volume-x"></i>`;
  }
  refreshIcons();
});

volumeSlider.addEventListener('input', (e) => {
  const val = Number(e.target.value);
  setMasterVolume(val);
  if (val === 0) {
    isMuted = true;
    fallbackAudio.muted = true;
    if (ytPlayer && ytReady) ytPlayer.mute();
    volumeBtn.innerHTML = `<i data-lucide="volume-x"></i>`;
  } else {
    isMuted = false;
    fallbackAudio.muted = false;
    if (ytPlayer && ytReady) ytPlayer.unMute();
    volumeBtn.innerHTML = `<i data-lucide="volume-2"></i>`;
  }
  refreshIcons();
});

loopToggle.addEventListener('click', () => {
  isLooping = !isLooping;
  updateLoopButtonUI();
});

setInterval(() => {
  if (isDragging) return;
  if (activeEngine === 'youtube' && ytPlayer && ytReady && typeof ytPlayer.getCurrentTime === 'function') {
    const current = ytPlayer.getCurrentTime() || 0;
    const total = ytPlayer.getDuration() || 0;
    if (total > 0) {
      progressBar.style.width = `${(current / total) * 100}%`;
      currentTimeSpan.textContent = formatTime(current);
    }
  } else if (activeEngine === 'html5' && fallbackAudio.duration > 0) {
    const current = fallbackAudio.currentTime || 0;
    const total = fallbackAudio.duration || 0;
    progressBar.style.width = `${(current / total) * 100}%`;
    currentTimeSpan.textContent = formatTime(current);
  }
}, 250);

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function startSeek(e) {
  isDragging = true;
  dragSeek(e);
}

function dragSeek(e) {
  if (!isDragging) return;
  const rect = seekBar.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  progressBar.style.width = `${pct * 100}%`;
}

function endSeek(e) {
  if (!isDragging) return;
  isDragging = false;
  const rect = seekBar.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));

  if (activeEngine === 'youtube' && ytPlayer && ytReady && ytPlayer.getDuration) {
    const dur = ytPlayer.getDuration() || 0;
    if (dur > 0) ytPlayer.seekTo(pct * dur, true);
  } else if (activeEngine === 'html5' && fallbackAudio.duration > 0) {
    fallbackAudio.currentTime = pct * fallbackAudio.duration;
  }
}

seekBar.addEventListener('mousedown', startSeek);
document.addEventListener('mousemove', dragSeek);
document.addEventListener('mouseup', endSeek);

// ==========================================
// Full-Track Stream Resolution (Clean Version Priority)
// ==========================================
async function searchCleanVideoId(query) {
  const cleanQuery = `${query} clean official audio`;

  // 1. YouTube Data API v3
  try {
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
        cleanQuery
      )}&key=${YT_KEY}&type=video&videoEmbeddable=true&safeSearch=strict&maxResults=4`
    );
    if (res.ok) {
      const data = await res.json();
      const safeItem = (data.items || []).find(
        (it) => !EXPLICIT_REGEX.test(it.snippet?.title || '')
      );
      if (safeItem?.id?.videoId) return safeItem.id.videoId;
    }
  } catch {}

  // 2. Piped API Fallback
  const pipedInstances = [
    'https://pipedapi.kavin.rocks',
    'https://pipedapi.tokhmi.xyz',
    'https://pipedapi.adminforge.de'
  ];
  for (const host of pipedInstances) {
    try {
      const res = await fetch(
        `${host}/search?q=${encodeURIComponent(cleanQuery)}&filter=music_songs`
      );
      if (res.ok) {
        const data = await res.json();
        const first = (data.items || []).find(
          (i) => i.url && i.url.includes('v=') && !EXPLICIT_REGEX.test(i.title || '')
        );
        if (first) {
          const id = new URL('https://youtube.com' + first.url).searchParams.get('v');
          if (id) return id;
        }
      }
    } catch {}
  }

  // 3. Invidious API Fallback
  const invidiousInstances = ['https://inv.nadeko.net', 'https://invidious.nerdvpn.de'];
  for (const host of invidiousInstances) {
    try {
      const res = await fetch(
        `${host}/api/v1/search?q=${encodeURIComponent(cleanQuery)}&type=video`
      );
      if (res.ok) {
        const items = await res.json();
        const first = (items || []).find(
          (i) => i.videoId && !EXPLICIT_REGEX.test(i.title || '')
        );
        if (first?.videoId) return first.videoId;
      }
    } catch {}
  }

  return null;
}

async function resolveFullPipedAudioStream(videoId) {
  if (!videoId) return null;
  const pipedInstances = ['https://pipedapi.kavin.rocks', 'https://pipedapi.tokhmi.xyz'];
  for (const host of pipedInstances) {
    try {
      const res = await fetch(`${host}/streams/${videoId}`);
      if (res.ok) {
        const data = await res.json();
        const audioStreams = (data.audioStreams || []).sort(
          (a, b) => (b.bitrate || 0) - (a.bitrate || 0)
        );
        if (audioStreams[0]?.url) return audioStreams[0].url;
      }
    } catch {}
  }
  return null;
}

async function playFullAudioStreamFallback(track, videoId = null) {
  activeEngine = 'html5';
  try {
    if (ytPlayer && ytReady && typeof ytPlayer.stopVideo === 'function') {
      ytPlayer.stopVideo();
    }
  } catch {}

  // Try direct full-length audio stream first before 30s preview
  let streamUrl = await resolveFullPipedAudioStream(videoId);

  if (!streamUrl) {
    if (track.previewUrl) {
      streamUrl = track.previewUrl;
    } else {
      try {
        const q = `${track.trackName} ${track.artistName}`;
        const res = await fetch(
          `${SEARCH_EP}${encodeURIComponent(q)}&media=music&explicit=No&limit=1`
        );
        const data = await res.json();
        const hit = filterCleanTracks(data.results || [])[0];
        if (hit?.previewUrl) {
          track.previewUrl = hit.previewUrl;
          streamUrl = hit.previewUrl;
        }
      } catch {}
    }
  }

  if (!streamUrl) {
    isPlaying = false;
    setPlayButtonIcon(false);
    return;
  }

  fallbackAudio.src = streamUrl;
  fallbackAudio.loop = isLooping;
  fallbackAudio.muted = isMuted;
  fallbackAudio.volume = (Number(volumeSlider.value) || 100) / 100;

  try {
    await fallbackAudio.play();
    isPlaying = true;
    setPlayButtonIcon(true);
  } catch {
    isPlaying = false;
    setPlayButtonIcon(false);
  }
}

async function playSong(trackInput) {
  const track = { ...trackInput };
  if (!isCleanTrack(track)) return;

  const cleanArt = track.artworkUrl100 || '/munkify.png';
  const hiResArt = cleanArt.includes('100x100')
    ? cleanArt.replace('100x100', '400x400')
    : cleanArt;

  trackTitleEl.textContent = track.trackName;
  artistNameEl.textContent = track.artistName;
  if (albumNameEl) albumNameEl.textContent = track.collectionName || 'Single';
  albumCoverEl.src = hiResArt;
  albumCoverEl.style.display = 'block';
  if (musicIconEl) musicIconEl.style.display = 'none';

  progressBar.style.width = '0%';
  currentTimeSpan.textContent = '0:00';

  currentTrackObj = track;
  addToRecentlyPlayed(track);
  addToLibrary(track);
  localStorage.setItem('lastPlayed', JSON.stringify(track));

  stopBothEngines();
  setPlayButtonIcon(true);

  if (settings.audioMode === 'preview') {
    await playFullAudioStreamFallback(track, null);
    return;
  }

  // Always resolve full-length clean audio track
  const videoId = await searchCleanVideoId(`${track.trackName} ${track.artistName}`);
  if (videoId && ytPlayer && ytReady && typeof ytPlayer.loadVideoById === 'function') {
    activeEngine = 'youtube';
    ytPlayer.loadVideoById({ videoId, startSeconds: 0 });
    ytPlayer.playVideo();
  } else {
    await playFullAudioStreamFallback(track, videoId);
  }
}

// ==========================================
// History, Likes & Playlists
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
  if (idx > -1) {
    likedTracks.splice(idx, 1);
  } else {
    likedTracks.unshift(track);
  }
  localStorage.setItem('likedTracks', JSON.stringify(likedTracks));

  if (currentView === 'catalog') renderCatalogShelves();
  else if (currentView === 'liked') renderLikedView();
  else if (currentView === 'library') renderLibraryView();
  refreshIcons();
}

function addTrackToDefaultPlaylist(track) {
  if (!playlists.length) {
    playlists.push({ id: 'pl-favorites', name: 'Munkify Clean Mix', tracks: [] });
  }
  const target = playlists[0];
  const exists = target.tracks.some(
    (t) => t.trackName === track.trackName && t.artistName === track.artistName
  );
  if (!exists) {
    target.tracks.unshift(track);
    localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  }
  if (currentView === 'playlists') renderPlaylistsView();
}

function addToRecentlyPlayed(track) {
  recentlyPlayed = recentlyPlayed.filter(
    (t) => !(t.trackName === track.trackName && t.artistName === track.artistName)
  );
  recentlyPlayed.unshift(track);
  recentlyPlayed = recentlyPlayed.slice(0, 12);
  localStorage.setItem('munkify_recent', JSON.stringify(recentlyPlayed));
  renderRecentlyPlayed();
}

function addToLibrary(track) {
  const exists = libraryTracks.some(
    (t) => t.trackName === track.trackName && t.artistName === track.artistName
  );
  if (!exists) {
    libraryTracks.unshift(track);
    localStorage.setItem('munkify_library', JSON.stringify(libraryTracks));
  }
}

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
        .map((item) => ({
          trackName: item.trackName,
          artistName: item.artistName,
          collectionName: item.collectionName || 'Single',
          artworkUrl100: item.artworkUrl100 || '/munkify.png',
          previewUrl: item.previewUrl || '',
          trackExplicitness: item.trackExplicitness || 'notExplicit',
          collectionExplicitness: item.collectionExplicitness || 'notExplicit'
        }))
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
      playSong(item);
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
      const links = Array.isArray(entry.link) ? entry.link : [];
      const audioLink = links.find((l) => l.attributes?.type?.includes('audio'));
      const contentAdvisory = entry['im:contentType']?.attributes?.term || '';
      return {
        trackName: entry['im:name']?.label || 'Untitled',
        artistName: entry['im:artist']?.label || 'Unknown Artist',
        collectionName: entry['im:collection']?.['im:name']?.label || 'Single',
        artworkUrl100: (entry['im:image']?.[2]?.label || '/munkify.png').replace('170x170', '400x400'),
        previewUrl: audioLink?.attributes?.href || '',
        trackExplicitness: contentAdvisory.toLowerCase() === 'explicit' ? 'explicit' : 'notExplicit'
      };
    });

    trendingTracks = filterCleanTracks(parsed);
    recommendedTracks = trendingTracks.slice(8, 16);
    popularArtists = buildArtistsFromTracks(trendingTracks);
    activeQueue = [...trendingTracks];

    renderCatalogShelves();
  } catch {
    trendingTracks = [
      {
        trackName: 'Wonderwall',
        artistName: 'Oasis',
        collectionName: "(What's the Story) Morning Glory?",
        artworkUrl100: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      },
      {
        trackName: 'Blinding Lights',
        artistName: 'The Weeknd',
        collectionName: 'After Hours',
        artworkUrl100: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      },
      {
        trackName: 'As It Was',
        artistName: 'Harry Styles',
        collectionName: "Harry's House",
        artworkUrl100: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      },
      {
        trackName: 'Fast Car',
        artistName: 'Luke Combs',
        collectionName: "Gettin' Old",
        artworkUrl100: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop',
        trackExplicitness: 'notExplicit'
      }
    ];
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
        <button type="button" class="card-like-badge ${liked ? 'liked' : ''}" title="Like Track">
          <i data-lucide="heart"></i>
        </button>
      </div>
      <div class="card-title">${item.trackName}</div>
      <div class="card-subtitle hover:underline">${item.artistName}</div>
      <div class="card-meta">${item.collectionName || ''}</div>
    `;

    card.addEventListener('click', () => {
      playSong(item);
    });

    card.querySelector('.card-subtitle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openArtistPage(item.artistName, item.artworkUrl100);
    });

    const likeBtn = card.querySelector('.card-like-badge');
    likeBtn.addEventListener('click', (e) => {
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

    card.addEventListener('click', () => {
      openArtistPage(artist.name, artist.artwork, artist.subtitle);
    });

    container.appendChild(card);
  });
}

function renderRecentlyPlayed() {
  recentList.innerHTML = '';
  if (!recentlyPlayed.length) {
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

  recentlyPlayed.slice(0, 6).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'recent-item';
    row.innerHTML = `
      <img class="recent-thumb" src="${item.artworkUrl100}" alt="${item.trackName}" />
      <div class="recent-info">
        <div class="recent-title">${item.trackName} - ${item.artistName}</div>
        <div class="recent-sub">${item.collectionName || ''}</div>
      </div>
    `;
    row.addEventListener('click', () => {
      playSong(item);
    });
    recentList.appendChild(row);
  });
}

function renderTrackRows(container, tracks) {
  container.innerHTML = '';
  if (!tracks.length) {
    container.innerHTML = `<div class="empty-state-msg">No non-explicit tracks here yet.</div>`;
    return;
  }

  tracks.forEach((item, index) => {
    const liked = isTrackLiked(item);
    const row = document.createElement('div');
    row.className = 'track-row-item';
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

    row.addEventListener('click', () => playSong(item));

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
      addTrackToDefaultPlaylist(item);
    });

    container.appendChild(row);
  });
  refreshIcons();
}

function renderLikedView() {
  renderTrackRows(likedList, filterCleanTracks(likedTracks));
}

function renderLibraryView() {
  renderTrackRows(libraryList, filterCleanTracks(libraryTracks));
}

function renderPlaylistsView() {
  playlistsGrid.innerHTML = '';
  playlists.forEach((pl) => {
    const cover = pl.tracks[0]?.artworkUrl100 || '/munkify.png';
    const card = document.createElement('div');
    card.className = 'media-card';
    card.innerHTML = `
      <div class="cover-box">
        <img src="${cover}" alt="${pl.name}" />
      </div>
      <div class="card-title">${pl.name}</div>
      <div class="card-subtitle">${pl.tracks.length} songs</div>
    `;
    card.addEventListener('click', () => {
      activePlaylistId = pl.id;
      renderPlaylistDetail();
    });
    playlistsGrid.appendChild(card);
  });

  if (activePlaylistId) renderPlaylistDetail();
  else playlistDetailContainer.innerHTML = '';
}

function renderPlaylistDetail() {
  const pl = playlists.find((p) => p.id === activePlaylistId);
  if (!pl) {
    playlistDetailContainer.innerHTML = '';
    return;
  }
  playlistDetailContainer.innerHTML = `<h2 class="mb-3 text-[18px] font-bold text-white">${pl.name}</h2><div id="activePlaylistTracks"></div>`;
  renderTrackRows(document.querySelector('#activePlaylistTracks'), filterCleanTracks(pl.tracks));
}

document.querySelector('#createPlaylistBtn').addEventListener('click', () => {
  const name = prompt('Enter a new playlist name:');
  if (!name || !name.trim()) return;
  const newPl = {
    id: `pl-${Date.now()}`,
    name: name.trim(),
    tracks: []
  };
  playlists.unshift(newPl);
  activePlaylistId = newPl.id;
  localStorage.setItem('munkify_playlists', JSON.stringify(playlists));
  renderPlaylistsView();
});

// ==========================================
// Boot
// ==========================================
window.addEventListener('DOMContentLoaded', () => {
  applySidebarWidth(savedSidebarWidth);
  refreshIcons();
  applySettings();
  updateAuthUI();
  renderRecentlyPlayed();
  initPlayer();
  fetchTrendingFeed();
  setTimeout(initGoogleIdentity, 400);
});
