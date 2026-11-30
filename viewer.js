
(function(){
"use strict";

const params = new URLSearchParams(location.search);
const file = params.get("file");
const requestedTitle = params.get("title");

const container = document.getElementById("pdf-container");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error-message");
const errorText = document.getElementById("error-text");
const title = document.getElementById("document-title");
const pageInfo = document.getElementById("page-info");

const prev = document.getElementById("previous-page");
const next = document.getElementById("next-page");
const minus = document.getElementById("zoom-out");
const plus = document.getElementById("zoom-in");
const reset = document.getElementById("zoom-reset");
const download = document.getElementById("download-link");

const allowed = new Set([
"Dawit_Birhanu_Mulu_CV.pdf",
"BA_Accounting_and_Finance_Certificate.pdf",
"Computer_Science_Certificate.pdf",
"Advanced_Digital_Skills_Certificate.pdf",
"Hackathon_Participation_Certificate.pdf",
"Internship_Certificate.pdf",
"Peachtree_Training_Certificate.pdf"
]);

let pdf = null;
let pageNumber = 1;
let zoom = 1;
let busy = false;
let queued = null;

function fail(message){
 loading.style.display = "none";
 errorBox.style.display = "flex";
 errorText.textContent = message;
 [prev,next,minus,plus,reset].forEach(b=>b.disabled=true);
}

function controls(){
 pageInfo.textContent = `Page ${pageNumber} / ${pdf.numPages}`;
 prev.disabled = pageNumber <= 1;
 next.disabled = pageNumber >= pdf.numPages;
 reset.textContent = `${Math.round(zoom*100)}%`;
}

async function renderPage(n){
 if(!pdf)return;
 if(busy){queued=n;return;}
 busy=true;

 try{
  const page=await pdf.getPage(n);
  const base=page.getViewport({scale:1});
  const available=Math.max(260,container.clientWidth-20);
  const fit=Math.min(1.5,available/base.width);
  const viewport=page.getViewport({scale:fit*zoom});

  const canvas=document.createElement("canvas");
  const ctx=canvas.getContext("2d",{alpha:false});
  const ratio=Math.min(devicePixelRatio||1,2);

  canvas.className="pdf-page";
  canvas.width=Math.floor(viewport.width*ratio);
  canvas.height=Math.floor(viewport.height*ratio);
  canvas.style.width=`${Math.floor(viewport.width)}px`;
  canvas.style.height=`${Math.floor(viewport.height)}px`;

  await page.render({
   canvasContext:ctx,
   viewport,
   transform:ratio===1?null:[ratio,0,0,ratio,0,0]
  }).promise;

  const old=container.querySelector(".pdf-page");
  if(old)old.remove();

  container.appendChild(canvas);
  pageNumber=n;
  controls();

 }catch(e){
  console.error(e);
  fail("This PDF page could not be rendered. Please try again or download the file.");
 }finally{
  busy=false;
  if(queued!==null){
   const q=queued;
   queued=null;
   renderPage(q);
  }
 }
}

if(!file||!allowed.has(file)){
 title.textContent="Invalid Document";
 fail("This file is not in the approved document list.");
 return;
}

if(!window.pdfjsLib){
 fail("The PDF viewer library did not load. Check your internet connection and refresh.");
 return;
}

const shownTitle=requestedTitle||file.replace(/\.pdf$/i,"").replace(/_/g," ");
title.textContent=shownTitle;
document.title=shownTitle+" | Dawit Birhanu Mulu";

const url="./"+encodeURIComponent(file);

download.href=url;
download.setAttribute("download",file);

pdfjsLib.GlobalWorkerOptions.workerSrc=
"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

pdfjsLib.getDocument({url}).promise.then(doc=>{
 pdf=doc;
 loading.style.display="none";
 controls();
 return renderPage(1);
}).catch(e=>{
 console.error(e);
 fail("PDF not found. Upload the file beside viewer.html and check that its filename matches exactly.");
});

prev.addEventListener("click",()=>{
 if(pdf&&pageNumber>1)renderPage(pageNumber-1);
});

next.addEventListener("click",()=>{
 if(pdf&&pageNumber<pdf.numPages)renderPage(pageNumber+1);
});

plus.addEventListener("click",()=>{
 if(pdf&&zoom<2.5){
  zoom=Math.min(2.5,zoom+.15);
  renderPage(pageNumber);
 }
});

minus.addEventListener("click",()=>{
 if(pdf&&zoom>.55){
  zoom=Math.max(.55,zoom-.15);
  renderPage(pageNumber);
 }
});

reset.addEventListener("click",()=>{
 if(pdf){
  zoom=1;
  renderPage(pageNumber);
 }
});

let timer;
addEventListener("resize",()=>{
 clearTimeout(timer);
 timer=setTimeout(()=>{
  if(pdf)renderPage(pageNumber);
 },180);
});

})();
