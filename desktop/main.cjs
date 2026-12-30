// AI 学习知识库桌面客户端：聊天提问 + 知识库在同一个应用里，
// 数据存在本机用户目录，内嵌 MCP 可一键关联 Codex / Claude Desktop。
const { app, BrowserWindow, ipcMain, shell } = require("electron");
const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");

const APP_ROOT = app.getAppPath();
const DATA_DIR = path.join(app.getPath("userData"), "data");
const ENTRIES_FILE = path.join(DATA_DIR, "entries.json");
const QUIZ_FILE = path.join(DATA_DIR, "entries-quiz.json");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

function seedIfMissing() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(ENTRIES_FILE)) {
    try { fs.copyFileSync(path.join(APP_ROOT, "data", "sample.json"), ENTRIES_FILE); }
    catch { fs.writeFileSync(ENTRIES_FILE, "[]\n"); }
  }
  if (!fs.existsSync(QUIZ_FILE)) fs.writeFileSync(QUIZ_FILE, "[]\n");
}
async function readArray(file) {
  try { const d = JSON.parse(await fsp.readFile(file, "utf8")); return Array.isArray(d) ? d : []; }
  catch { return []; }
}
async function writeArray(file, data) {
  try { await fsp.copyFile(file, file + ".bak"); } catch {}
  const tmp = file + ".tmp";
  await fsp.writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  await fsp.rename(tmp, file);
}
function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}
function startServer() {
  return new Promise(resolve => {
    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url, "http://127.0.0.1");
      if (url.pathname === "/api/data" && req.method === "GET") {
        sendJson(res, 200, { local: true, entries: await readArray(ENTRIES_FILE), quizBank: await readArray(QUIZ_FILE) });
        return;
      }
      if (url.pathname === "/api/data" && req.method === "PUT") {
        let body = "";
        req.on("data", c => { body += c; if (body.length > 20_000_000) req.destroy(); });
        req.on("end", async () => {
          try {
            const data = JSON.parse(body);
            if (!Array.isArray(data.entries)) throw new Error("entries 必须是数组");
            await writeArray(ENTRIES_FILE, data.entries);
            if (Array.isArray(data.quizBank)) await writeArray(QUIZ_FILE, data.quizBank);
            sendJson(res, 200, { ok: true });
          } catch (e) { sendJson(res, 400, { ok: false, error: String(e.message || e) }); }
        });
        return;
      }
      let p = decodeURIComponent(url.pathname);
      if (p === "/") p = "/index.html";
      const file = path.normalize(path.join(APP_ROOT, p));
      if (!file.startsWith(APP_ROOT)) { res.writeHead(403); res.end(); return; }
      try {
        const content = await fsp.readFile(file);
        res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", "Cache-Control": "no-store" });
        res.end(content);
      } catch { res.writeHead(404); res.end("404"); }
    });
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

function mcpScriptPath() {
  const packaged = path.join(process.resourcesPath || "", "mcp-server", "index.js");
  if (app.isPackaged && fs.existsSync(packaged)) return packaged;
  return path.join(APP_ROOT, "mcp-server", "index.js");
}
function backup(file) {
  if (fs.existsSync(file)) fs.copyFileSync(file, file + ".bak-" + Date.now());
}
const tomlStr = s => JSON.stringify(s); // JSON 字符串与 TOML 基本字符串兼容（路径反斜杠已转义）

ipcMain.handle("connect-codex", async () => {
  const file = path.join(os.homedir(), ".codex", "config.toml");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
  if (old.includes("[mcp_servers.ai-knowledge-base]"))
    return "Codex 已关联过（配置里已有 ai-knowledge-base）。重开 Codex 后问一个知识点试试。";
  backup(file);
  const block = `\n[mcp_servers.ai-knowledge-base]\ncommand = ${tomlStr(process.execPath)}\nargs = [${tomlStr(mcpScriptPath())}]\nenv = { ELECTRON_RUN_AS_NODE = "1", KB_DATA_FILE = ${tomlStr(ENTRIES_FILE)} }\n`;
  fs.writeFileSync(file, old + block, "utf8");
  return "已关联 Codex（原配置已备份）。请重开 Codex，之后问知识点会自动总结入库，打开本客户端即可看到。";
});
ipcMain.handle("connect-claude", async () => {
  const file = process.platform === "win32"
    ? path.join(app.getPath("appData"), "Claude", "claude_desktop_config.json")
    : path.join(os.homedir(), "Library", "Application Support", "Claude", "claude_desktop_config.json");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let cfg = {};
  if (fs.existsSync(file)) {
    try { cfg = JSON.parse(fs.readFileSync(file, "utf8")); }
    catch { return "Claude 配置文件格式异常，未做修改。请手动配置，方法见 README。"; }
  }
  if (cfg.mcpServers && cfg.mcpServers["ai-knowledge-base"])
    return "Claude Desktop 已关联过。重开 Claude 后问一个知识点试试。";
  backup(file);
  cfg.mcpServers = cfg.mcpServers || {};
  cfg.mcpServers["ai-knowledge-base"] = {
    command: process.execPath,
    args: [mcpScriptPath()],
    env: { ELECTRON_RUN_AS_NODE: "1", KB_DATA_FILE: ENTRIES_FILE },
  };
  fs.writeFileSync(file, JSON.stringify(cfg, null, 2) + "\n", "utf8");
  return "已关联 Claude Desktop（原配置已备份）。请重开 Claude，之后问知识点会自动总结入库。";
});

app.whenReady().then(async () => {
  seedIfMissing();
  const port = await startServer();
  const win = new BrowserWindow({
    width: 1280, height: 860, autoHideMenuBar: true,
    title: "AI 学习知识库",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false },
  });
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  win.loadURL(`http://127.0.0.1:${port}/`);
});
app.on("window-all-closed", () => app.quit());
