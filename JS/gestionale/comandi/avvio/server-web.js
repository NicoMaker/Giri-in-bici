// Server statico per il sito (HTML, CSS, JS, immagini).
const fs = require("fs");
const http = require("http");
const path = require("path");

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

const creaServerWeb = (rootDir, INDEX_PAGE) => {
  return http.createServer((req, res) => {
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
};

module.exports = { creaServerWeb };
