(function () {
  "use strict";

  var DEFAULT_URL = "https://wfuickmgfkzborbincqe.supabase.co";
  var DEFAULT_ANON_KEY = "sb_publishable_yP7cuaQaQqobjboyb14AfA_-b3CuRAD";
  var CONFIG_KEY = "munkify_supabase_config";
  var TABLE = "munkify_user_data";
  var client = null;
  var activeConfig = null;
  var pushTimer = 0;

  function loadConfig() {
    if (window.MUNKIFY_SUPABASE_URL && window.MUNKIFY_SUPABASE_ANON_KEY) {
      return {
        url: String(window.MUNKIFY_SUPABASE_URL).trim(),
        anonKey: String(window.MUNKIFY_SUPABASE_ANON_KEY).trim()
      };
    }
    try {
      var parsed = JSON.parse(localStorage.getItem(CONFIG_KEY) || "null");
      if (parsed && parsed.url && parsed.anonKey) {
        return {
          url: String(parsed.url).trim(),
          anonKey: String(parsed.anonKey).trim()
        };
      }
    } catch (error) {}
    return {
      url: DEFAULT_URL,
      anonKey: DEFAULT_ANON_KEY
    };
  }

  function saveConfig(url, anonKey) {
    var cleanUrl = String(url || "").trim().replace(/\/+$/, "");
    var cleanKey = String(anonKey || "").trim();
    if (!cleanUrl || !cleanKey) {
      localStorage.removeItem(CONFIG_KEY);
      activeConfig = null;
      client = null;
      return null;
    }
    activeConfig = { url: cleanUrl, anonKey: cleanKey };
    localStorage.setItem(CONFIG_KEY, JSON.stringify(activeConfig));
    client = null;
    return getClient();
  }

  function getClient() {
    if (client) return client;
    var cfg = activeConfig || loadConfig();
    if (!cfg || !cfg.url || !cfg.anonKey) return null;
    if (!window.supabase || typeof window.supabase.createClient !== "function") return null;
    activeConfig = cfg;
    client = window.supabase.createClient(cfg.url, cfg.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    });
    return client;
  }

  async function getSessionUser() {
    var sb = getClient();
    if (!sb) return null;
    try {
      var res = await sb.auth.getUser();
      return (res && res.data && res.data.user) || null;
    } catch (error) {
      return null;
    }
  }

  async function signUp(email, password, displayName) {
    var sb = getClient();
    if (!sb) throw new Error("Add your Supabase URL and Anon Key first.");
    var res = await sb.auth.signUp({
      email: email,
      password: password,
      options: {
        data: { display_name: displayName || email.split("@")[0] }
      }
    });
    if (res.error) throw res.error;
    return res.data;
  }

  async function signIn(email, password) {
    var sb = getClient();
    if (!sb) throw new Error("Add your Supabase URL and Anon Key first.");
    var res = await sb.auth.signInWithPassword({ email: email, password: password });
    if (res.error) throw res.error;
    return res.data;
  }

  async function signOut() {
    var sb = getClient();
    if (!sb) return;
    try {
      await sb.auth.signOut();
    } catch (error) {}
  }

  async function pullUserData() {
    var sb = getClient();
    if (!sb) return null;
    var user = await getSessionUser();
    if (!user) return null;
    var res = await sb
      .from(TABLE)
      .select("playlists, liked_tracks, settings, recent_tracks, updated_at")
      .eq("user_id", user.id)
      .maybeSingle();
    if (res.error) throw res.error;
    return res.data || null;
  }

  async function pushUserDataNow(payload) {
    var sb = getClient();
    if (!sb) return false;
    var user = await getSessionUser();
    if (!user) return false;
    var row = {
      user_id: user.id,
      playlists: Array.isArray(payload.playlists) ? payload.playlists : [],
      liked_tracks: Array.isArray(payload.likedTracks) ? payload.likedTracks : [],
      settings: payload.settings && typeof payload.settings === "object" ? payload.settings : {},
      recent_tracks: Array.isArray(payload.recentTracks) ? payload.recentTracks : [],
      updated_at: new Date().toISOString()
    };
    var res = await sb.from(TABLE).upsert(row, { onConflict: "user_id" });
    if (res.error) throw res.error;
    return true;
  }

  function schedulePush(getPayloadFn) {
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      if (!getClient()) return;
      try {
        pushUserDataNow(getPayloadFn()).catch(function () {});
      } catch (error) {}
    }, 650);
  }

  window.__munkifySupabase = {
    loadConfig: loadConfig,
    saveConfig: saveConfig,
    getClient: getClient,
    getSessionUser: getSessionUser,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    pullUserData: pullUserData,
    pushUserDataNow: pushUserDataNow,
    schedulePush: schedulePush
  };
})();
