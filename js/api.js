/* ==========================================================================
   CineVerse — TMDB API Module
   Every function returns a Promise and resolves to parsed JSON (or throws).
   Responses are cached briefly in localStorage to avoid duplicate requests.
   ========================================================================== */

const API = (() => {

  function hasKey() {
    return Boolean(API_CONFIG.API_KEY && API_CONFIG.API_KEY.trim().length > 0);
  }

  async function request(endpoint, params = {}) {
    if (!hasKey()) {
      const err = new Error("MISSING_API_KEY");
      err.code = "MISSING_API_KEY";
      throw err;
    }

    const url = new URL(API_CONFIG.BASE_URL + endpoint);
    url.searchParams.set("api_key", API_CONFIG.API_KEY);
    url.searchParams.set("language", API_CONFIG.DEFAULT_LANGUAGE);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, v);
    });

    const cacheKey = url.toString();
    const cached = Storage.cacheGet(cacheKey);
    if (cached) return cached;

    let response;
    try {
      response = await fetch(url.toString());
    } catch (networkErr) {
      const err = new Error("NETWORK_ERROR");
      err.code = "NETWORK_ERROR";
      throw err;
    }

    if (!response.ok) {
      const err = new Error("API_ERROR_" + response.status);
      err.code = response.status;
      throw err;
    }

    const data = await response.json();
    Storage.cacheSet(cacheKey, data);
    return data;
  }

  /* ---- Image helpers ---- */
  function posterUrl(path, size = API_CONFIG.POSTER_SIZE) {
    return path ? `${API_CONFIG.IMAGE_BASE}${size}${path}` : API_CONFIG.PLACEHOLDER_POSTER;
  }
  function backdropUrl(path, size = API_CONFIG.BACKDROP_SIZE) {
    return path ? `${API_CONFIG.IMAGE_BASE}${size}${path}` : API_CONFIG.PLACEHOLDER_BACKDROP;
  }
  function profileUrl(path, size = API_CONFIG.PROFILE_SIZE) {
    return path ? `${API_CONFIG.IMAGE_BASE}${size}${path}` : API_CONFIG.PLACEHOLDER_PROFILE;
  }

  /* ---- Endpoints ---- */
  const getPopular = (page = 1) => request("/movie/popular", { page });
  const getTrending = (window = "week", page = 1) => request(`/trending/movie/${window}`, { page });
  const getTopRated = (page = 1) => request("/movie/top_rated", { page });
  const getUpcoming = (page = 1) => request("/movie/upcoming", { page });
  const getNowPlaying = (page = 1) => request("/movie/now_playing", { page });

  const searchMovies = (query, page = 1) => request("/search/movie", { query, page, include_adult: false });

  const getMovieDetails = (id) => request(`/movie/${id}`, { append_to_response: "credits,videos,images,recommendations,similar,reviews" });
  const getGenres = () => request("/genre/movie/list");

  return {
    hasKey, request,
    posterUrl, backdropUrl, profileUrl,
    getPopular, getTrending, getTopRated, getUpcoming, getNowPlaying,
    searchMovies, getMovieDetails, getGenres,
  };
})();
