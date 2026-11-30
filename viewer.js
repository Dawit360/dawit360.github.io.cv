
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const allowedFiles = [
    "Dawit_Birhanu_Mulu_CV.pdf",
    "BA_Accounting_and_Finance_Certificate.pdf",
    "Computer_Science_Certificate.pdf",
    "Advanced_Digital_Skills_Certificate.jpg",
    "Hackathon_Participation_Certificate.jpg",
    "Internship_Certificate.pdf",
    "Peachtree_Training_Certificate.pdf"
  ];

  const params = new URLSearchParams(window.location.search);
  const file = params.get("file");
  const requestedTitle = params.get("title");

  const titleElement = document.getElementById("documentTitle");
  const message = document.getElementById("message");
  const frame = document.getElementById("documentFrame");
  const image = document.getElementById("documentImage");
  const downloadBtn = document.getElementById("downloadBtn");
  const year = document.getElementById("year");

  year.textContent = new Date().getFullYear();

  function showError(text) {
    titleElement.textContent = "Document unavailable";
    message.textContent = text;
    message.style.display = "block";
    frame.style.display = "none";
    image.style.display = "none";
    downloadBtn.style.display = "none";
  }

  if (!file || !allowedFiles.includes(file)) {
    showError("The requested document is invalid or not available.");
    return;
  }

  const documentUrl = "./" + file;
  const extension = file.split(".").pop().toLowerCase();

  const safeTitle = requestedTitle
    ? requestedTitle.slice(0, 100)
    : file.replace(/\.[^.]+$/, "").replace(/_/g, " ");

  titleElement.textContent = safeTitle;
  document.title = safeTitle + " | Dawit360";
  downloadBtn.href = documentUrl;
  downloadBtn.setAttribute("download", file);

  message.textContent = "Loading " + safeTitle + "...";

  if (extension === "pdf") {
    frame.src = documentUrl;
    frame.style.display = "block";
    message.style.display = "none";
  } else if (extension === "jpg" || extension === "jpeg") {
    image.onload = () => {
      message.style.display = "none";
      image.style.display = "block";
    };

    image.onerror = () => {
      showError("The image could not be loaded. Please check that the file exists in the repository.");
    };

    image.src = documentUrl;
  } else {
    showError("This document format is not supported.");
  }
});
