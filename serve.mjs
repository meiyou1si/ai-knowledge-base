#!/usr/bin/env node
// 本地服务器：把网页和 MCP 共用同一份数据文件。
// 用法：node serve.mjs（或 npm start），然后打开 http://127.0.0.1:8765
// 网页打开时直接读 data/entries.json，网页里的增删改直接写回该文件；
// 在 Codex / Claude 里通过 MCP 入库后，刷新网页即可看到，无需导入。
// 只监听本机地址，外部无法访问。
import { createServer } from "node:http";
import { readFile, writeFile, rename, copyFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));
const PORT = Number(process.env.PORT || 8765);
const ENTRIES_FILE = join(ROOT, "data", "entries.json");
const QUIZ_FILE = join(ROOT, "data", "entries-quiz.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".md": "text/markdown; charset=utf-8",
};

async function readJsonArray(file) {
  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeJsonArray(file, data) {
  try { await copyFile(file, file + ".bak"); } catch { /* 首次写入无旧文件 */ }
  const tmp = file + ".tmp";
  await writeFile(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
  await rename(tmp, file);
}

function sendJson(res, code, obj) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");

  if (url.pathname === "/api/data" && req.method === "GET") {
    sendJson(res, 200, {
      local: true,
      entries: await readJsonArray(ENTRIES_FILE),
      quizBank: await readJsonArray(QUIZ_FILE),
    });
    return;
  }

  if (url.pathname === "/api/data" && req.method === "PUT") {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 20_000_000) req.destroy(); });
    req.on("end", async () => {
      try {
        const data = JSON.parse(body);
        if (!Array.isArray(data.entries)) throw new Error("entries 必须是数组");
        await writeJsonArray(ENTRIES_FILE, data.entries);
        if (Array.isArray(data.quizBank)) await writeJsonArray(QUIZ_FILE, data.quizBank);
        sendJson(res, 200, { ok: true });
      } catch (e) {
        sendJson(res, 400, { ok: false, error: String(e.message || e) });
      }
    });
    return;
  }

  if (url.pathname.startsWith("/api/")) { sendJson(res, 404, { ok: false }); return; }

  // 静态文件
  let path = decodeURIComponent(url.pathname);
  if (path === "/") path = "/index.html";
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end("Forbidden"); return; }
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error("not file");
    const content = await readFile(file);
    res.writeHead(200, {
      "Content-Type": MIME[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(content);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`AI 学习知识库（本地模式）：http://127.0.0.1:${PORT}`);
  console.log("网页与 MCP 共用 data/entries.json，在 AI 里入库后刷新网页即可看到。Ctrl+C 停止。");
});
