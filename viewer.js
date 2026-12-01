
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const allowedDocuments = [
    "Dawit_Birhanu_Mulu_CV.pdf",
    "BA_Accounting_and_Finance_Certificate.pdf",
    "Computer_Science_Certificate.pdf",
    "Internship_Certificate.pdf",
    "Peachtree_Training_Certificate.pdf"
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

  function showError(text) {
    message.hidden = false;
    message.textContent = text;
    viewer.hidden = true;
    title.textContent = "Document unavailable";
    downloadLink.hidden = true;
  }

  if (!requestedFile || !allowedDocuments.includes(requestedFile)) {
    showError(
      "This document is not available. Return to the portfolio and select a valid document."
    );
    return;
  }

  // Use only approved filenames from the list above.
  const filePath = requestedFile;

  title.textContent = requestedFile;
  document.title = requestedFile + " | Document Viewer";

  viewer.src = filePath;
  downloadLink.href = filePath;
  downloadLink.download = requestedFile;
  downloadLink.hidden = false;

  viewer.addEventListener("error", () => {
    showError(
      "The PDF could not be displayed. Check that the file exists in the repository and that its filename is correct."
    );
  });
});
     
