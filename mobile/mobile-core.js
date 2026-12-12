(() => {
  'use strict';

  const SEARCH_EP = 'https://itunes.apple.com/search?term=';
  const EXPLICIT_RE = /\b(explicit|uncensored|dirty version|nsfw)\b/i;

  const CACHE_KEYS = [
    'munkify_settings',
    'munkify_dark_default_v2',
    'munkify_playlists',
    'likedTracks',
    'munkify_sidebar_width',
    'niche-music-state',
    'niche-music-recent',
    'niche-music-volume',
    'munkify-yt-cache-v1'
  ];

  const BROWSE_CATS = [
    { label: 'Pop', query: 'pop hits', color: '#8d2a5a' },
    { label: 'Hip-Hop', query: 'hip hop', color: '#8a4318' },
    { label: 'Indie', query: 'indie rock', color: '#1e6e50' },
    { label: 'Electronic', query: 'electronic dance', color: '#1d4f8a' },
    { label: 'Chill', query: 'chill lo-fi', color: '#3b4a6b' },
    { label: 'Workout', query: 'workout energy', color: '#9c2b23' },
    { label: 'R&B', query: 'r&b soul', color: '#5c2d7c' },
    { label: 'Rock', query: 'alternative rock', color: '#3d4547' }
  ];

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function esc(val) {
    return String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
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
    const rawArt = raw.artwork || raw.artworkUrl100 || raw.youtubeThumbnail || '';
    const art =
      typeof window.__musicArtURL === 'function'
        ? window.__musicArtURL(rawArt)
        : rawArt
        ? String(rawArt).replace('100x100', '400x400')
        : '/munkify.png';
    return {
      id: String(
        raw.id ||
          raw.trackId ||
          `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${artist.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
      ),
      source: 'yt',
      title,
      artist,
      album,
      artwork: art || '/munkify.png',
      youtubeVideoId: raw.youtubeVideoId || '',
      youtubeThumbnail: raw.youtubeThumbnail || '',
      duration:
        Number(raw.duration) ||
        (Number(raw.trackTimeMillis) > 0 ? Math.round(Number(raw.trackTimeMillis) / 1000) : 0),
      trackName: title,
      artistName: artist,
      collectionName: album,
      artworkUrl100: art || '/munkify.png',
      explicit: Boolean(raw.explicit),
      trackExplicitness: raw.explicit ? 'explicit' : raw.trackExplicitness || 'notExplicit',
      collectionExplicitness: raw.collectionExplicitness || 'notExplicit'
    };
  }

  function parseSpotifyPlaylistId(input) {
    const raw = String(input || '').trim();
    const uriMatch = raw.match(/spotify:playlist:([a-zA-Z0-9]{15,32})/);
    if (uriMatch) return uriMatch[1];
    const urlMatch = raw.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/([a-zA-Z0-9]{15,32})/i);
    if (urlMatch) return urlMatch[1];
    return /^[a-zA-Z0-9]{22}$/.test(raw) ? raw : null;
  }

  window.__MunkifyMobileCore = {
    SEARCH_EP,
    EXPLICIT_RE,
    CACHE_KEYS,
    BROWSE_CATS,
    readJSON,
    esc,
    fmtTime,
    normalizeTrack,
    parseSpotifyPlaylistId
  };
})();
