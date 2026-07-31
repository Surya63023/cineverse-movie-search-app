/* ==========================================================================
   CineVerse — Animation Helpers
   Scroll-reveal via IntersectionObserver + 3D tilt on movie cards + parallax.
   ========================================================================== */

const Anim = (() => {

  /* ---- Scroll reveal ---- */
  let observer = null;
  function initScrollReveal(root = document) {
    if (!("IntersectionObserver" in window)) return;
    if (!observer) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add(entry.target.dataset.revealType || "fade-up");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
      );
    }
    root.querySelectorAll(".reveal:not(.observed)").forEach((el, i) => {
      el.classList.add("observed");
      el.style.animationDelay = `${Math.min(i % 8, 8) * 60}ms`;
      observer.observe(el);
    });
  }

  /* ---- 3D tilt on hover (mouse-follow) ---- */
  function attachTilt(el) {
    const maxTilt = 10;
    function onMove(e) {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * maxTilt * 2;
      const rotX = (0.5 - y) * maxTilt * 2;
      el.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(10px) scale(1.02)`;
    }
    function onLeave() {
      el.style.transform = "";
    }
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
  }

  function attachTiltToAll(selector = ".movie-card, .cast-card") {
    document.querySelectorAll(selector).forEach((el) => {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = "true";
      attachTilt(el);
    });
  }

  /* ---- Hero parallax on mouse move ---- */
  function initHeroParallax() {
    const hero = document.getElementById("hero");
    const media = document.getElementById("heroMedia");
    const floaters = document.querySelectorAll(".floater");
    if (!hero || !media) return;
    hero.addEventListener("mousemove", (e) => {
      const rect = hero.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      media.style.transform = `scale(1.08) translate(${x * -14}px, ${y * -10}px)`;
      floaters.forEach((f, i) => {
        const depth = (i + 1) * 6;
        f.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
      });
    });
  }

  /* ---- Header scrolled state ---- */
  function initHeaderScrollState() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 20);
    }, { passive: true });
  }

  return { initScrollReveal, attachTilt, attachTiltToAll, initHeroParallax, initHeaderScrollState };
})();
