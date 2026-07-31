/* ==========================================================================
   CineVerse — App Entry Point
   Wires together API, UI, Search, Favorites, Watchlist, and Animation modules.
   ========================================================================== */

(function App() {
  "use strict";

  /* ---- State ---- */
  const state = {
    popularPage: 1,
    topRatedPage: 1,
    currentSearchQuery: "",
  };

  /* ---- Element refs ---- */
  const els = {
    preloader: document.getElementById("preloader"),
    preloaderProgress: document.getElementById("preloaderProgress"),

    heroMedia: document.getElementById("heroMedia"),
    heroTag: document.getElementById("heroTag"),
    heroTitle: document.getElementById("heroTitle"),
    heroOverview: document.getElementById("heroOverview"),
    heroMeta: document.getElementById("heroMeta"),
    heroTrailerBtn: document.getElementById("heroTrailerBtn"),
    heroDetailsBtn: document.getElementById("heroDetailsBtn"),
    scrollCue: document.getElementById("scrollCue"),

    searchInput: document.getElementById("searchInput"),
    searchSubmit: document.getElementById("searchSubmit"),
    clearBtn: document.getElementById("clearBtn"),
    searchPanel: document.getElementById("searchPanel"),
    recentSearches: document.getElementById("recentSearches"),
    popularSearches: document.getElementById("popularSearches"),

    resultsSection: document.getElementById("resultsSection"),
    resultsGrid: document.getElementById("resultsGrid"),
    resultsHeading: document.getElementById("resultsHeading"),
    resultsEmpty: document.getElementById("resultsEmpty"),
    closeResults: document.getElementById("closeResults"),

    popularGrid: document.getElementById("popularGrid"),
    loadMorePopular: document.getElementById("loadMorePopular"),
    trendingScroller: document.getElementById("trendingScroller"),
    topRatedGrid: document.getElementById("topRatedGrid"),
    loadMoreTopRated: document.getElementById("loadMoreTopRated"),
    upcomingScroller: document.getElementById("upcomingScroller"),

    watchlistGrid: document.getElementById("watchlistGrid"),
    watchlistEmpty: document.getElementById("watchlistEmpty"),

    detailsModal: document.getElementById("detailsModal"),
    detailsClose: document.getElementById("detailsClose"),
    detailsLoading: document.getElementById("detailsLoading"),
    detailsContent: document.getElementById("detailsContent"),

    trailerModal: document.getElementById("trailerModal"),
    trailerClose: document.getElementById("trailerClose"),
    trailerFrame: document.getElementById("trailerFrame"),
    trailerSpinner: document.getElementById("trailerSpinner"),

    themeToggle: document.getElementById("themeToggle"),
    favToggleNav: document.getElementById("favToggleNav"),
    favBadge: document.getElementById("favBadge"),
    footerFavLink: document.getElementById("footerFavLink"),

    hamburger: document.getElementById("hamburger"),
    mainNav: document.getElementById("mainNav"),
  };

  /* ==========================================================================
     THEME
     ========================================================================== */
  function initTheme() {
    const saved = Storage.get("theme", "dark");
    document.body.setAttribute("data-theme", saved);
    els.themeToggle.addEventListener("click", () => {
      const next = document.body.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.body.setAttribute("data-theme", next);
      Storage.set("theme", next);
    });
  }

  /* ==========================================================================
     PRELOADER
     ========================================================================== */
  function runPreloader() {
    let progress = 0;
    const timer = setInterval(() => {
      progress += Math.random() * 22;
      if (progress >= 100) {
        progress = 100;
        clearInterval(timer);
        setTimeout(() => els.preloader.classList.add("hide"), 250);
      }
      els.preloaderProgress.style.width = progress + "%";
    }, 180);
  }

  /* ==========================================================================
     HEADER / NAV
     ========================================================================== */
  function initNav() {
    Anim.initHeaderScrollState();

    els.hamburger.addEventListener("click", () => {
      const open = els.mainNav.classList.toggle("mobile-open");
      els.hamburger.classList.toggle("open", open);
      els.hamburger.setAttribute("aria-expanded", String(open));
    });

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = document.getElementById(btn.dataset.target);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        els.mainNav.classList.remove("mobile-open");
        els.hamburger.classList.remove("open");
      });
    });

    els.scrollCue.addEventListener("click", () => {
      document.getElementById("search").scrollIntoView({ behavior: "smooth" });
    });

    const goFavorites = (e) => {
      e.preventDefault();
      UI.toast(`You have ${Favorites.count()} favorite${Favorites.count() === 1 ? "" : "s"} saved`);
    };
    els.favToggleNav.addEventListener("click", goFavorites);
    els.footerFavLink.addEventListener("click", goFavorites);
  }

  function updateFavBadge() {
    els.favBadge.textContent = Favorites.count();
  }

  /* ==========================================================================
     HERO
     ========================================================================== */
  async function loadHero() {
    try {
      const data = await API.getTrending("day", 1);
      const movie = data.results?.[0];
      if (!movie) return;

      els.heroMedia.style.backgroundImage = `url(${API.backdropUrl(movie.backdrop_path)})`;
      els.heroMedia.querySelector(".hero-media-skeleton")?.remove();
      els.heroTitle.innerHTML = `${UI.escapeHtml(movie.title)}`;
      els.heroOverview.textContent = movie.overview || "No overview available.";
      els.heroMeta.innerHTML = `
        <span>★ ${UI.rating(movie.vote_average)}</span>
        <span>${UI.year(movie.release_date)}</span>
        <span>${UI.genreNames(movie.genre_ids).slice(0, 3).join(" · ") || "Movie"}</span>
      `;
      els.heroTrailerBtn.onclick = () => openTrailer(movie.id);
      els.heroDetailsBtn.onclick = () => openDetails(movie.id);
    } catch (err) {
      handleGlobalError(err, "hero");
    }
  }

  /* ==========================================================================
     SECTIONS: Popular / Trending / Top Rated / Upcoming
     ========================================================================== */
  async function loadPopular(page = 1, append = false) {
    if (!append) UI.renderSkeletons(els.popularGrid, 10);
    try {
      const data = await API.getPopular(page);
      UI.renderMovies(els.popularGrid, data.results, append);
      bindCardEvents(els.popularGrid);
      state.popularPage = page;
    } catch (err) {
      handleGlobalError(err, els.popularGrid, () => loadPopular(page, append));
    }
  }

  async function loadTrending() {
    UI.renderSkeletons(els.trendingScroller, 8);
    try {
      const data = await API.getTrending("week", 1);
      UI.renderMovies(els.trendingScroller, data.results);
      bindCardEvents(els.trendingScroller);
    } catch (err) {
      handleGlobalError(err, els.trendingScroller, loadTrending);
    }
  }

  async function loadTopRated(page = 1, append = false) {
    if (!append) UI.renderSkeletons(els.topRatedGrid, 10);
    try {
      const data = await API.getTopRated(page);
      UI.renderMovies(els.topRatedGrid, data.results, append);
      bindCardEvents(els.topRatedGrid);
      state.topRatedPage = page;
    } catch (err) {
      handleGlobalError(err, els.topRatedGrid, () => loadTopRated(page, append));
    }
  }

  async function loadUpcoming() {
    UI.renderSkeletons(els.upcomingScroller, 8);
    try {
      const data = await API.getUpcoming(1);
      UI.renderMovies(els.upcomingScroller, data.results);
      bindCardEvents(els.upcomingScroller);
    } catch (err) {
      handleGlobalError(err, els.upcomingScroller, loadUpcoming);
    }
  }

  async function loadGenres() {
    try {
      const data = await API.getGenres();
      UI.setGenres(data.genres);
    } catch (err) {
      /* silent — genre chips are a progressive enhancement */
    }
  }

  /* ==========================================================================
     SEARCH
     ========================================================================== */
  function renderSearchChips() {
    const recent = Search.getHistory();
    els.recentSearches.innerHTML = recent.length
      ? recent.map((t) => `<button class="chip" data-term="${UI.escapeHtml(t)}">${UI.escapeHtml(t)}</button>`).join("")
      : `<p class="muted small">No recent searches yet</p>`;

    els.popularSearches.innerHTML = POPULAR_SEARCH_TERMS
      .map((t) => `<button class="chip" data-term="${UI.escapeHtml(t)}">${UI.escapeHtml(t)}</button>`).join("");

    els.searchPanel.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        els.searchInput.value = chip.dataset.term;
        runSearch(chip.dataset.term);
      });
    });
  }

  async function runSearch(query) {
    state.currentSearchQuery = query;
    Search.addToHistory(query);
    renderSearchChips();

    els.resultsSection.hidden = false;
    els.resultsHeading.textContent = `Results for "${query}"`;
    els.resultsEmpty.hidden = true;
    UI.renderSkeletons(els.resultsGrid, 10);
    els.searchPanel.hidden = true;
    els.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });

    try {
      const data = await API.searchMovies(query, 1);
      if (!data.results || data.results.length === 0) {
        els.resultsGrid.innerHTML = "";
        els.resultsEmpty.hidden = false;
      } else {
        UI.renderMovies(els.resultsGrid, data.results);
        bindCardEvents(els.resultsGrid);
      }
    } catch (err) {
      handleGlobalError(err, els.resultsGrid, () => runSearch(query));
    }
  }

  function initSearch() {
    renderSearchChips();

    els.searchInput.addEventListener("focus", () => (els.searchPanel.hidden = false));
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-shell")) els.searchPanel.hidden = true;
    });

    els.searchInput.addEventListener("input", () => {
      els.clearBtn.hidden = els.searchInput.value.length === 0;
    });

    els.clearBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      els.clearBtn.hidden = true;
      els.searchInput.focus();
    });

    const debouncedLiveSearch = Search.debounce((val) => {
      if (val.trim().length >= 2) runSearch(val.trim());
    }, 300);

    els.searchInput.addEventListener("input", (e) => debouncedLiveSearch(e.target.value));

    els.searchSubmit.addEventListener("click", () => {
      const val = els.searchInput.value.trim();
      if (val) runSearch(val);
    });

    els.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const val = els.searchInput.value.trim();
        if (val) runSearch(val);
      }
    });

    els.closeResults.addEventListener("click", () => {
      els.resultsSection.hidden = true;
      els.searchInput.value = "";
      els.clearBtn.hidden = true;
    });
  }

  /* ==========================================================================
     LOAD MORE / PAGINATION
     ========================================================================== */
  function initPagination() {
    els.loadMorePopular.addEventListener("click", () => {
      loadPopular(state.popularPage + 1, true);
    });
    els.loadMoreTopRated.addEventListener("click", () => {
      loadTopRated(state.topRatedPage + 1, true);
    });
  }

  /* ==========================================================================
     INFINITE SCROLL (results grid)
     ========================================================================== */
  function initInfiniteScrollForResults() {
    let page = 1;
    let loading = false;
    window.addEventListener("scroll", () => {
      if (els.resultsSection.hidden || loading) return;
      const nearBottom = window.innerHeight + window.scrollY > document.body.offsetHeight - 400;
      const withinResults = els.resultsSection.getBoundingClientRect().bottom > window.innerHeight;
      if (nearBottom && !withinResults) {
        loading = true;
        page += 1;
        API.searchMovies(state.currentSearchQuery, page)
          .then((data) => {
            if (data.results?.length) {
              UI.renderMovies(els.resultsGrid, data.results, true);
              bindCardEvents(els.resultsGrid);
            }
          })
          .catch(() => {})
          .finally(() => (loading = false));
      }
    }, { passive: true });
  }

  /* ==========================================================================
     CARD EVENTS (favorite / watchlist / open details)
     ========================================================================== */
  function bindCardEvents(container) {
    container.querySelectorAll(".movie-card").forEach((card) => {
      if (card.dataset.bound) return;
      card.dataset.bound = "true";
      const id = Number(card.dataset.id);

      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-action-btn")) return;
        openDetails(id);
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.target.closest(".card-action-btn")) openDetails(id);
      });

      const favBtn = card.querySelector(".fav-btn");
      const wlBtn = card.querySelector(".wl-btn");

      favBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        const movie = cardToMovieStub(card);
        const added = Favorites.toggle(movie);
        favBtn.classList.toggle("is-active", added);
        favBtn.querySelector("svg").setAttribute("fill", added ? "currentColor" : "none");
        UI.toast(added ? "Added to favorites" : "Removed from favorites");
        updateFavBadge();
      });

      wlBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        const movie = cardToMovieStub(card);
        const added = Watchlist.toggle(movie);
        wlBtn.classList.toggle("is-active", added);
        wlBtn.querySelector("svg").setAttribute("fill", added ? "currentColor" : "none");
        UI.toast(added ? "Added to watchlist" : "Removed from watchlist");
        renderWatchlistSection();
      });
    });
  }

  function cardToMovieStub(card) {
    return {
      id: Number(card.dataset.id),
      title: card.querySelector(".movie-card-title")?.textContent || "",
      poster_path: card.querySelector("img")?.getAttribute("src")?.includes("data:image") ? null : extractPosterPath(card),
      vote_average: parseFloat(card.querySelector(".card-rating")?.textContent.replace("★", "")) || 0,
      release_date: card.querySelector(".movie-card-sub span")?.textContent || "",
    };
  }
  function extractPosterPath(card) {
    const src = card.querySelector("img")?.getAttribute("src") || "";
    const marker = "/t/p/";
    const idx = src.indexOf(marker);
    if (idx === -1) return null;
    const afterSize = src.slice(idx + marker.length);
    const slashIdx = afterSize.indexOf("/");
    return slashIdx === -1 ? null : afterSize.slice(slashIdx);
  }

  /* ==========================================================================
     WATCHLIST SECTION
     ========================================================================== */
  function renderWatchlistSection() {
    const list = Watchlist.getAll();
    if (list.length === 0) {
      els.watchlistGrid.innerHTML = "";
      els.watchlistEmpty.hidden = false;
      return;
    }
    els.watchlistEmpty.hidden = true;
    els.watchlistGrid.innerHTML = "";
    list.forEach((m) => {
      const pseudoMovie = { ...m, genre_ids: [] };
      const card = UI.movieCard(pseudoMovie);
      els.watchlistGrid.appendChild(card);
    });
    bindCardEvents(els.watchlistGrid);
  }

  /* ==========================================================================
     MOVIE DETAILS MODAL
     ========================================================================== */
  function openModal(modalEl) {
    modalEl.classList.add("open");
    modalEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal(modalEl) {
    modalEl.classList.remove("open");
    modalEl.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  async function openDetails(id) {
    els.detailsContent.hidden = true;
    els.detailsLoading.hidden = false;
    openModal(els.detailsModal);

    try {
      const m = await API.getMovieDetails(id);
      const cast = (m.credits?.cast || []).slice(0, 12);
      const trailer = (m.videos?.results || []).find((v) => v.type === "Trailer" && v.site === "YouTube")
        || (m.videos?.results || [])[0];
      const recs = (m.recommendations?.results || m.similar?.results || []).slice(0, 6);

      els.detailsContent.innerHTML = `
        <div class="details-hero" style="background-image:url(${API.backdropUrl(m.backdrop_path)})">
          <div class="details-hero-inner">
            <img class="details-poster" src="${API.posterUrl(m.poster_path)}" alt="${UI.escapeHtml(m.title)} poster" />
            <div class="details-title-block">
              <h2 id="detailsTitle">${UI.escapeHtml(m.title)}</h2>
              ${m.tagline ? `<p class="details-tagline">"${UI.escapeHtml(m.tagline)}"</p>` : ""}
              <div class="details-meta-row">
                <span>★ ${UI.rating(m.vote_average)} (${m.vote_count.toLocaleString()} votes)</span>
                <span>${UI.year(m.release_date)}</span>
                <span>${UI.formatRuntime(m.runtime)}</span>
                <span>${m.status}</span>
              </div>
            </div>
          </div>
        </div>
        <div class="details-body">
          <div class="details-genres">
            ${UI.genreNamesFromObjects(m.genres).map((g) => `<span class="genre-pill">${UI.escapeHtml(g)}</span>`).join("") || ""}
          </div>
          <p class="details-overview">${UI.escapeHtml(m.overview || "No overview available.")}</p>

          <div class="details-actions">
            ${trailer ? `<button class="btn btn-primary btn-ripple" id="modalTrailerBtn"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5v14l11-7z"/></svg> Watch Trailer</button>` : ""}
            <button class="btn btn-ghost" id="modalFavBtn">${Favorites.isFavorite(m.id) ? "★ In Favorites" : "☆ Add to Favorites"}</button>
            <button class="btn btn-outline" id="modalWlBtn">${Watchlist.isInWatchlist(m.id) ? "✓ In Watchlist" : "+ Add to Watchlist"}</button>
            ${m.homepage ? `<a class="btn btn-outline" href="${m.homepage}" target="_blank" rel="noopener">Official Site</a>` : ""}
          </div>

          <div class="stat-grid">
            <div class="stat-box"><div class="label">Popularity</div><div class="value">${Math.round(m.popularity)}</div></div>
            <div class="stat-box"><div class="label">Budget</div><div class="value">${UI.formatMoney(m.budget)}</div></div>
            <div class="stat-box"><div class="label">Revenue</div><div class="value">${UI.formatMoney(m.revenue)}</div></div>
            <div class="stat-box"><div class="label">Language</div><div class="value">${(m.original_language || "—").toUpperCase()}</div></div>
          </div>

          ${m.production_companies?.length ? `
          <h3 class="details-subheading">Production Companies</h3>
          <p class="muted">${m.production_companies.map((c) => UI.escapeHtml(c.name)).join(" · ")}</p>
          ` : ""}

          ${cast.length ? `
          <h3 class="details-subheading">Top Cast</h3>
          <div class="cast-scroller">
            ${cast.map((c) => `
              <div class="cast-card">
                <img src="${API.profileUrl(c.profile_path)}" alt="${UI.escapeHtml(c.name)}" loading="lazy" />
                <div class="name">${UI.escapeHtml(c.name)}</div>
                <div class="character">${UI.escapeHtml(c.character || "")}</div>
              </div>
            `).join("")}
          </div>` : ""}

          ${recs.length ? `
          <h3 class="details-subheading">You Might Also Like</h3>
          <div class="rec-grid" id="detailsRecGrid"></div>` : ""}
        </div>
      `;

      els.detailsLoading.hidden = true;
      els.detailsContent.hidden = false;
      document.getElementById("detailsTitle") && (els.detailsModal.querySelector(".modal-panel").setAttribute("aria-labelledby", "detailsTitle"));

      if (recs.length) {
        const recGrid = document.getElementById("detailsRecGrid");
        recs.forEach((r) => recGrid.appendChild(UI.movieCard(r)));
        bindCardEvents(recGrid);
        recGrid.querySelectorAll(".movie-card").forEach((c) => {
          c.addEventListener("click", () => openDetails(Number(c.dataset.id)));
        });
      }

      if (trailer) {
        document.getElementById("modalTrailerBtn").addEventListener("click", () => openTrailer(null, trailer.key));
      }
      document.getElementById("modalFavBtn").addEventListener("click", (e) => {
        const added = Favorites.toggle(m);
        e.target.textContent = added ? "★ In Favorites" : "☆ Add to Favorites";
        UI.toast(added ? "Added to favorites" : "Removed from favorites");
        updateFavBadge();
      });
      document.getElementById("modalWlBtn").addEventListener("click", (e) => {
        const added = Watchlist.toggle(m);
        e.target.textContent = added ? "✓ In Watchlist" : "+ Add to Watchlist";
        UI.toast(added ? "Added to watchlist" : "Removed from watchlist");
        renderWatchlistSection();
      });

    } catch (err) {
      els.detailsLoading.hidden = true;
      els.detailsContent.hidden = false;
      UI.errorBlock(els.detailsContent, describeError(err), () => openDetails(id));
    }
  }

  function initDetailsModal() {
    els.detailsClose.addEventListener("click", () => closeModal(els.detailsModal));
    els.detailsModal.addEventListener("click", (e) => {
      if (e.target === els.detailsModal) closeModal(els.detailsModal);
    });
  }

  /* ==========================================================================
     TRAILER MODAL
     ========================================================================== */
  async function openTrailer(movieId, knownKey) {
    els.trailerSpinner.hidden = false;
    els.trailerFrame.src = "";
    openModal(els.trailerModal);

    try {
      let key = knownKey;
      if (!key && movieId) {
        const m = await API.getMovieDetails(movieId);
        const trailer = (m.videos?.results || []).find((v) => v.type === "Trailer" && v.site === "YouTube") || (m.videos?.results || [])[0];
        key = trailer?.key;
      }
      if (!key) {
        UI.toast("No trailer available for this title");
        closeModal(els.trailerModal);
        return;
      }
      els.trailerFrame.src = `${API_CONFIG.YOUTUBE_EMBED}${key}?autoplay=1&rel=0`;
      els.trailerFrame.addEventListener("load", () => (els.trailerSpinner.hidden = true), { once: true });
    } catch (err) {
      UI.toast(describeError(err));
      closeModal(els.trailerModal);
    }
  }

  function initTrailerModal() {
    els.trailerClose.addEventListener("click", () => {
      closeModal(els.trailerModal);
      els.trailerFrame.src = "";
    });
    els.trailerModal.addEventListener("click", (e) => {
      if (e.target === els.trailerModal) {
        closeModal(els.trailerModal);
        els.trailerFrame.src = "";
      }
    });
  }

  function initEscKey() {
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (els.trailerModal.classList.contains("open")) {
        closeModal(els.trailerModal);
        els.trailerFrame.src = "";
      }
      if (els.detailsModal.classList.contains("open")) closeModal(els.detailsModal);
    });
  }

  /* ==========================================================================
     ERROR HANDLING
     ========================================================================== */
  function describeError(err) {
    if (err?.code === "MISSING_API_KEY") return "Add your TMDB API key in js/config.js to load real data.";
    if (err?.code === "NETWORK_ERROR") return "You appear to be offline. Check your connection and try again.";
    if (err?.code === 401) return "Invalid TMDB API key. Double-check js/config.js.";
    if (err?.code === 404) return "The requested content could not be found.";
    return "Unable to load data right now. Please try again.";
  }

  function handleGlobalError(err, containerOrLabel, retry) {
    console.error(err);
    if (err?.code === "MISSING_API_KEY") {
      if (containerOrLabel instanceof HTMLElement) UI.apiKeyMissingBlock(containerOrLabel);
      else UI.toast("Add your TMDB API key in js/config.js");
      return;
    }
    if (containerOrLabel instanceof HTMLElement) {
      UI.errorBlock(containerOrLabel, describeError(err), retry);
    } else {
      UI.toast(describeError(err));
    }
  }

  /* ==========================================================================
     INIT
     ========================================================================== */
  function bindFavWatchEvents() {
    document.addEventListener("favorites:change", updateFavBadge);
    document.addEventListener("watchlist:change", renderWatchlistSection);
  }

  function init() {
    document.getElementById("year").textContent = new Date().getFullYear();
    runPreloader();
    initTheme();
    initNav();
    initSearch();
    initPagination();
    initInfiniteScrollForResults();
    initDetailsModal();
    initTrailerModal();
    initEscKey();
    bindFavWatchEvents();
    updateFavBadge();
    renderWatchlistSection();
    Anim.initHeroParallax();

    if (!API.hasKey()) {
      UI.toast("Add your TMDB API key in js/config.js to load live data");
      UI.apiKeyMissingBlock(els.popularGrid);
      UI.apiKeyMissingBlock(els.topRatedGrid);
      UI.apiKeyMissingBlock(els.trendingScroller);
      UI.apiKeyMissingBlock(els.upcomingScroller);
      els.heroOverview.textContent = "Add your TMDB API key in js/config.js to load a live featured movie.";
      return;
    }

    loadGenres().then(() => {
      loadHero();
      loadPopular(1);
      loadTrending();
      loadTopRated(1);
      loadUpcoming();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
