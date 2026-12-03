"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const menuButton = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");
  const year = document.getElementById("currentYear");

  if (year) year.textContent = new Date().getFullYear();

  // Mobile navigation
  function closeMenu() {
    if (!menuButton || !navMenu) return;
    navMenu.classList.remove("active");
    menuButton.classList.remove("active");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
  }

  if (menuButton && navMenu) {
    menuButton.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("active");
      menuButton.classList.toggle("active", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    });

    navMenu.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
      if (!navMenu.contains(event.target) && !menuButton.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  // Highlight the section currently being viewed.
  const navLinks = [...document.querySelectorAll(".nav-link[href^='#']")];
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + entry.target.id
          );
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });

    sections.forEach(section => observer.observe(section));
  }

  // Certificate preview: load the selected file only after a click.
  const modal = document.getElementById("certificateModal");
  const modalTitle = document.getElementById("certificateTitle");
  const certificateImage = document.getElementById("certificateImage");
  const openCertificate = document.getElementById("openCertificate");
  const closeButton = document.getElementById("closeCertificate");
  const viewButtons = document.querySelectorAll("[data-certificate]");

  if (modal && modalTitle && certificateImage && openCertificate && closeButton) {
    let previousFocus = null;

    function closeCertificatePreview() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");

      // Release the image from memory and prevent background downloads.
      certificateImage.removeAttribute("src");
      openCertificate.removeAttribute("href");

      if (previousFocus) previousFocus.focus();
    }

    viewButtons.forEach(button => {
      button.addEventListener("click", () => {
        const filename = button.dataset.certificate;
        if (!filename) return;

        previousFocus = button;
        modalTitle.textContent = button.dataset.title || "Certificate Preview";

        // Assigning src here starts the image request only after the click.
        certificateImage.alt = modalTitle.textContent;
        certificateImage.src = filename;
        openCertificate.href = filename;

        modal.hidden = false;
        document.body.classList.add("modal-open");
        closeButton.focus();
      });
    });

    closeButton.addEventListener("click", closeCertificatePreview);

    modal.addEventListener("click", event => {
      if (event.target === modal) closeCertificatePreview();
    });

    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !modal.hidden) {
        closeCertificatePreview();
      }
    });

    certificateImage.addEventListener("error", () => {
      certificateImage.alt = "The certificate image could not be loaded. Check the filename in your GitHub repository.";
    });
  }

  // Secure external links.
  document.querySelectorAll('a[target="_blank"]').forEach(link => {
    link.rel = "noopener noreferrer";
  });
});
