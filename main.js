"use strict";

(() => {
  /* Mobile menu */
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");

  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    toggle.textContent = open ? "✕" : "☰";
  }

  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

  /* Highlight the nav link of the section in view */
  const links = new Map(
    [...nav.querySelectorAll("a")].map(a => [a.getAttribute("href").slice(1), a])
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach(a => a.classList.remove("active"));
        links.get(entry.target.id)?.classList.add("active");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });

    links.forEach((_, id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* Warm the cache for the CV viewer when someone is about to open it */
  let prefetched = false;
  function prefetchViewer() {
    if (prefetched) return;
    prefetched = true;
    [
      "./viewer.html",
      "./viewer.css",
      "./viewer.js",
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
    ].forEach(href => {
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = href;
      document.head.appendChild(link);
    });
  }

  document.querySelectorAll(".cv-link").forEach(a => {
    a.addEventListener("pointerenter", prefetchViewer, { once: true });
    a.addEventListener("touchstart", prefetchViewer, { once: true, passive: true });
    a.addEventListener("focus", prefetchViewer, { once: true });
  });

  /* Footer year */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
