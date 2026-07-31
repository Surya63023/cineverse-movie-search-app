/* ==========================================================================
   CineVerse — Search Module
   Debounced live search + recent/popular search history.
   ========================================================================== */

const Search = (() => {
  const HISTORY_KEY = "recentSearches";
  const MAX_HISTORY = 8;
  let debounceTimer = null;

  function getHistory() {
    return Storage.get(HISTORY_KEY, []);
  }

  function addToHistory(term) {
    if (!term || !term.trim()) return;
    const clean = term.trim();
    let history = getHistory().filter((t) => t.toLowerCase() !== clean.toLowerCase());
    history.unshift(clean);
    history = history.slice(0, MAX_HISTORY);
    Storage.set(HISTORY_KEY, history);
    return history;
  }

  function clearHistory() {
    Storage.set(HISTORY_KEY, []);
  }

  /**
   * Debounce wrapper — calls `fn` 300ms after the user stops typing.
   */
  function debounce(fn, delay = 300) {
    return (...args) => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => fn(...args), delay);
    };
  }

  return { getHistory, addToHistory, clearHistory, debounce };
})();
