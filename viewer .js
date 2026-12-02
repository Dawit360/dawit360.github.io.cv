
/* =========================================================
   DAWIT BIRHANU MULU — PDF VIEWER ENGINE
   PDF.js | Page navigation | Zoom | Mobile fit
   ========================================================= */

"use strict";

(function () {
  const PDF_FILE = "Dawit_Birhanu_Mulu_CV.pdf";
  const PDFJS_VERSION = "3.11.174";

  const canvas = document.getElementById("pdfCanvas");
  const stage = document.getElementById("pdfStage");
  const status = document.getElementById("pdfStatus");

  const previousButton = document.getElementById("prevPage");
  const nextButton = document.getElementById("nextPage");
  const zoomOutButton = document.getElementById("zoomOut");
  const zoomInButton = document.getElementById("zoomIn");
  const fitWidthButton = document.getElementById("fitWidth");

  const pageNumberInput = document.getElementById("pageNumber");
  const pageCountLabel = document.getElementById("pageCount");
  const zoomLevelLabel = document.getElementById("zoomLevel");
  const documentStatus = document.getElementById("documentStatus");
  const viewerYear = document.getElementById("viewerYear");

  if (viewerYear) {
    viewerYear.textContent = String(new Date().getFullYear());
  }

  if (!canvas || !stage || !status) return;

  const context = canvas.getContext("2d", { alpha: false });

  let pdfDocument = null;
  let currentPage = 1;
  let zoom = 1;
  let renderTask = null;
  let pageRendering = false;
  let renderQueued = false;
  let resizeFrame = null;

  const MIN_ZOOM = 0.5;
  const MAX_ZOOM = 2.5;
  const ZOOM_STEP = 0.15;

  /* -------------------------------------------------------
     1. STATUS DISPLAY
     ------------------------------------------------------- */

  function showStatus(message, isError) {
    status.classList.remove("hidden");

    const paragraph = status.querySelector("p");

    if (paragraph) {
      paragraph.textContent = message;
    }

    const spinner = status.querySelector(".status-spinner");

    if (spinner) {
      spinner.style.display = isError ? "none" : "block";
    }

    if (isError) {
      status.classList.add("error");
    } else {
      status.classList.remove("error");
    }
  }

  function hideStatus() {
    status.classList.add("hidden");
  }

  function showError(message) {
    showStatus(message, true);

    if (documentStatus) {
      documentStatus.textContent = "Unable to display the document.";
    }

    canvas.style.display = "none";
  }

  /* -------------------------------------------------------
     2. PDF.JS SETUP
     ------------------------------------------------------- */

  function loadPDF() {
    if (!window.pdfjsLib) {
      showError(
        "The PDF viewer library could not load. Check your internet connection and refresh this page."
      );
      return;
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/" +
      PDFJS_VERSION +
      "/pdf.worker.min.js";

    showStatus("Loading your CV...", false);

    window.pdfjsLib.getDocument({
      url: PDF_FILE
    }).promise.then(function (pdf) {
      pdfDocument = pdf;
      currentPage = 1;

      pageNumberInput.max = String(pdf.numPages);
      pageNumberInput.value = "1";
      pageCountLabel.textContent = String(pdf.numPages);

      if (documentStatus) {
        documentStatus.textContent =
          "Document loaded · " + pdf.numPages + " pages";
      }

      updateControls();
      fitToWidth();

    }).catch(function (error) {
      console.error("PDF loading error:", error);

      showError(
        "The CV PDF could not be loaded. Check that Dawit_Birhanu_Mulu_CV.pdf is in the repository root."
      );
    });
  }

  /* -------------------------------------------------------
     3. PAGE RENDERING
     ------------------------------------------------------- */

  function renderPage(pageNumber) {
    if (!pdfDocument) return;

    if (pageRendering) {
      renderQueued = true;

      if (renderTask) {
        try {
          renderTask.cancel();
        } catch (error) {
          // Ignore cancellation errors.
        }
      }

      return;
    }

    pageRendering = true;
    renderQueued = false;

    pdfDocument.getPage(pageNumber).then(function (page) {
      const viewport = page.getViewport({
        scale: zoom
      });

      const pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.floor(viewport.width * pixelRatio);
      canvas.height = Math.floor(viewport.height * pixelRatio);

      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      canvas.style.maxWidth = "100%";
      canvas.style.display = "block";

      context.setTransform(
        pixelRatio,
        0,
        0,
        pixelRatio,
        0,
        0
      );

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, viewport.width, viewport.height);

      renderTask = page.render({
        canvasContext: context,
        viewport: viewport
      });

      return renderTask.promise;

    }).then(function () {
      pageRendering = false;
      renderTask = null;

      hideStatus();
      updateControls();

      if (renderQueued) {
        renderQueued = false;
        renderPage(currentPage);
      }

    }).catch(function (error) {
      pageRendering = false;
      renderTask = null;

      if (error && error.name === "RenderingCancelledException") {
        if (renderQueued) {
          renderQueued = false;
          renderPage(currentPage);
        }
        return;
      }

      console.error("PDF rendering error:", error);
      showError("There was a problem displaying this CV page.");
    });
  }

  /* -------------------------------------------------------
     4. PAGE CONTROLS
     ------------------------------------------------------- */

  function updateControls() {
    if (!pdfDocument) return;

    previousButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= pdfDocument.numPages;

    pageNumberInput.value = String(currentPage);
    pageNumberInput.max = String(pdfDocument.numPages);

    zoomLevelLabel.textContent =
      Math.round(zoom * 100) + "%";
  }

  function goToPage(number) {
    if (!pdfDocument) return;

    const requestedPage = Number(number);

    if (!Number.isFinite(requestedPage)) return;

    currentPage = Math.min(
      pdfDocument.numPages,
      Math.max(1, Math.floor(requestedPage))
    );

    updateControls();
    renderPage(currentPage);
  }

  previousButton.addEventListener("click", function () {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  });

  nextButton.addEventListener("click", function () {
    if (pdfDocument && currentPage < pdfDocument.numPages) {
      goToPage(currentPage + 1);
    }
  });

  pageNumberInput.addEventListener("change", function () {
    goToPage(pageNumberInput.value);
  });

  pageNumberInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      goToPage(pageNumberInput.value);
      pageNumberInput.blur();
    }
  });

  /* -------------------------------------------------------
     5. ZOOM
     ------------------------------------------------------- */

  function setZoom(value) {
    zoom = Math.min(
      MAX_ZOOM,
      Math.max(MIN_ZOOM, value)
    );

    updateControls();
    renderPage(currentPage);
  }

  zoomInButton.addEventListener("click", function () {
    setZoom(zoom + ZOOM_STEP);
  });

  zoomOutButton.addEventListener("click", function () {
    setZoom(zoom - ZOOM_STEP);
  });

  /* -------------------------------------------------------
     6. FIT TO WIDTH
     ------------------------------------------------------- */

  function fitToWidth() {
    if (!pdfDocument) return;

    pdfDocument.getPage(currentPage).then(function (page) {
      const availableWidth = Math.max(
        250,
        stage.clientWidth - 24
      );

      const originalViewport = page.getViewport({
        scale: 1
      });

      const fittedZoom = availableWidth / originalViewport.width;

      zoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, fittedZoom)
      );

      updateControls();
      renderPage(currentPage);
    }).catch(function (error) {
      console.error("Fit width error:", error);
    });
  }

  fitWidthButton.addEventListener("click", fitToWidth);

  /* -------------------------------------------------------
     7. RESPONSIVE RESIZING
     ------------------------------------------------------- */

  window.addEventListener("resize", function () {
    if (!pdfDocument) return;

    if (resizeFrame) {
      window.cancelAnimationFrame(resizeFrame);
    }

    resizeFrame = window.requestAnimationFrame(function () {
      fitToWidth();
      resizeFrame = null;
    });
  }, {
    passive: true
  });

  /* -------------------------------------------------------
     8. KEYBOARD NAVIGATION
     ------------------------------------------------------- */

  document.addEventListener("keydown", function (event) {
    const activeTag = document.activeElement
      ? document.activeElement.tagName
      : "";

    if (
      activeTag === "INPUT" ||
      activeTag === "TEXTAREA"
    ) {
      return;
    }

    if (event.key === "ArrowRight" || event.key === "PageDown") {
      if (pdfDocument && currentPage < pdfDocument.numPages) {
        goToPage(currentPage + 1);
      }
    }

    if (event.key === "ArrowLeft" || event.key === "PageUp") {
      if (currentPage > 1) {
        goToPage(currentPage - 1);
      }
    }
  });

  /* -------------------------------------------------------
     9. START
     ------------------------------------------------------- */

  loadPDF();

})();
