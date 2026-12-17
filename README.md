# Ibrahim — Data Analyst Portfolio

A runnable, zero-dependency personal portfolio website for **Ibrahim** (**Data Analyst**, **B.Sc. Computer Science — 9.09 CGPA**), built with an atmospheric dim obsidian & smoked-slate design, custom geometric/analytics SVG icons, interactive HTML5 `<canvas>` data charts, and filterable case studies.

## How to Run

### Option 1: Open Directly in Browser
Double-click `index.html` to open it in Chrome, Edge, or Firefox (works offline too, with graceful system font fallbacks).

### Option 2: Run Local HTTP Server (Windows PowerShell)
Double-click `start.bat`, or run:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\serve.ps1
```
Then open `http://127.0.0.1:8080/`.

## Files
- `index.html` — Semantic layout, custom inline SVG icon set, telemetry console, and case study modal.
- `styles.css` — Dim obsidian palette (`#080a0e`, muted teal `#4c9a92`, dusty amber `#c4955a`, slate indigo `#7681b3`) with spotlight hover effects and responsive layout.
- `app.js` — Ambient data-mesh background, role ticker, SQL/Metrics/Python console tabs, native Canvas analytics charts, skill/project filters, modal deep-dives, and validated contact form.
- `serve.ps1` / `start.bat` — Built-in Windows local web server launcher.
- `.nojekyll` — Ensures GitHub Pages serves static assets directly.

## Live Link (GitHub Pages)
To publish this portfolio at **`https://ibrahimpatel226655-gif.github.io/ibrahim-portfolio/`** (accessible from any device/network):

1. Sign in to GitHub (`https://github.com/ibrahimpatel226655-gif`) and create a **public** repository named **`ibrahim-portfolio`**.
2. Upload all files from this folder (`index.html`, `styles.css`, `app.js`, `.nojekyll`, `README.md`) to the `main` branch.
3. Open **Settings → Pages** in that repository, set **Source** to **Deploy from a branch**, select **`main`** and **`/ (root)`**, and click **Save**.
4. Wait 1–2 minutes for GitHub Pages to build, then open `https://ibrahimpatel226655-gif.github.io/ibrahim-portfolio/`.
