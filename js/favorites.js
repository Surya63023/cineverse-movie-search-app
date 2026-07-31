/* ==========================================================================
   CineVerse — Favorites Module
   ========================================================================== */

const Favorites = (() => {
  const KEY = "favorites";

  function getAll() {
    return Storage.get(KEY, []);
  }

  function isFavorite(id) {
    return getAll().some((m) => m.id === id);
  }

  function toggle(movie) {
    const list = getAll();
    const idx = list.findIndex((m) => m.id === movie.id);
    let added;
    if (idx > -1) {
      list.splice(idx, 1);
      added = false;
    } else {
      list.unshift({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
      });
      added = true;
    }
    Storage.set(KEY, list);
    document.dispatchEvent(new CustomEvent("favorites:change", { detail: { list, added, movie } }));
    return added;
  }

  function count() {
    return getAll().length;
  }

  return { getAll, isFavorite, toggle, count };
})();
