#!/usr/bin/env node
/**
 * AI 学习知识库 — MCP server（专为备考学生）
 * 让支持 MCP 的 AI 客户端（Claude Desktop、Cursor 等）在聊天时
 * 按 rules/RULES.md 的规则把知识点总结入库。
 * 数据读写仓库根目录 data/entries.json（可用环境变量 KB_DATA_FILE 指定其他路径）。
 *
 * 入库识别：只有知识性问题才调用 add_entry；办事/闲聊/一次性信息不入库。
 * 三档模式：全自动（默认，入库后通知用户且可撤销）/ 先问再存 / 只存明说，
 * 由客户端 AI 按用户当前选定的模式决定是否调用本工具。
 *
 * 启动：cd mcp-server && npm install && node index.js
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DATA_FILE =
  process.env.KB_DATA_FILE ||
  join(dirname(fileURLToPath(import.meta.url)), "..", "data", "entries.json");

function load() {
  if (!existsSync(DATA_FILE)) return [];
  try {
    const list = JSON.parse(readFileSync(DATA_FILE, "utf8"));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}
function save(entries) {
  mkdirSync(dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  writeFileSync(tmp, JSON.stringify(entries, null, 2) + "\n");
  renameSync(tmp, DATA_FILE);
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// 自动云同步：配置 KB_GITHUB_REPO + KB_GITHUB_TOKEN 后，每次入库自动把
// entries.json 推到该（私有）仓库，网页端打开时自动拉取，实现问完即入库、
// 打开链接即最新。未配置则只写本地文件。同步失败不影响本地入库。
async function syncToGithub(entries) {
  const repo = process.env.KB_GITHUB_REPO;
  const token = process.env.KB_GITHUB_TOKEN;
  if (!repo || !token) return "未配置云同步（仅本地）";
  const branch = process.env.KB_GITHUB_BRANCH || "main";
  const path = process.env.KB_GITHUB_PATH || "data/entries.json";
  const url = `https://api.github.com/repos/${repo}/contents/${path.split("/").map(encodeURIComponent).join("/")}`;
  const headers = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json" };
  try {
    let sha;
    const get = await fetch(`${url}?ref=${encodeURIComponent(branch)}`, { headers });
    if (get.ok) sha = (await get.json()).sha;
    else if (get.status !== 404) throw new Error("读取远端失败 HTTP " + get.status);
    const put = await fetch(url, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "知识库自动同步",
        branch,
        ...(sha ? { sha } : {}),
        content: Buffer.from(JSON.stringify(entries, null, 2) + "\n", "utf8").toString("base64"),
      }),
    });
    if (!put.ok) throw new Error("推送失败 HTTP " + put.status);
    return "已同步到 GitHub";
  } catch (e) {
    return "云同步失败（本地已保存）：" + e.message;
  }
}
const reply = (obj) => ({
  content: [{ type: "text", text: JSON.stringify(obj, null, 2) }],
});

// 标题归一化与相似判断：同科目标题相似视为同一知识点，合并更新而非新增
function normalizeTitle(t) {
  return String(t ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "");
}
function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}
function titlesSimilar(a, b) {
  const na = normalizeTitle(a);
  const nb = normalizeTitle(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const [short, long] = na.length <= nb.length ? [na, nb] : [nb, na];
  if (short.length >= 4 && long.includes(short)) return true;
  return 1 - levenshtein(na, nb) / Math.max(na.length, nb.length) >= 0.85;
}

const entryShape = {
  subject: z.string().describe("科目，如：会计、考研政治（可新建，优先复用已有科目）"),
  chapter: z.string().describe("章节，带序号，如：第1章 总论（可新建，优先复用已有章节）"),
  title: z.string().describe("知识点标题，规范书面表述（口语化提问也要整理为教材式标题）"),
  tag: z.enum(["star", "plus"]).describe("star=★用户问过的，plus=☆AI补充重点"),
  content: z.string().describe("结论与要点，教材式书面语言，先结论后要点，简洁明了"),
  formula: z.string().optional().describe("LaTeX 公式（不带 $ 包裹），没有则省略"),
  pitfalls: z.string().optional().describe("易错点，没有则省略"),
  source: z.string().optional().describe("来源标注：参考资料 / 权威资料补充（尽量注明出处，不编造）"),
};

const server = new McpServer({ name: "ai-knowledge-base", version: "0.1.0" });

server.tool(
  "add_entry",
  [
    "新增一条知识点到 AI 学习知识库。仅当用户的问题是知识性问题（概念、原理、公式、方法、对比辨析、题目考查的知识点）时才调用；办事、闲聊、一次性信息（天气、通知、时间地点）不要入库，只正常回答。与科目体系无关的零散常识、来源不可靠的信息，用户没明确说存时不要入库。",
    "三档入库模式（按用户当前选定，未选定用默认档）：全自动（默认）——自动入库，入库后简洁通知用户存了哪几条并说明可撤销；先问再存——先列拟入库标题征得同意再调用本工具；只存明说——只有用户明确说「存下来/入库」才调用。",
    "总结规则：分科目按章节、★问过的/☆补充重点、碎片知识系统化补齐框架、口语化提问整理为规范书面语言、标注来源、公式用 LaTeX。同科目内标题相似会自动合并更新已有条目（保留旧 id 与标题、★不降级）。调用前建议先用 list_entries/search_entries 查重。",
  ].join("\n"),
  entryShape,
  async (input) => {
    const entries = load();
    const data = {
      formula: "",
      pitfalls: "",
      source: "权威资料补充",
      ...input,
      updatedAt: Date.now(),
    };
    const i = entries.findIndex(
      (e) => e.subject === data.subject && titlesSimilar(e.title, data.title)
    );
    if (i >= 0) {
      const old = entries[i];
      const contentChanged = old.content !== data.content || old.pitfalls !== data.pitfalls;
      entries[i] = {
        ...old,
        ...data,
        id: old.id,
        title: old.title,
        chapter: old.chapter,
        tag: old.tag === "star" || data.tag === "star" ? "star" : "plus",
      };
      save(entries);
      return reply({ action: "merged", entry: entries[i], sync: await syncToGithub(entries) });
    }
    const entry = { id: uid(), ...data };
    entries.push(entry);
    save(entries);
    return reply({ action: "added", entry, sync: await syncToGithub(entries) });
  }
);

server.tool(
  "list_entries",
  "列出知识库条目（可按科目过滤），用于入库前查重、了解已有体系、以及用户撤销/核对时定位条目。",
  { subject: z.string().optional().describe("只看某个科目") },
  async ({ subject }) => {
    const entries = load().filter((e) => !subject || e.subject === subject);
    return reply({
      total: entries.length,
      entries: entries.map(({ id, subject, chapter, title, tag }) => ({
        id,
        subject,
        chapter,
        title,
        tag,
      })),
    });
  }
);

server.tool(
  "search_entries",
  "按关键词搜索知识点（标题/内容/科目/章节），用于入库前查重合并、复习答疑时引用已有条目。",
  { query: z.string().describe("搜索关键词") },
  async ({ query }) => {
    const q = query.toLowerCase();
    const hits = load().filter((e) =>
      (e.title + e.content + e.subject + e.chapter).toLowerCase().includes(q)
    );
    return reply({ total: hits.length, entries: hits });
  }
);

server.tool(
  "update_entry",
  "按 id 更新已有条目（优化旧条目：合并重复、修正口径、补易错点；全自动模式下用户要求撤销时也可配合处理）。只传要改的字段。",
  {
    id: z.string().describe("条目 id（从 list_entries/search_entries 获取）"),
    subject: z.string().optional(),
    chapter: z.string().optional(),
    title: z.string().optional(),
    tag: z.enum(["star", "plus"]).optional(),
    content: z.string().optional(),
    formula: z.string().optional(),
    pitfalls: z.string().optional(),
    source: z.string().optional(),
  },
  async ({ id, ...patch }) => {
    const entries = load();
    const i = entries.findIndex((e) => e.id === id);
    if (i < 0) return reply({ error: `找不到 id=${id} 的条目` });
    entries[i] = { ...entries[i], ...patch, updatedAt: Date.now() };
    save(entries);
    return reply({ action: "updated", entry: entries[i], sync: await syncToGithub(entries) });
  }
);

await server.connect(new StdioServerTransport());
