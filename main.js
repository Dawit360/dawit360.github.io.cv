
/* =========================================================
   DAWIT BIRHANU MULU — PORTFOLIO MAIN JAVASCRIPT
   Reliable loader | Navigation | Mobile interactions
   ========================================================= */

"use strict";

(function () {
  function initializePortfolio() {
    const pageLoader = document.getElementById("pageLoader");
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    const currentYear = document.getElementById("currentYear");

    const navLinks = Array.from(
      document.querySelectorAll(".nav-link")
    );

    const sections = Array.from(
      document.querySelectorAll("main section[id]")
    );

    /* -------------------------------------------------------
       1. PAGE LOADER
       ------------------------------------------------------- */

    let loaderHidden = false;

    function hidePageLoader() {
      if (loaderHidden) return;
      loaderHidden = true;

      if (!pageLoader) return;

      pageLoader.classList.add("loader-hidden");

      window.setTimeout(function () {
        if (pageLoader.parentNode) {
          pageLoader.remove();
        }
      }, 350);
    }

    // The page is already parsed because this script is deferred.
    // Hide the loader quickly; do not wait for images or fonts.
    window.setTimeout(hidePageLoader, 250);

    // Independent backup in case anything goes wrong.
    window.setTimeout(hidePageLoader, 1500);

    /* -------------------------------------------------------
       2. FOOTER YEAR
       ------------------------------------------------------- */

    if (currentYear) {
      currentYear.textContent = String(new Date().getFullYear());
    }

    /* -------------------------------------------------------
       3. MOBILE NAVIGATION
       ------------------------------------------------------- */

    function openMenu() {
      if (!menuToggle || !navMenu) return;

      navMenu.classList.add("active");
      menuToggle.classList.add("active");
      document.body.classList.add("menu-open");

      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Close navigation menu");
    }

    function closeMenu() {
      if (!menuToggle || !navMenu) return;

      navMenu.classList.remove("active");
      menuToggle.classList.remove("active");
      document.body.classList.remove("menu-open");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }

    if (menuToggle && navMenu) {
      menuToggle.addEventListener("click", function (event) {
        event.stopPropagation();

        if (navMenu.classList.contains("active")) {
          closeMenu();
        } else {
          openMenu();
        }
      });

      navLinks.forEach(function (link) {
        link.addEventListener("click", closeMenu);
      });

      document.addEventListener("click", function (event) {
        const insideMenu = navMenu.contains(event.target);
        const insideToggle = menuToggle.contains(event.target);

        if (!insideMenu && !insideToggle) {
          closeMenu();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeMenu();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 820) {
          closeMenu();
        }
      });
    }

    /* -------------------------------------------------------
       4. ACTIVE NAVIGATION
       ------------------------------------------------------- */

    let scrollFramePending = false;

    function updateActiveNavigation() {
      if (!sections.length || !navLinks.length) return;

      const marker = 150;
      let activeId = sections[0].id;

      for (let i = 0; i < sections.length; i++) {
        const rect = sections[i].getBoundingClientRect();

        if (rect.top <= marker) {
          activeId = sections[i].id;
        } else {
          break;
        }
      }

      // At the very top, highlight Home.
      if (window.scrollY < 80) {
        activeId = "home";
      }

      // At the very bottom, highlight the last section.
      const nearBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 5;

      if (nearBottom && sections.length) {
        activeId = sections[sections.length - 1].id;
      }

      navLinks.forEach(function (link) {
        const isActive = link.getAttribute("href") === "#" + activeId;
        link.classList.toggle("active", isActive);
      });
    }

    function scheduleNavigationUpdate() {
      if (scrollFramePending) return;

      scrollFramePending = true;

      window.requestAnimationFrame(function () {
        updateActiveNavigation();
        scrollFramePending = false;
      });
    }

    window.addEventListener("scroll", scheduleNavigationUpdate, {
      passive: true
    });

    window.addEventListener("resize", scheduleNavigationUpdate, {
      passive: true
    });

    updateActiveNavigation();

    /* -------------------------------------------------------
       5. INTERNAL LINKS
       ------------------------------------------------------- */

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        const targetId = link.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.getElementById(targetId.slice(1));

        if (!target) return;

        event.preventDefault();

        const reduceMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;

        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start"
        });

        // Update the URL without causing a second scroll.
        if (history.replaceState) {
          history.replaceState(null, "", targetId);
        }

        if (navMenu && navMenu.classList.contains("active")) {
          closeMenu();
        }
      });
    });

    /* -------------------------------------------------------
       6. IMAGE FALLBACK
       ------------------------------------------------------- */

    document.querySelectorAll("img").forEach(function (image) {
      image.addEventListener("error", function () {
        image.classList.add("image-unavailable");
      }, { once: true });
    });

    /* -------------------------------------------------------
       7. EXTERNAL LINK SECURITY
       ------------------------------------------------------- */

    document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
      link.setAttribute("rel", "noopener noreferrer");
    });

    /* -------------------------------------------------------
       8. READY
       ------------------------------------------------------- */

    document.documentElement.classList.add("js-enabled");
  }

  // Safe whether this script is deferred or loaded normally.
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializePortfolio, {
      once: true
    });
  } else {
    initializePortfolio();
  }
})();
