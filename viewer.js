"use strict";

/* ==========================================
   Dawit Birhanu Mulu - PDF CV Viewer
   ========================================== */

(() => {
  const DEFAULT_FILE = "Dawit_Birhanu_Mulu_CV.pdf";
  const ALLOWED_FILES = new Set([DEFAULT_FILE]);

  const PDFJS_VERSION = "3.11.174";
  const CDN_BASES = [
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDFJS_VERSION}/`,
    `https://cdn.jsdelivr.net/npm/pdfjs-dist@${PDFJS_VERSION}/build/`
  ];

  const ZOOM_MIN = 50;
  const ZOOM_MAX = 250;
  const ZOOM_STEP = 10;

  const $ = id => document.getElementById(id);
  const container = $("pdfContainer");
  const loading = $("loading");
  const errorBox = $("errorMessage");
  const prevButton = $("prevPage");
  const nextButton = $("nextPage");
  const zoomOutButton = $("zoomOut");
  const zoomInButton = $("zoomIn");
  const zoomResetButton = $("zoomReset");
  const pageStatus = $("pageStatus");
  const downloadLink = $("downloadLink");

  const state = { doc: null, page: 1, total: 0, zoom: 100 };
  let renderToken = 0;
  let activeTask = null;

  /* Requested file (filename only, never a path) */
  const params = new URLSearchParams(window.location.search);
  const fileName = (params.get("file") || DEFAULT_FILE).split("/").pop();
  const pdfUrl = new URL(`./${encodeURIComponent(fileName)}`, window.location.href).href;

  downloadLink.href = pdfUrl;
  downloadLink.download = fileName;

  /* ---------- UI helpers ---------- */

  function showError(title, message, { withDirectLink = false } = {}) {
    loading.hidden = true;
    container.hidden = true;

    const heading = document.createElement("h2");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = message;

    const actions = document.createElement("div");
    actions.className = "error-actions";

    const back = document.createElement("a");
    back.className = "error-link";
    back.href = "./index.html#documents";
    back.textContent = "Back to portfolio";
    actions.appendChild(back);

    if (withDirectLink) {
      const direct = document.createElement("a");
      direct.className = "error-link";
      direct.href = pdfUrl;
      direct.target = "_blank";
      direct.rel = "noopener";
      direct.textContent = "Open the PDF directly";
      actions.appendChild(direct);
    }

    errorBox.replaceChildren(heading, text, actions);
    errorBox.hidden = false;
  }

  function updateControls() {
    pageStatus.textContent = `Page ${state.page} / ${state.total}`;
    prevButton.disabled = state.page <= 1;
    nextButton.disabled = state.page >= state.total;
    zoomOutButton.disabled = state.zoom <= ZOOM_MIN;
    zoomInButton.disabled = state.zoom >= ZOOM_MAX;
    zoomResetButton.disabled = state.zoom === 100;
    zoomResetButton.textContent = `${state.zoom}%`;
  }

  /* ---------- Load pdf.js (tries each CDN in turn) ---------- */

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => { script.remove(); reject(new Error(`Failed: ${src}`)); };
      document.head.appendChild(script);
    });
  }

  async function loadLibrary() {
    if (window.pdfjsLib) return;

    for (const base of CDN_BASES) {
      try {
        await loadScript(`${base}pdf.min.js`);
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.js`;
        return;
      } catch (error) {
        console.warn(error.message);
      }
    }
    throw new Error("pdf.js unavailable");
  }

  /* ---------- Rendering ---------- */

  async function renderPage() {
    if (!state.doc) return;

    const token = ++renderToken;

    if (activeTask) {
      try { activeTask.cancel(); } catch (_) { /* already finished */ }
      activeTask = null;
    }

    try {
      const page = await state.doc.getPage(state.page);
      if (token !== renderToken) return;

      const availableWidth = Math.max(280, container.clientWidth - 20);
      const baseViewport = page.getViewport({ scale: 1 });
      const fitScale = Math.min(availableWidth / baseViewport.width, 1.5);
      const viewport = page.getViewport({ scale: fitScale * (state.zoom / 100) });

      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d", { alpha: false });

      canvas.className = "pdf-page";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `CV page ${state.page} of ${state.total}`);
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      canvas.style.width = `${Math.floor(viewport.width)}px`;
      canvas.style.height = `${Math.floor(viewport.height)}px`;

      activeTask = page.render({
        canvasContext: context,
        viewport,
        transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null
      });

      await activeTask.promise;
      if (token !== renderToken) return;
      activeTask = null;

      const wrapper = document.createElement("div");
      wrapper.className = "pdf-scroll";
      wrapper.appendChild(canvas);
      container.replaceChildren(wrapper);

      loading.hidden = true;
      container.hidden = false;
      updateControls();

      /* Warm up the next page so Next feels instant */
      if (state.page < state.total) state.doc.getPage(state.page + 1).catch(() => {});

    } catch (error) {
      if (error && error.name === "RenderingCancelledException") return;
      console.error("PDF render error:", error);
      showError(
        "This page could not be displayed",
        "Refresh the page to try again, or open the PDF directly.",
        { withDirectLink: true }
      );
    }
  }

  /* ---------- Loading the document ---------- */

  async function loadPDF() {
    if (!ALLOWED_FILES.has(fileName)) {
      showError("Document not available", "That file is not part of this portfolio.");
      return;
    }

    try {
      await loadLibrary();
    } catch (_) {
      showError(
        "Viewer could not load",
        "The PDF viewer library is blocked or offline. You can still open the CV directly.",
        { withDirectLink: true }
      );
      return;
    }

    try {
      const task = window.pdfjsLib.getDocument({ url: pdfUrl });
      state.doc = await task.promise;
      state.total = state.doc.numPages;
      state.page = 1;
      state.zoom = 100;
      await renderPage();

    } catch (error) {
      console.error("PDF loading error:", error);

      if (error && error.name === "MissingPDFException") {
        showError(
          "CV not uploaded yet",
          `Add ${fileName} to the same folder as viewer.html, then refresh this page.`
        );
      } else if (error && error.name === "InvalidPDFException") {
        showError(
          "That file is not a valid PDF",
          `Check that ${fileName} is a real PDF and upload it again.`,
          { withDirectLink: true }
        );
      } else if (window.location.protocol === "file:") {
        showError(
          "Open the site through a web server",
          "Browsers block PDF loading from local files. Publish the site (for example on GitHub Pages) or run a local server."
        );
      } else {
        showError(
          "Unable to load the CV",
          "Check your connection and refresh. If it keeps failing, open the PDF directly.",
          { withDirectLink: true }
        );
      }
    }
  }

  /* ---------- Actions ---------- */

  function goTo(page) {
    const next = Math.min(Math.max(page, 1), state.total);
    if (next === state.page) return;
    state.page = next;
    window.scrollTo({ top: 0 });
    renderPage();
  }

  function setZoom(value) {
    const next = Math.min(Math.max(value, ZOOM_MIN), ZOOM_MAX);
    if (next === state.zoom) return;
    state.zoom = next;
    renderPage();
  }

  prevButton.addEventListener("click", () => goTo(state.page - 1));
  nextButton.addEventListener("click", () => goTo(state.page + 1));
  zoomInButton.addEventListener("click", () => setZoom(state.zoom + ZOOM_STEP));
  zoomOutButton.addEventListener("click", () => setZoom(state.zoom - ZOOM_STEP));
  zoomResetButton.addEventListener("click", () => setZoom(100));

  document.addEventListener("keydown", event => {
    if (!state.doc || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;

    switch (event.key) {
      case "ArrowRight": goTo(state.page + 1); break;
      case "ArrowLeft": goTo(state.page - 1); break;
      case "+":
      case "=": setZoom(state.zoom + ZOOM_STEP); break;
      case "-": setZoom(state.zoom - ZOOM_STEP); break;
      case "0": setZoom(100); break;
    }
  });

  /* Swipe between pages on touch screens (only at 100% zoom) */
  let touchStartX = null;
  container.addEventListener("touchstart", e => {
    touchStartX = e.touches.length === 1 && state.zoom === 100 ? e.touches[0].clientX : null;
  }, { passive: true });

  container.addEventListener("touchend", e => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 70) goTo(state.page + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Re-fit the page when the window width changes (rotation, resize) */
  let lastWidth = window.innerWidth;
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        renderPage();
      }
    }, 200);
  });

  loadPDF();
})();
