/* ==========================================================================
   CineVerse — Storage Module
   Small wrapper around localStorage with JSON safety + namespacing + a
   lightweight response cache used to reduce duplicate TMDB requests.
   ========================================================================== */

const Storage = (() => {
  const PREFIX = "cineverse:";

  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn("Storage.set failed:", err);
      return false;
    }
  }

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (err) {
      console.warn("Storage.get failed:", err);
      return fallback;
    }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  function has(key) {
    return localStorage.getItem(PREFIX + key) !== null;
  }

  /* ---- Simple TTL cache for API responses ---- */
  const CACHE_TTL = 1000 * 60 * 10; // 10 minutes

  function cacheSet(key, data) {
    set("cache:" + key, { data, ts: Date.now() });
  }

  function cacheGet(key) {
    const entry = get("cache:" + key);
    if (!entry) return null;
    if (Date.now() - entry.ts > CACHE_TTL) {
      remove("cache:" + key);
      return null;
    }
    return entry.data;
  }

  return { set, get, remove, has, cacheSet, cacheGet, PREFIX };
})();
