
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#0b1020">
<title>Certificate Viewer | Dawit360</title>

<style>
* {
 margin:0;
 padding:0;
 box-sizing:border-box;
}
body {
 font-family:Arial,sans-serif;
 background:#0b1020;
 color:#f2f6ff;
 min-height:100vh;
}
header {
 background:#121a2d;
 padding:18px 5%;
 border-bottom:1px solid rgba(0,234,255,.2);
 display:flex;
 justify-content:space-between;
 align-items:center;
 gap:12px;
}
header h2 {
 color:#00eaff;
 font-size:20px;
}
header a {
 color:#00eaff;
 text-decoration:none;
}
.container {
 width:95%;
 max-width:1100px;
 margin:25px auto;
}
h1 {
 font-size:22px;
 margin-bottom:18px;
 text-align:center;
}
.viewer {
 background:#121a2d;
 border:1px solid rgba(0,234,255,.2);
 border-radius:10px;
 padding:12px;
 min-height:70vh;
}
#documentFrame {
 width:100%;
 height:75vh;
 border:0;
 background:white;
}
#documentImage {
 display:none;
 max-width:100%;
 max-height:75vh;
 height:auto;
 margin:auto;
 object-fit:contain;
}
.actions {
 display:flex;
 justify-content:center;
 gap:12px;
 flex-wrap:wrap;
 margin-top:18px;
}
.btn {
 padding:11px 18px;
 border:1px solid #00eaff;
 border-radius:6px;
 color:#00eaff;
 text-decoration:none;
 font-weight:bold;
}
.btn.primary {
 background:#00eaff;
 color:#07111d;
}
#message {
 text-align:center;
 color:#a8b3c7;
 padding:30px 10px;
}
footer {
 text-align:center;
 color:#a8b3c7;
 padding:25px;
 font-size:13px;
}
</style>
</head>

<body>

<header>
<h2>Dawit360</h2>
<a href="./index.html#documents">← Back to Portfolio</a>
</header>

<main class="container">

<h1 id="documentTitle">Document Viewer</h1>

<div class="viewer">

<p id="message">Loading document...</p>

<iframe
 id="documentFrame"
 title="PDF Document Viewer"
 style="display:none">
</iframe>

<img
 id="documentImage"
 alt="Certificate">

</div>

<div class="actions">
<a id="downloadBtn" class="btn primary" href="#" download>
Download Document
</a>

<a href="./index.html#documents" class="btn">
Back to Portfolio
</a>
</div>

</main>

<footer>
© <span id="year"></span> Dawit Birhanu Mulu · Dawit360
</footer>

<script src="./viewer.js"></script>

</body>
</html>
