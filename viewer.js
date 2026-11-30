
"use strict";

/* ==========================================
   Dawit Birhanu Mulu - PDF CV Viewer
   ========================================== */

const allowedFiles = new Set([
  "Dawit_Birhanu_Mulu_CV.pdf"
]);

const pdfContainer = document.getElementById("pdfContainer");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

const prevButton = document.getElementById("prevPage");
const nextButton = document.getElementById("nextPage");
const zoomOutButton = document.getElementById("zoomOut");
const zoomInButton = document.getElementById("zoomIn");
const zoomResetButton = document.getElementById("zoomReset");
const pageStatus = document.getElementById("pageStatus");
const downloadLink = document.getElementById("downloadLink");

let pdfDocument = null;
let currentPage = 1;
let totalPages = 0;
let zoom = 1;
let renderTask = null;
let renderVersion = 0;

/* PDF.js worker configuration */

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

/* Get the requested PDF filename safely */

const params = new URLSearchParams(window.location.search);
const requestedFile = params.get("file") || "Dawit_Birhanu_Mulu_CV.pdf";

const fileName = requestedFile.split("/").pop();

/* Display an error */

function showError(message) {
  loading.style.display = "none";
  errorMessage.style.display = "block";
  errorMessage.textContent = message;
}

/* Update toolbar buttons */

function updateControls() {
  pageStatus.textContent =
    `Page ${currentPage} / ${totalPages}`;

  prevButton.disabled = currentPage <= 1;
  nextButton.disabled = currentPage >= totalPages;

  zoomOutButton.disabled = zoom <= 0.5;
  zoomInButton.disabled = zoom >= 2.5;

  zoomResetButton.disabled = zoom === 1;
  zoomResetButton.textContent =
    `${Math.round(zoom * 100)}%`;
}

/* Render the current PDF page */

async function renderPage() {
  if (!pdfDocument) return;

  const thisRender = ++renderVersion;

  if (renderTask) {
    try {
      renderTask.cancel();
    } catch (error) {
      // An already completed render does not need cancellation.
    }

    renderTask = null;
  }

  try {
    const page = await pdfDocument.getPage(currentPage);

    if (thisRender !== renderVersion) return;

    const availableWidth = Math.max(
      280,
      pdfContainer.clientWidth - 20
    );

    const initialViewport = page.getViewport({ scale: 1 });

    const fitScale = Math.min(
      availableWidth / initialViewport.width,
      1.5
    );

    const scale = fitScale * zoom;
    const viewport = page.getViewport({ scale });

    const outputScale = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", {
      alpha: false
    });

    canvas.className = "pdf-page";
    canvas.setAttribute("aria-label", `PDF page ${currentPage}`);

    canvas.width = Math.floor(
      viewport.width * outputScale
    );

    canvas.height = Math.floor(
      viewport.height * outputScale
    );

    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
      transform: outputScale !== 1
        ? [outputScale, 0, 0, outputScale, 0, 0]
        : null
    };

    renderTask = page.render(renderContext);

    await renderTask.promise;

    if (thisRender !== renderVersion) return;

    pdfContainer.replaceChildren(canvas);
    renderTask = null;

    loading.style.display = "none";
    updateControls();

  } catch (error) {
    if (error && error.name === "RenderingCancelledException") {
      return;
    }

    console.error("PDF page rendering error:", error);

    showError(
      "The PDF page could not be displayed. Please refresh the page and try again."
    );
  }
}

/* Load the PDF */

async function loadPDF() {
  if (!allowedFiles.has(fileName)) {
    showError("This document is not available.");
    return;
  }

  if (!window.pdfjsLib) {
    showError(
      "The PDF viewer library could not be loaded. Check your internet connection and refresh the page."
    );
    return;
  }

  const pdfUrl = new URL(
    `./${encodeURIComponent(fileName)}`,
    window.location.href
  ).href;

  downloadLink.href = pdfUrl;
  downloadLink.download = fileName;

  try {
    const loadingTask = pdfjsLib.getDocument({
      url: pdfUrl
    });

    pdfDocument = await loadingTask.promise;
    totalPages = pdfDocument.numPages;

    if (totalPages < 1) {
      showError("The PDF document contains no pages.");
      return;
    }

    currentPage = 1;
    zoom = 1;

    await renderPage();

  } catch (error) {
    console.error("PDF loading error:", error);

    showError(
      "Unable to load the CV. Please check that Dawit_Birhanu_Mulu_CV.pdf exists in the repository and is a valid PDF file."
    );
  }
}

/* Page navigation */

prevButton.addEventListener("click", async () => {
  if (currentPage > 1) {
    currentPage--;
    await renderPage();
  }
});

nextButton.addEventListener("click", async () => {
  if (currentPage < totalPages) {
    currentPage++;
    await renderPage();
  }
});

/* Zoom controls */

zoomInButton.addEventListener("click", async () => {
  if (zoom < 2.5) {
    zoom = Math.min(2.5, zoom + 0.15);
    await renderPage();
  }
});

zoomOutButton.addEventListener("click", async () => {
  if (zoom > 0.5) {
    zoom = Math.max(0.5, zoom - 0.15);
    await renderPage();
  }
});

zoomResetButton.addEventListener("click", async () => {
  zoom = 1;
  await renderPage();
});

/* Keyboard navigation */

document.addEventListener("keydown", async event => {
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement
  ) {
    return;
  }

  if (event.key === "ArrowRight" && currentPage < totalPages) {
    currentPage++;
    await renderPage();
  }

  if (event.key === "ArrowLeft" && currentPage > 1) {
    currentPage--;
    await renderPage();
  }

  if (event.key === "+" || event.key === "=") {
    if (zoom < 2.5) {
      zoom = Math.min(2.5, zoom + 0.15);
      await renderPage();
    }
  }

  if (event.key === "-") {
    if (zoom > 0.5) {
      zoom = Math.max(0.5, zoom - 0.15);
      await renderPage();
    }
  }
});

/* Start viewer */

loadPDF();
