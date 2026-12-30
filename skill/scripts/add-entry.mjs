#!/usr/bin/env node
/**
 * AI 学习知识库 — 条目写入脚本（无第三方依赖，Node >= 18 直接运行）
 *
 * 用法：
 *   node skill/scripts/add-entry.mjs entry.json          # 从 JSON 文件读条目
 *   cat entry.json | node skill/scripts/add-entry.mjs    # 从 stdin 读条目
 *   node skill/scripts/add-entry.mjs --data /path/to/entries.json entry.json
 *
 * 输入格式（任一）：
 *   单条对象            {"subject":"会计","chapter":"第1章 总论","title":"…","tag":"star","content":"…"}
 *   条目数组            [ {...}, {...} ]
 *   带 entries 的对象   {"entries":[ {...} ]}（也可带 should_store:false，此时不写入）
 *
 * 数据文件路径优先级：--data 参数 > 环境变量 KB_DATA_FILE > 仓库 data/entries.json
 * 查重合并：同一科目内标题归一化后相同或高度相似，合并更新旧条目而非新增。
 * 输出：结果 JSON（stdout），含每条的 action（added/merged/skipped）与总数。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
let dataArg = null;
const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--data") dataArg = args[++i];
  else if (args[i] === "--help" || args[i] === "-h") {
    console.log("用法: node add-entry.mjs [--data <entries.json>] [entry.json]  # 无文件参数时从 stdin 读");
    process.exit(0);
  } else positional.push(args[i]);
}

const DATA_FILE = resolve(
  dataArg ||
    process.env.KB_DATA_FILE ||
    join(dirname(fileURLToPath(import.meta.url)), "..", "..", "data", "entries.json")
);

function fail(message) {
  console.error(JSON.stringify({ ok: false, error: message }));
  process.exit(1);
}

// ---- 读取输入 ----
let raw;
try {
  raw = positional[0] ? readFileSync(positional[0], "utf8") : readFileSync(0, "utf8");
} catch (e) {
  fail(`读取输入失败: ${e.message}`);
}
let input;
try {
  input = JSON.parse(raw);
} catch (e) {
  fail(`输入不是合法 JSON: ${e.message}`);
}

if (input && !Array.isArray(input) && input.should_store === false) {
  console.log(JSON.stringify({ ok: true, skipped: true, reason: "should_store=false，不入库", dataFile: DATA_FILE }));
  process.exit(0);
}
const incoming = Array.isArray(input) ? input : Array.isArray(input?.entries) ? input.entries : [input];
if (!incoming.length) fail("输入中没有条目");

// ---- 校验与规范化 ----
const REQUIRED = ["subject", "chapter", "title", "content"];
function normalizeEntry(e, idx) {
  if (!e || typeof e !== "object") fail(`第 ${idx + 1} 条不是对象`);
  for (const k of REQUIRED) {
    if (typeof e[k] !== "string" || !e[k].trim()) fail(`第 ${idx + 1} 条缺少必填字段 ${k}`);
  }
  const tag = e.tag ?? "star";
  if (tag !== "star" && tag !== "plus") fail(`第 ${idx + 1} 条 tag 只能是 star 或 plus`);
  return {
    subject: e.subject.trim(),
    chapter: e.chapter.trim(),
    title: e.title.trim(),
    tag,
    content: e.content.trim(),
    formula: typeof e.formula === "string" ? e.formula : "",
    pitfalls: typeof e.pitfalls === "string" ? e.pitfalls : "",
    source: typeof e.source === "string" && e.source.trim() ? e.source.trim() : "权威资料补充",
    verified: e.verified === true,
  };
}

// ---- 标题归一化与相似判断 ----
function normalizeTitle(t) {
  return t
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
  const dist = levenshtein(na, nb);
  return 1 - dist / Math.max(na.length, nb.length) >= 0.85;
}

// ---- 读取现有数据 ----
let entries = [];
if (existsSync(DATA_FILE)) {
  try {
    const parsed = JSON.parse(readFileSync(DATA_FILE, "utf8"));
    if (!Array.isArray(parsed)) fail(`数据文件 ${DATA_FILE} 内容不是数组`);
    entries = parsed;
  } catch (e) {
    if (e instanceof SyntaxError) fail(`数据文件 ${DATA_FILE} 不是合法 JSON，未做任何修改`);
    throw e;
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const results = [];

for (const [idx, rawEntry] of incoming.entries()) {
  const data = normalizeEntry(rawEntry, idx);
  const i = entries.findIndex((e) => e.subject === data.subject && titlesSimilar(e.title, data.title));
  if (i >= 0) {
    const old = entries[i];
    const contentChanged = old.content !== data.content || old.pitfalls !== data.pitfalls;
    entries[i] = {
      ...old,
      ...data,
      id: old.id,
      // 合并时保留更规范的旧标题与章节归属，避免标题越并越长
      title: old.title,
      chapter: old.chapter,
      // ★ 优先：用户问过的标记不因补充降级
      tag: old.tag === "star" || data.tag === "star" ? "star" : "plus",
      // 内容实质改动后回到待核实，除非本次输入明确为已核实
      verified: data.verified ? true : contentChanged ? false : old.verified === true,
      updatedAt: Date.now(),
    };
    results.push({ action: "merged", id: entries[i].id, subject: data.subject, title: entries[i].title });
  } else {
    const entry = { id: uid(), ...data, updatedAt: Date.now() };
    entries.push(entry);
    results.push({ action: "added", id: entry.id, subject: data.subject, title: data.title });
  }
}

// ---- 原子写入 ----
mkdirSync(dirname(DATA_FILE), { recursive: true });
const tmp = `${DATA_FILE}.tmp`;
writeFileSync(tmp, JSON.stringify(entries, null, 2) + "\n");
renameSync(tmp, DATA_FILE);

console.log(JSON.stringify({ ok: true, dataFile: DATA_FILE, results, total: entries.length }, null, 2));
