(function () {
  "use strict";

  var YT_KEY = "AIzaSyBQpYqy6P7hBtUCoTPJCEVjZKx5BzB-ItU";
  var STATE_KEY = "niche-music-state";
  var RECENT_KEY = "niche-music-recent";
  var VOLUME_KEY = "niche-music-volume";
  var YT_CACHE_KEY = "munkify-yt-cache-v1";
  var MAX_RECENT = 12;
  var MAX_YT_CACHE = 180;

  function artistName(track) {
    var artist = track && track.artist;
    return typeof artist === "string" ? artist : (artist && artist.name) || track && track.artistName || "";
  }

  function keyOf(track) {
    if (!track) return "";
    if (track.id != null && track.id !== "") {
      return (track.source || "yt") + ":" + String(track.id);
    }
    return "yt:" + String(track.title || track.trackName || "").toLowerCase() + "-" + artistName(track).toLowerCase();
  }

  function upgradeArt(url) {
    if (!url) return "";
    var str = String(url);
    if (str.indexOf("100x100") !== -1) {
      return str.replace("100x100", "400x400");
    }
    return str;
  }

  function artURL(url) {
    if (!url) return "/munkify.png";
    return upgradeArt(url);
  }

  function loadYTCache() {
    try {
      var parsed = JSON.parse(localStorage.getItem(YT_CACHE_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveYTCache(cache) {
    try {
      var keys = Object.keys(cache);
      if (keys.length > MAX_YT_CACHE) {
        keys.slice(0, keys.length - MAX_YT_CACHE).forEach(function (k) {
          delete cache[k];
        });
      }
      localStorage.setItem(YT_CACHE_KEY, JSON.stringify(cache));
    } catch (error) {}
  }

  function extractYTThumbnail(snippet) {
    var thumbs = snippet && snippet.thumbnails;
    if (!thumbs) return "";
    return (
      (thumbs.high && thumbs.high.url) ||
      (thumbs.medium && thumbs.medium.url) ||
      (thumbs.default && thumbs.default.url) ||
      ""
    );
  }

  function loadYouTubeAPI() {
    return new Promise(function (resolve, reject) {
      if (window.YT && window.YT.Player) {
        resolve();
        return;
      }
      var prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () {
        if (typeof prevReady === "function") {
          try {
            prevReady();
          } catch (error) {}
        }
        resolve();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        var tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        tag.onerror = function () {
          reject(new Error("Failed to load YouTube API"));
        };
        var firstScriptTag = document.getElementsByTagName("script")[0];
        if (firstScriptTag && firstScriptTag.parentNode) {
          firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
        } else {
          document.head.appendChild(tag);
        }
      }
    });
  }

  function searchYouTubeTrack(track) {
    var title = track.title || track.trackName || "";
    var artist = artistName(track);
    var cacheKey = (title + " " + artist).trim().toLowerCase();
    if (!cacheKey) return Promise.resolve(null);

    if (track.youtubeVideoId) {
      return Promise.resolve({
        videoId: track.youtubeVideoId,
        thumbnail: track.youtubeThumbnail || ""
      });
    }

    var cache = loadYTCache();
    if (cache[cacheKey] && cache[cacheKey].videoId) {
      track.youtubeVideoId = cache[cacheKey].videoId;
      if (cache[cacheKey].thumbnail) {
        track.youtubeThumbnail = cache[cacheKey].thumbnail;
      }
      return Promise.resolve(cache[cacheKey]);
    }

    var query = (title + " " + artist).trim();
    var url =
      "https://www.googleapis.com/youtube/v3/search?part=snippet&q=" +
      encodeURIComponent(query) +
      "&key=" +
      YT_KEY +
      "&type=video&maxResults=1";

    return fetch(url)
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (data && data.items && data.items.length > 0) {
          var first = data.items[0];
          var videoId = first.id && first.id.videoId;
          if (!videoId) return null;
          var thumbnail = extractYTThumbnail(first.snippet);
          var entry = { videoId: videoId, thumbnail: thumbnail };
          cache[cacheKey] = entry;
          saveYTCache(cache);
          track.youtubeVideoId = videoId;
          if (thumbnail) {
            track.youtubeThumbnail = thumbnail;
          }
          return entry;
        }
        return null;
      })
      .catch(function () {
        return null;
      });
  }

  window.__musicYTKey = YT_KEY;
  window.__musicArtistName = artistName;
  window.__musicKeyOf = keyOf;
  window.__musicArtURL = artURL;
  window.__searchYouTubeTrack = searchYouTubeTrack;

  window.__createMusicEngine = function () {
    var ytPlayer = null;
    var ytReady = false;
    var ytInitPromise = null;
    var pendingVideo = null;
    var isLooping = false;

    var state = {
      queue: [],
      index: -1,
      playing: false,
      loading: false,
      loadText: "",
      loadStart: 0,
      time: 0,
      duration: 0,
      volume: 0.85,
      loop: false
    };

    var listeners = [];
    var token = 0;
    var lastSaved = "";
    var lastVolume = 0.85;
    var saveTick = 0;
    var progressTimer = 0;
    var prefetchTimer = 0;

    function current() {
      return state.queue[state.index] || null;
    }

    function getState() {
      return {
        queue: state.queue.slice(),
        index: state.index,
        track: current(),
        playing: state.playing,
        loading: state.loading,
        loadText: state.loadText,
        loadStart: state.loadStart,
        time: state.time,
        duration: state.duration,
        volume: state.volume,
        loop: isLooping
      };
    }

    function emit(type, payload) {
      var snapshot = getState();
      var list = listeners.slice();
      for (var i = 0; i < list.length; i++) {
        try {
          list[i](type || "state", snapshot, payload);
        } catch (error) {}
      }
    }

    function on(listener) {
      if (typeof listener !== "function") return function () {};
      listeners.push(listener);
      return function () {
        listeners = listeners.filter(function (item) {
          return item !== listener;
        });
      };
    }

    function save() {
      try {
        localStorage.setItem(
          STATE_KEY,
          JSON.stringify({
            queue: state.queue,
            index: state.index,
            time: state.time,
            volume: state.volume
          })
        );
      } catch (error) {}
    }

    function restore() {
      var raw = null;
      try {
        raw = localStorage.getItem(STATE_KEY);
      } catch (error) {
        return;
      }
      if (!raw) return;
      try {
        var data = JSON.parse(raw);
        if (!data || !Array.isArray(data.queue) || !data.queue.length) return;
        state.queue = data.queue;
        state.index = Math.max(0, Math.min(Number(data.index) || 0, state.queue.length - 1));
        state.time = Math.max(0, Number(data.time) || 0);
        state.duration = Number(state.queue[state.index].duration) || 0;
        if (Number.isFinite(Number(data.volume))) {
          state.volume = Math.max(0, Math.min(1, Number(data.volume)));
        }
      } catch (error) {}
    }

    function loadRecent() {
      try {
        var parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
        return Array.isArray(parsed)
          ? parsed
              .filter(function (track) {
                return track && (track.id != null || track.title || track.trackName);
              })
              .slice(0, MAX_RECENT)
          : [];
      } catch (error) {
        return [];
      }
    }

    function saveRecent(track) {
      try {
        var list = loadRecent().filter(function (item) {
          return keyOf(item) !== keyOf(track);
        });
        list.unshift(track);
        localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, MAX_RECENT)));
      } catch (error) {}
    }

    function applyVolumeToYT() {
      if (!ytPlayer || !ytReady) return;
      try {
        var pct = Math.round(state.volume * 100);
        if (typeof ytPlayer.setVolume === "function") {
          ytPlayer.setVolume(pct);
        }
        if (pct === 0 && typeof ytPlayer.mute === "function") {
          ytPlayer.mute();
        } else if (pct > 0 && typeof ytPlayer.unMute === "function") {
          ytPlayer.unMute();
        }
      } catch (error) {}
    }

    function setVolume(value, persist) {
      var amount = Math.max(0, Math.min(1, Number(value) || 0));
      state.volume = amount;
      if (amount > 0) lastVolume = amount;
      applyVolumeToYT();
      if (persist) {
        try {
          localStorage.setItem(VOLUME_KEY, String(amount));
        } catch (error) {}
      }
      emit("volume");
    }

    function toggleMute() {
      setVolume(state.volume > 0 ? 0 : lastVolume || 0.85, true);
    }

    function initVolume() {
      var saved = 0.85;
      try {
        var raw = localStorage.getItem(VOLUME_KEY);
        if (raw !== null && Number.isFinite(Number(raw))) saved = Number(raw);
      } catch (error) {}
      lastVolume = saved > 0 ? saved : 0.85;
      state.volume = Math.max(0, Math.min(1, saved));
    }

    function ensurePlayerHost() {
      var host = document.getElementById("ytPlayer");
      if (!host) {
        host = document.createElement("div");
        host.id = "ytPlayer";
        host.setAttribute("aria-hidden", "true");
        (document.body || document.documentElement).appendChild(host);
      }
      return host;
    }

    function ensureYouTubePlayer() {
      if (ytPlayer && ytReady) return Promise.resolve(ytPlayer);
      if (ytInitPromise) return ytInitPromise;

      ensurePlayerHost();
      ytInitPromise = loadYouTubeAPI()
        .then(function () {
          return new Promise(function (resolve) {
            ytPlayer = new window.YT.Player("ytPlayer", {
              height: "1",
              width: "1",
              videoId: "",
              host: "https://www.youtube-nocookie.com",
              playerVars: {
                playsinline: 1,
                enablejsapi: 1,
                modestbranding: 1,
                rel: 0,
                showinfo: 0,
                autoplay: 0
              },
              events: {
                onReady: function () {
                  ytReady = true;
                  applyVolumeToYT();
                  if (!progressTimer) {
                    progressTimer = setInterval(pollProgress, 350);
                  }
                  if (pendingVideo) {
                    var req = pendingVideo;
                    pendingVideo = null;
                    execLoadVideo(req.videoId, req.autoplay, req.startAt);
                  }
                  resolve(ytPlayer);
                },
                onStateChange: function (event) {
                  var YTState = window.YT && window.YT.PlayerState;
                  if (!YTState) return;
                  if (event.data === YTState.PLAYING) {
                    state.loading = false;
                    state.playing = true;
                    schedulePrefetch();
                    var active = current();
                    if (active && keyOf(active) !== lastSaved) {
                      lastSaved = keyOf(active);
                      saveRecent(active);
                    }
                    updateMediaSession(active);
                    emit("playing");
                  } else if (event.data === YTState.BUFFERING) {
                    state.loading = true;
                    emit("loading");
                  } else if (event.data === YTState.PAUSED) {
                    clearTimeout(prefetchTimer);
                    state.loading = false;
                    state.playing = false;
                    emit("pause");
                  } else if (event.data === YTState.ENDED) {
                    if (isLooping) {
                      try {
                        ytPlayer.seekTo(0, true);
                        ytPlayer.playVideo();
                      } catch (error) {}
                      return;
                    }
                    if (state.index >= 0 && state.index < state.queue.length - 1) {
                      state.index += 1;
                      loadCurrent(true, 0);
                      return;
                    }
                    state.playing = false;
                    emit("pause");
                  }
                },
                onError: function () {
                  state.loading = false;
                  state.playing = false;
                  emit("error", "Unable to play this YouTube video. Try another track.");
                }
              }
            });
          });
        })
        .catch(function (error) {
          ytInitPromise = null;
          state.loading = false;
          state.playing = false;
          emit("error", "YouTube player failed to load.");
          throw error;
        });

      return ytInitPromise;
    }

    function execLoadVideo(videoId, autoplay, startAt) {
      if (!ytPlayer || !ytReady) {
        pendingVideo = { videoId: videoId, autoplay: autoplay, startAt: startAt || 0 };
        ensureYouTubePlayer();
        return;
      }
      applyVolumeToYT();
      try {
        if (autoplay && typeof ytPlayer.loadVideoById === "function") {
          ytPlayer.loadVideoById({
            videoId: videoId,
            startSeconds: Math.max(0, Number(startAt) || 0)
          });
        } else if (typeof ytPlayer.cueVideoById === "function") {
          ytPlayer.cueVideoById({
            videoId: videoId,
            startSeconds: Math.max(0, Number(startAt) || 0)
          });
        }
      } catch (error) {}
    }

    function pollProgress() {
      if (!ytPlayer || !ytReady) return;
      try {
        var cur = Number(ytPlayer.getCurrentTime && ytPlayer.getCurrentTime()) || 0;
        var dur = Number(ytPlayer.getDuration && ytPlayer.getDuration()) || 0;
        if (dur > 0) {
          state.duration = dur;
        }
        if (state.playing || Math.abs(cur - state.time) > 0.25) {
          state.time = cur;
          emit("time");
          saveTick += 1;
          if (saveTick >= 15) {
            saveTick = 0;
            save();
          }
        }
      } catch (error) {}
    }

    function schedulePrefetch() {
      clearTimeout(prefetchTimer);
      prefetchTimer = setTimeout(function () {
        if (!state.playing) return;
        var upcoming = state.queue[state.index + 1];
        if (upcoming) searchYouTubeTrack(upcoming);
      }, 3000);
    }

    function updateMediaSession(track) {
      if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined" || !track) return;
      try {
        var artworkSrc = artURL(track.artwork || track.artworkUrl100 || track.youtubeThumbnail);
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title || track.trackName || "",
          artist: artistName(track) || "",
          album: track.album || track.collectionName || "",
          artwork: artworkSrc ? [{ src: artworkSrc, sizes: "512x512" }] : []
        });
      } catch (error) {}
    }

    function loadCurrent(autoplay, offset) {
      var track = current();
      if (!track) return;
      clearTimeout(prefetchTimer);
      token += 1;
      var mine = token;
      var startAt = Math.max(0, Number(offset) || 0);
      state.time = startAt;
      state.duration = Number(track.duration) || 0;
      state.playing = false;
      state.loading = true;
      state.loadText = "Finding track on YouTube…";
      state.loadStart = Date.now();
      save();
      updateMediaSession(track);
      emit("track");

      Promise.all([ensureYouTubePlayer().catch(function () { return null; }), searchYouTubeTrack(track)]).then(
        function (results) {
          if (mine !== token) return;
          var match = results[1];
          if (!match || !match.videoId) {
            state.loading = false;
            state.playing = false;
            emit("error", "No YouTube match found for this track.");
            return;
          }
          if ((!track.artwork || track.artwork === "/munkify.png") && match.thumbnail) {
            track.artwork = match.thumbnail;
            track.artworkUrl100 = match.thumbnail;
            emit("track");
          }
          execLoadVideo(match.videoId, autoplay !== false, startAt);
        }
      );
    }

    function setQueue(list, index, autoplay, offset) {
      if (!Array.isArray(list) || !list.length) return;
      state.queue = list.slice();
      state.index = Math.max(0, Math.min(Number(index) || 0, state.queue.length - 1));
      loadCurrent(autoplay !== false, offset || 0);
    }

    function playAt(index) {
      if (!state.queue[index]) return;
      if (index === state.index && current() && current().youtubeVideoId) {
        toggle();
        return;
      }
      state.index = index;
      loadCurrent(true, 0);
    }

    function toggle() {
      if (!state.queue.length) {
        emit("error", "Pick a track first.");
        return;
      }
      var track = current();
      if (!ytReady || !track || !track.youtubeVideoId) {
        loadCurrent(true, state.time || 0);
        return;
      }
      try {
        var YTState = window.YT && window.YT.PlayerState;
        var playerState = typeof ytPlayer.getPlayerState === "function" ? ytPlayer.getPlayerState() : -1;
        if (YTState && playerState === YTState.PLAYING) {
          ytPlayer.pauseVideo();
        } else {
          ytPlayer.playVideo();
        }
      } catch (error) {
        loadCurrent(true, state.time || 0);
      }
    }

    function prev() {
      if (!state.queue.length) return;
      if (state.time > 4) {
        seek(0);
        return;
      }
      if (state.index > 0) {
        state.index -= 1;
        loadCurrent(true, 0);
      } else {
        seek(0);
      }
    }

    function next() {
      if (!state.queue.length) return;
      if (state.index < state.queue.length - 1) {
        state.index += 1;
        loadCurrent(true, 0);
        return;
      }
      state.index = 0;
      loadCurrent(true, 0);
    }

    function seek(seconds) {
      var target = Math.max(0, Number(seconds) || 0);
      if (state.duration > 0) {
        target = Math.min(target, state.duration);
      }
      state.time = target;
      if (ytPlayer && ytReady && typeof ytPlayer.seekTo === "function") {
        try {
          ytPlayer.seekTo(target, true);
        } catch (error) {}
      }
      emit("time");
    }

    function stop() {
      token += 1;
      state.loading = false;
      state.playing = false;
      state.index = -1;
      state.time = 0;
      state.duration = 0;
      if (ytPlayer && ytReady && typeof ytPlayer.stopVideo === "function") {
        try {
          ytPlayer.stopVideo();
        } catch (error) {}
      }
      save();
      emit("stop");
    }

    // Shim object so existing code setting engine.audio.loop keeps working seamlessly
    var audioShim = {};
    Object.defineProperty(audioShim, "loop", {
      get: function () {
        return isLooping;
      },
      set: function (val) {
        isLooping = Boolean(val);
        state.loop = isLooping;
      }
    });

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", function () {
          toggle();
        });
        navigator.mediaSession.setActionHandler("pause", function () {
          if (ytPlayer && ytReady) ytPlayer.pauseVideo();
        });
        navigator.mediaSession.setActionHandler("previoustrack", function () {
          prev();
        });
        navigator.mediaSession.setActionHandler("nexttrack", function () {
          next();
        });
      } catch (error) {}
    }

    initVolume();
    restore();

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        ensureYouTubePlayer().catch(function () {});
      });
    } else {
      ensureYouTubePlayer().catch(function () {});
    }

    return {
      audio: audioShim,
      getState: getState,
      on: on,
      setQueue: setQueue,
      playAt: playAt,
      toggle: toggle,
      play: function () {
        toggle();
      },
      pause: function () {
        if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === "function") {
          try {
            ytPlayer.pauseVideo();
          } catch (error) {}
        }
        state.playing = false;
        emit("pause");
      },
      next: next,
      prev: prev,
      seek: seek,
      prefetch: function (track) {
        if (track) searchYouTubeTrack(track);
      },
      stop: stop,
      setVolume: setVolume,
      toggleMute: toggleMute,
      save: save,
      recent: loadRecent
    };
  };
})();
