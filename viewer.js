
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0b1020">
  <meta name="description" content="PDF document viewer — Dawit Birhanu Mulu">
  <title>Document Viewer | Dawit Birhanu Mulu</title>

  <style>
    :root {
      color-scheme: dark;
      --bg: #0b1020;
      --surface: #111a2d;
      --cyan: #00eaff;
      --text: #f3f7ff;
      --muted: #aab7cc;
      --border: rgba(0,234,255,.2);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      font-family: Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
    }

    .toolbar {
      position: sticky;
      top: 0;
      z-index: 5;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      padding: 12px 16px;
      background: rgba(11,16,32,.97);
      border-bottom: 1px solid var(--border);
    }

    .title {
      color: var(--cyan);
      font-size: .95rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .controls {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      flex-wrap: wrap;
    }

    button, .toolbar-link {
      min-height: 38px;
      padding: 8px 11px;
      border: 1px solid var(--cyan);
      border-radius: 7px;
      background: transparent;
      color: var(--cyan);
      font-size: .82rem;
      font-weight: 700;
      text-decoration: none;
      cursor: pointer;
    }

    button:hover, .toolbar-link:hover {
      background: var(--cyan);
      color: #06111d;
    }

    button:disabled { opacity: .35; cursor: not-allowed; }

    #pageInfo {
      min-width: 78px;
      color: var(--muted);
      font-size: .78rem;
      text-align: center;
    }

    #pdfContainer {
      min-height: calc(100vh - 70px);
      padding: 20px 8px 35px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      background: #252a33;
      overflow: auto;
    }

    .pdf-page {
      display: block;
      max-width: 100%;
      height: auto;
      background: white;
      box-shadow: 0 5px 25px rgba(0,0,0,.45);
    }

    #loading, #errorMessage {
      min-height: 55vh;
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 22px;
      color: var(--muted);
      text-align: center;
    }

    #errorMessage { display: none; }

    .spinner {
      width: 40px;
      height: 40px;
      border: 4px solid rgba(255,255,255,.15);
      border-top-color: var(--cyan);
      border-radius: 50%;
      animation: spin .8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    .error-card {
      max-width: 520px;
      padding: 25px;
      border: 1px solid var(--border);
      border-radius: 14px;
      background: var(--surface);
    }

    .error-card h2 { color: #ff8585; }
    .error-card p { color: var(--muted); }

    @media (max-width: 650px) {
      .toolbar { justify-content: center; }
      .title { width: 100%; text-align: center; }
      .controls { width: 100%; }
      #pdfContainer { padding-inline: 3px; }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner { animation: none; }
    }
  </style>
</head>

<body>
  <header class="toolbar">
    <div class="title" id="documentTitle">Document Viewer</div>

    <div class="controls" aria-label="PDF controls">
      <button id="previousPage" type="button" aria-label="Previous page">◀</button>
      <span id="pageInfo">Page 1 / 1</span>
      <button id="nextPage" type="button" aria-label="Next page">▶</button>
      <button id="zoomOut" type="button" aria-label="Zoom out">−</button>
      <button id="zoomReset" type="button">100%</button>
      <button id="zoomIn" type="button" aria-label="Zoom in">+</button>
      <a id="downloadLink" class="toolbar-link" href="#">Download</a>
    </div>

    <a class="toolbar-link" href="./index.html#documents">← Back</a>
  </header>

  <main id="pdfContainer">
    <div id="loading">
      <div class="spinner" aria-hidden="true"></div>
      <p>Loading document...</p>
    </div>

    <div id="errorMessage" role="alert">
      <div class="error-card">
        <h2>Unable to display document</h2>
        <p id="errorText"></p>
        <a class="toolbar-link" href="./index.html#documents">
          Back to Documents
        </a>
      </div>
    </div>
  </main>

  <script
    src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"
    defer></script>
  <script src="./viewer.js" defer></script>
</body>
</html>
  
