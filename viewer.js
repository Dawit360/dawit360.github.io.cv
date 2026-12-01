
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const allowedDocuments = [
    "Dawit_Birhanu_Mulu_CV.pdf"
  ];

  const params = new URLSearchParams(window.location.search);
  const requestedFile = params.get("file");

  const title = document.getElementById("documentTitle");
  const viewer = document.getElementById("pdfViewer");
  const message = document.getElementById("message");
  const downloadLink = document.getElementById("downloadLink");

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (!requestedFile ||
      !allowedDocuments.includes(requestedFile)) {
    message.hidden = false;
    message.textContent = "CV unavailable.";
    viewer.hidden = true;
    downloadLink.hidden = true;
    return;
  }

  title.textContent = "Professional CV";
  document.title = "Professional CV | Dawit Birhanu Mulu";

  viewer.src = requestedFile;
  downloadLink.href = requestedFile;
  downloadLink.download = requestedFile;
  downloadLink.hidden = false;
});
