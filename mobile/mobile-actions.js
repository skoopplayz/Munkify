(() => {
  'use strict';

  const C = window.__MunkifyMobileCore;
  const V = window.__MunkifyMobileViews;
  const $ = (s) => document.querySelector(s);

  function createActions(ctx) {
    const backdrop = $('#mSheetBackdrop');
    const body = $('#mSheetContent');

    function closeSheet() {
      backdrop.hidden = true;
      body.innerHTML = '';
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeSheet();
    });

    function openSheet(html, wire) {
      body.innerHTML = html;
      backdrop.hidden = false;
      if (window.lucide) window.lucide.createIcons();
      if (wire) wire(body, closeSheet);
    }

    function openCreateMenu() {
      openSheet(
        `
        <div class="sp-sheet-head"><strong>Add to Library</strong></div>
        <button type="button" class="sp-sheet-row" data-act="new"><i data-lucide="list-plus"></i><span>Create new playlist</span></button>
        <button type="button" class="sp-sheet-row" data-act="spotify"><i data-lucide="link"></i><span>Import Spotify playlist link</span></button>
        `,
        (el) => {
          el.querySelector('[data-act="new"]').onclick = openCreatePlaylistSheet;
          el.querySelector('[data-act="spotify"]').onclick = openSpotifyImportSheet;
        }
      );
    }

    function openCreatePlaylistSheet() {
      openSheet(
        `
        <div class="sp-sheet-head"><strong>New playlist</strong></div>
        <form id="mNewPlForm" class="sp-sheet-form">
          <input type="text" id="mNewPlName" maxlength="60" placeholder="Playlist name" required />
          <button type="submit" class="sp-btn-inverted">Create</button>
        </form>
        `,
        (el) => {
          const inp = el.querySelector('#mNewPlName');
          inp.focus();
          el.querySelector('#mNewPlForm').onsubmit = (e) => {
            e.preventDefault();
            const name = inp.value.trim();
            if (!name) return;
            const pl = ctx.createPlaylist(name);
            closeSheet();
            ctx.openCollection(pl.id);
          };
        }
      );
    }

    function openSpotifyImportSheet() {
      openSheet(
        `
        <div class="sp-sheet-head"><strong>Import Spotify Playlist</strong></div>
        <form id="mSpForm" class="sp-sheet-form">
          <input type="text" id="mSpUrl" placeholder="https://open.spotify.com/playlist/..." required />
          <button type="submit" class="sp-btn-inverted" id="mSpSubmit">Import</button>
          <div class="sp-sheet-status" id="mSpStatus"></div>
        </form>
        `,
        (el) => {
          el.querySelector('#mSpForm').onsubmit = async (e) => {
            e.preventDefault();
            const status = el.querySelector('#mSpStatus');
            const btn = el.querySelector('#mSpSubmit');
            btn.disabled = true;
            status.textContent = 'Importing tracks...';
            try {
              const pl = await V.importSpotifyPlaylist(
                el.querySelector('#mSpUrl').value,
                ctx.isCleanOnly()
              );
              ctx.addImportedPlaylist(pl);
              closeSheet();
              ctx.openCollection(pl.id);
            } catch (err) {
              status.textContent = err.message || 'Could not import playlist.';
              btn.disabled = false;
            }
          };
        }
      );
    }

    function openTrackMenu(track) {
      if (!track) return;
      const liked = ctx.isLiked(track.id);
      openSheet(
        `
        <div class="sp-sheet-track">
          <img src="${C.esc(track.artworkUrl100)}" alt="" />
          <div><strong>${C.esc(track.trackName)}</strong><span>${C.esc(track.artistName)}</span></div>
        </div>
        <button type="button" class="sp-sheet-row" data-act="like"><i data-lucide="heart"></i><span>${liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}</span></button>
        <button type="button" class="sp-sheet-row" data-act="pl"><i data-lucide="list-plus"></i><span>Add to playlist</span></button>
        <button type="button" class="sp-sheet-row" data-act="artist"><i data-lucide="user"></i><span>Go to artist</span></button>
        `,
        (el) => {
          el.querySelector('[data-act="like"]').onclick = () => {
            ctx.toggleLike(track);
            closeSheet();
          };
          el.querySelector('[data-act="pl"]').onclick = () => openAddToPlaylist(track);
          el.querySelector('[data-act="artist"]').onclick = () => {
            closeSheet();
            ctx.closeNowPlaying();
            ctx.openArtist(track.artistName, track.artworkUrl100);
          };
        }
      );
    }

    function openAddToPlaylist(track) {
      const lists = ctx.getPlaylists();
      const rows = lists
        .map(
          (p) =>
            `<button type="button" class="sp-sheet-row" data-pl="${C.esc(p.id)}"><i data-lucide="list-music"></i><span>${C.esc(p.name)}</span></button>`
        )
        .join('');
      openSheet(
        `
        <div class="sp-sheet-head"><strong>Add to playlist</strong></div>
        ${rows}
        <button type="button" class="sp-sheet-row" data-new><i data-lucide="plus"></i><span>Create new playlist</span></button>
        `,
        (el) => {
          el.querySelectorAll('[data-pl]').forEach((b) => {
            b.onclick = () => {
              ctx.addTrackToPlaylist(b.dataset.pl, track);
              closeSheet();
            };
          });
          el.querySelector('[data-new]').onclick = openCreatePlaylistSheet;
        }
      );
    }

    function openQueueSheet() {
      const q = ctx.getQueue();
      const idx = ctx.getQueueIndex();
      const rows = q.length
        ? q
            .map(
              (t, i) => `
              <button type="button" class="sp-sheet-row ${i === idx ? 'is-active' : ''}" data-qi="${i}">
                <img src="${C.esc(t.artworkUrl100)}" alt="" class="sp-sheet-mini-art" />
                <span>${C.esc(t.trackName)} · ${C.esc(t.artistName)}</span>
              </button>`
            )
            .join('')
        : '<p class="sp-sheet-empty">Queue is empty.</p>';
      openSheet(`<div class="sp-sheet-head"><strong>Up Next</strong></div>${rows}`, (el) => {
        el.querySelectorAll('[data-qi]').forEach((b) => {
          b.onclick = () => {
            ctx.playQueueIndex(Number(b.dataset.qi));
            closeSheet();
          };
        });
      });
    }

    return {
      closeSheet,
      openSheet,
      openCreateMenu,
      openCreatePlaylistSheet,
      openSpotifyImportSheet,
      openTrackMenu,
      openAddToPlaylist,
      openQueueSheet
    };
  }

  window.__MunkifyMobileActions = { createActions };
})();
