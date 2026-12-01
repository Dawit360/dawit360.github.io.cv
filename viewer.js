
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const cvFile = "./Dawit_Birhanu_Mulu_CV.pdf";

  const viewer = document.getElementById("pdfViewer");
  const downloadLink = document.getElementById("downloadLink");
  const message = document.getElementById("message");
  const title = document.getElementById("documentTitle");
  const year = document.getElementById("year");

  // Automatically update copyright year
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Set document title
  if (title) {
    title.textContent = "Professional Curriculum Vitae";
  }

  document.title = "CV Viewer | Dawit Birhanu Mulu";

  // Load the CV PDF
  if (viewer) {
    viewer.src = cvFile;
    viewer.hidden = false;

    viewer.addEventListener("error", () => {
      if (message) {
        message.hidden = false;
        message.textContent =
          "The CV could not be displayed. Please use the Open PDF or Download CV option.";
      }
    });
  }

  // Configure download button
  if (downloadLink) {
    downloadLink.href = cvFile;
    downloadLink.download = "Dawit_Birhanu_Mulu_CV.pdf";
    downloadLink.hidden = false;
  }
});
