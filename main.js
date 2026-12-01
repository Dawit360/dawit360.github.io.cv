
/* =========================================================
   DAWIT BIRHANU MULU — PORTFOLIO MAIN JAVASCRIPT
   Lightweight interactions and navigation
   ========================================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  /* -------------------------------------------------------
     1. ELEMENT REFERENCES
     ------------------------------------------------------- */

  const pageLoader = document.getElementById("pageLoader");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const currentYear = document.getElementById("currentYear");

  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");


  /* -------------------------------------------------------
     2. PAGE LOADER
     ------------------------------------------------------- */

  function hidePageLoader() {
    if (!pageLoader) return;

    pageLoader.classList.add("loaded");

    window.setTimeout(() => {
      pageLoader.remove();
    }, 400);
  }

  // Wait until the page is ready, then remove the loader.
  if (document.readyState === "complete") {
    hidePageLoader();
  } else {
    window.addEventListener("load", hidePageLoader, {
      once: true
    });
  }

  // Safety fallback if an image or other resource takes too long.
  window.setTimeout(hidePageLoader, 3000);


  /* -------------------------------------------------------
     3. AUTOMATIC FOOTER YEAR
     ------------------------------------------------------- */

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }


  /* -------------------------------------------------------
     4. MOBILE NAVIGATION
     ------------------------------------------------------- */

  function openMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.add("active");
    menuToggle.classList.add("active");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");

    document.body.classList.add("menu-open");
  }

  function closeMenu() {
    if (!menuToggle || !navMenu) return;

    navMenu.classList.remove("active");
    menuToggle.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");

    document.body.classList.remove("menu-open");
  }

  function toggleMenu() {
    if (!navMenu) return;

    if (navMenu.classList.contains("active")) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", toggleMenu);

    // Close after selecting a navigation link.
    navLinks.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close when clicking outside the menu.
    document.addEventListener("click", (event) => {
      const clickedInsideMenu = navMenu.contains(event.target);
      const clickedToggle = menuToggle.contains(event.target);

      if (!clickedInsideMenu && !clickedToggle) {
        closeMenu();
      }
    });

    // Close menu when pressing Escape.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    // Reset menu when switching back to desktop layout.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        closeMenu();
      }
    });
  }


  /* -------------------------------------------------------
     5. ACTIVE NAVIGATION ON SCROLL
     ------------------------------------------------------- */

  function updateActiveNavigation() {
    const scrollPosition = window.scrollY + 150;

    let activeSection = "";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;

      if (
        scrollPosition >= sectionTop &&
        scrollPosition < sectionTop + sectionHeight
      ) {
        activeSection = section.id;
      }
    });

    // Handle the top of the page.
    if (window.scrollY < 100) {
      activeSection = "home";
    }

    navLinks.forEach((link) => {
      const target = link.getAttribute("href");

      link.classList.toggle(
        "active",
        target === `#${activeSection}`
      );
    });
  }

  let scrollScheduled = false;

  window.addEventListener("scroll", () => {
    if (scrollScheduled) return;

    scrollScheduled = true;

    window.requestAnimationFrame(() => {
      updateActiveNavigation();
      scrollScheduled = false;
    });
  }, {
    passive: true
  });

  updateActiveNavigation();


  /* -------------------------------------------------------
     6. SMOOTH INTERNAL NAVIGATION
     ------------------------------------------------------- */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") return;

      const targetElement = document.querySelector(targetId);

      if (!targetElement) return;

      event.preventDefault();

      targetElement.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches ? "auto" : "smooth",
        block: "start"
      });

      // Keep the browser URL in sync.
      if (history.replaceState) {
        history.replaceState(null, "", targetId);
      }
    });
  });


  /* -------------------------------------------------------
     7. IMAGE ERROR HANDLING
     ------------------------------------------------------- */

  document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
      image.classList.add("image-unavailable");
    }, {
      once: true
    });
  });


  /* -------------------------------------------------------
     8. EXTERNAL LINKS SAFETY
     ------------------------------------------------------- */

  document.querySelectorAll('a[target="_blank"]').forEach((link) => {
    link.setAttribute("rel", "noopener noreferrer");
  });


  /* -------------------------------------------------------
     9. INITIALIZE
     ------------------------------------------------------- */

  document.documentElement.classList.add("js-enabled");

});
                            
