"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("viewerYear");
  const printButton = document.getElementById("printCV");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (printButton) {
    printButton.addEventListener("click", () => {
      window.print();
    });
  }
});
