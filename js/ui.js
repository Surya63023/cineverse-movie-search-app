/* ==========================================================================
   CineVerse — UI Rendering Module
   Pure(ish) DOM-building helpers used by app.js.
   ========================================================================== */

const UI = (() => {

  function year(dateStr) {
    return dateStr ? dateStr.slice(0, 4) : "—";
  }

  function rating(v) {
    return v ? v.toFixed(1) : "N/A";
  }

  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---- Movie Card ---- */
  function movieCard(movie) {
    const card = document.createElement("article");
    card.className = "movie-card reveal";
    card.dataset.revealType = "fade-up";
    card.dataset.id = movie.id;
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View details for ${movie.title}`);

    const isFav = Favorites.isFavorite(movie.id);
    const isWl = Watchlist.isInWatchlist(movie.id);

    card.innerHTML = `
      <div class="movie-card-poster">
        <img src="${API.posterUrl(movie.poster_path, API_CONFIG.POSTER_SIZE_SM)}" alt="${escapeHtml(movie.title)} poster" loading="lazy" />
        <div class="poster-shine"></div>
        <div class="card-rating">★ ${rating(movie.vote_average)}</div>
        <div class="card-actions">
          <button class="card-action-btn fav-btn ${isFav ? "is-active" : ""}" aria-label="Toggle favorite" title="Favorite">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 10-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/></svg>
          </button>
          <button class="card-action-btn wl-btn ${isWl ? "is-active" : ""}" aria-label="Toggle watchlist" title="Watchlist">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="${isWl ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z"/></svg>
          </button>
        </div>
        <div class="card-play-hint"><span>▶</span></div>
      </div>
      <div class="movie-card-body">
        <h3 class="movie-card-title" title="${escapeHtml(movie.title)}">${escapeHtml(movie.title)}</h3>
        <div class="movie-card-sub">
          <span>${year(movie.release_date)}</span>
          <span class="sep">•</span>
          <span>${genreNames(movie.genre_ids).slice(0, 2).join(", ") || "Movie"}</span>
        </div>
      </div>
    `;
    return card;
  }

  function skeletonCard() {
    const div = document.createElement("div");
    div.className = "skeleton-card";
    div.innerHTML = `<div class="sk-poster"></div><div class="sk-line"></div><div class="sk-line w60"></div>`;
    return div;
  }

  function renderSkeletons(container, count = 10) {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) container.appendChild(skeletonCard());
  }

  function renderMovies(container, movies, append = false) {
    if (!append) container.innerHTML = "";
    if (!movies || movies.length === 0) return;
    const frag = document.createDocumentFragment();
    movies.forEach((m) => frag.appendChild(movieCard(m)));
    container.appendChild(frag);
    Anim.attachTiltToAll();
    Anim.initScrollReveal();
  }

  /* ---- Genre lookup (populated from API on load) ---- */
  let genreMap = {};
  function setGenres(list) {
    genreMap = {};
    (list || []).forEach((g) => (genreMap[g.id] = g.name));
  }
  function genreNames(ids) {
    if (!ids) return [];
    return ids.map((id) => genreMap[id]).filter(Boolean);
  }
  function genreNamesFromObjects(genres) {
    return (genres || []).map((g) => g.name);
  }

  function escapeHtml(str = "") {
    return str.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function formatMoney(n) {
    if (!n) return "N/A";
    return "$" + n.toLocaleString("en-US");
  }

  function formatRuntime(min) {
    if (!min) return "N/A";
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}h ${m}m`;
  }

  /* ---- Error / empty state block ---- */
  function errorBlock(container, message, onRetry) {
    container.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "state-block";
    wrap.innerHTML = `
      <p class="state-icon">⚠️</p>
      <h3>Something went wrong</h3>
      <p class="muted">${escapeHtml(message)}</p>
      <button class="btn btn-outline" style="margin-top:16px;" id="retryBtn">Retry</button>
    `;
    container.appendChild(wrap);
    if (onRetry) wrap.querySelector("#retryBtn").addEventListener("click", onRetry);
  }

  function apiKeyMissingBlock(container) {
    container.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "state-block";
    wrap.innerHTML = `
      <p class="state-icon">🔑</p>
      <h3>Add your TMDB API key</h3>
      <p class="muted">Open <code>js/config.js</code> and paste your free TMDB API key into <code>API_KEY</code> to load real movie data.</p>
    `;
    container.appendChild(wrap);
  }

  return {
    movieCard, skeletonCard, renderSkeletons, renderMovies,
    setGenres, genreNames, genreNamesFromObjects,
    year, rating, toast, escapeHtml, formatMoney, formatRuntime,
    errorBlock, apiKeyMissingBlock,
  };
})();
