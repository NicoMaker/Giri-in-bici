const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");

const args = process.argv.slice(2);
const mode = args[0] === "dev" ? "dev" : "start";
// target: "gestionale" | "index" | "giri"
const target = ["gestionale", "index", "giri"].includes(args[1])
  ? args[1]
  : "index";

const forceSingle = args.includes("--single");
const forceBoth = args.includes("--both");

// Di default apre entrambi su "index" (sia in dev che in start),
// tranne se forzato con --single. Con --both apre sempre entrambi.
const openBoth = forceBoth || (!forceSingle && target === "index");

const rootDir = path.resolve(__dirname, "..");

// Porta del server dati (gestionale / API)
const DATA_PORT = Number(process.env.PORT || 3000);
const DATA_URL = `http://localhost:${DATA_PORT}`;

// Porta del server statico per l'app web (index.html, giri.html, immagini, CSS, JS)
const WEB_PORT = Number(process.env.WEB_PORT || 5500);
const INDEX_PAGE = process.env.INDEX_FILE || "index.html";
const GIRI_PAGE = process.env.GIRI_FILE || "giri.html";

const WEB_URL =
  target === "giri"
    ? `http://localhost:${WEB_PORT}/${GIRI_PAGE}`
    : `http://localhost:${WEB_PORT}/${INDEX_PAGE}`;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".gpx": "application/gpx+xml",
  ".xml": "application/xml; charset=utf-8",
};

// 1. Avvia il server dati sulla porta 3000
const serverCmd =
  mode === "dev"
    ? ["npx", ["nodemon", "scripts/server.js"]]
    : ["node", ["scripts/server.js"]];

const dataServer = spawn(serverCmd[0], serverCmd[1], {
  cwd: rootDir,
  env: {
    ...process.env,
    PORT: String(DATA_PORT),
  },
  stdio: "inherit",
  shell: process.platform === "win32",
});

function findChromeBinary() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const candidates =
    process.platform === "win32"
      ? [
          path.join(
            process.env["ProgramFiles"] || "C:\\Program Files",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
          path.join(
            process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
          path.join(
            process.env.LOCALAPPDATA || "",
            "Google\\Chrome\\Application\\chrome.exe",
          ),
        ]
      : process.platform === "darwin"
        ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]
        : ["google-chrome", "chromium", "chromium-browser"];

  for (const candidate of candidates) {
    if (candidate.includes(path.sep) || candidate.includes("/")) {
      if (fs.existsSync(candidate)) return candidate;
    } else {
      return candidate;
    }
  }
  return null;
}

function openDefaultBrowser(url) {
  if (process.platform === "win32") {
    spawn("cmd", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
    }).unref();
  } else if (process.platform === "darwin") {
    spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
  } else {
    spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
  }
}

function openInChrome(url) {
  const chrome = findChromeBinary();
  if (chrome) {
    const child = spawn(chrome, [url], { detached: true, stdio: "ignore" });
    child.on("error", () => openDefaultBrowser(url));
    child.unref();
    return;
  }
  openDefaultBrowser(url);
}

function openUrls(urls) {
  const list = Array.isArray(urls) ? urls : [urls];
  list.forEach((url, idx) => {
    setTimeout(() => openInChrome(url), idx * 350);
  });
}

let opened = false;
function waitForDataPortAndOpen(urlsToOpen, attemptsLeft = 30) {
  if (opened) return;

  const req = http.get(DATA_URL, (res) => {
    res.resume();
    opened = true;
    openUrls(urlsToOpen);
  });

  req.on("error", () => {
    if (attemptsLeft > 0) {
      setTimeout(
        () => waitForDataPortAndOpen(urlsToOpen, attemptsLeft - 1),
        500,
      );
    } else {
      opened = true;
      openUrls(urlsToOpen);
    }
  });

  req.setTimeout(1000, () => req.destroy());
}

let webServer = null;

if (target === "gestionale") {
  console.log(`Solo gestionale su ${DATA_URL}`);
  waitForDataPortAndOpen(
    openBoth
      ? [DATA_URL, `http://localhost:${WEB_PORT}/${INDEX_PAGE}`]
      : DATA_URL,
  );
} else {
  // 2. Avvia il server statico per l'app web sulla porta 5500
  webServer = http.createServer((req, res) => {
    const rawUrl = (req.url || "/").split("?")[0];
    let safePath = decodeURIComponent(rawUrl);
    if (safePath === "/") safePath = `/${INDEX_PAGE}`;

    const filePath = path.join(rootDir, safePath);
    const rootWithSep = rootDir.endsWith(path.sep)
      ? rootDir
      : rootDir + path.sep;

    if (filePath !== rootDir && !filePath.startsWith(rootWithSep)) {
      res.writeHead(403);
      return res.end("Accesso negato");
    }

    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404);
        return res.end("File non trovato: " + safePath);
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });

  webServer.listen(WEB_PORT, () => {
    console.log(`Server dati su ${DATA_URL}`);
    console.log(`App web su ${WEB_URL}`);
    const urls = openBoth ? [DATA_URL, WEB_URL] : WEB_URL;
    waitForDataPortAndOpen(urls);
  });
}

function shutdown() {
  if (webServer) webServer.close();
  dataServer.kill("SIGINT");
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
dataServer.on("exit", (code) => {
  if (webServer) webServer.close();
  process.exit(code ?? 0);
});
