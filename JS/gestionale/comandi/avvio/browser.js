// Trova Chrome (o il browser predefinito) e apre gli indirizzi.
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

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

module.exports = { openUrls };
