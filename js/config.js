/* ==========================================================================
   CineVerse — API Configuration
   --------------------------------------------------------------------------
   1. Get a free API key (v3 auth) from https://www.themoviedb.org/settings/api
   2. Paste it below as API_KEY.
   3. NEVER commit your real key to a public repository — for production use,
      proxy requests through a backend so the key stays server-side.
   ========================================================================== */

const API_CONFIG = Object.freeze({
  // 👉 Paste your TMDB API key (v3 auth) here:
  API_KEY: "918187d0544e977d1789859edab517bf",

  BASE_URL: "https://api.themoviedb.org/3",

  // Image sizes reference: https://developer.themoviedb.org/docs/image-basics
  IMAGE_BASE: "https://image.tmdb.org/t/p/",
  POSTER_SIZE: "w500",
  POSTER_SIZE_SM: "w342",
  BACKDROP_SIZE: "original",
  BACKDROP_SIZE_SM: "w1280",
  PROFILE_SIZE: "w185",
  LOGO_SIZE: "w300",

  DEFAULT_LANGUAGE: "en-US",
  DEFAULT_REGION: "US",

  YOUTUBE_EMBED: "https://www.youtube.com/embed/",

  PLACEHOLDER_POSTER:
    "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='750'%3E%3Crect width='500' height='750' fill='%230F172A'/%3E%3Ctext x='50%25' y='50%25' fill='%2394A3B8' font-family='sans-serif' font-size='28' text-anchor='middle'%3ENo Poster%3C/text%3E%3C/svg%3E",
  PLACEHOLDER_BACKDROP:
    "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1280' height='720'%3E%3Crect width='1280' height='720' fill='%230F172A'/%3E%3C/svg%3E",
  PLACEHOLDER_PROFILE:
    "data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='185' height='185'%3E%3Crect width='185' height='185' fill='%230F172A'/%3E%3Ccircle cx='92' cy='70' r='30' fill='%2394A3B8'/%3E%3Ccircle cx='92' cy='190' r='60' fill='%2394A3B8'/%3E%3C/svg%3E",
});

// Popular / trending example searches shown before the user types anything
const POPULAR_SEARCH_TERMS = [
  "Dune",
  "Spider-Man",
  "Oppenheimer",
  "The Batman",
  "Inception",
  "Interstellar",
  "Avatar",
  "John Wick",
  "Joker",
  "Barbie",
];
