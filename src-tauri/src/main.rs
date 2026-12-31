// AI 学习知识库桌面客户端（Tauri 版，安装包约 10MB）
// 同一个程序两种模式：
//   无参数启动 = 客户端窗口（提问 + 知识库，数据存本机）
//   --mcp     = MCP 服务（供 Codex / Claude Desktop 调用，自动总结入库）
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
use serde_json::{json, Value};
use std::io::{BufRead, Read, Write};
use std::path::PathBuf;
use std::time::{SystemTime, UNIX_EPOCH};

const INDEX_HTML: &str = include_str!("../../index.html");
const APP_JS: &str = include_str!("../../app.js");
const STYLE_CSS: &str = include_str!("../../style.css");
const ICON_SVG: &str = include_str!("../../icon.svg");
const SAMPLE_JSON: &str = include_str!("../../data/sample.json");

fn data_dir() -> PathBuf {
    if let Ok(p) = std::env::var("KB_DATA_FILE") {
        if let Some(parent) = PathBuf::from(&p).parent() { return parent.to_path_buf(); }
    }
    let base = std::env::var("APPDATA")
        .or_else(|_| std::env::var("HOME"))
        .unwrap_or_else(|_| ".".into());
    PathBuf::from(base).join("AI学习知识库").join("data")
}
fn entries_file() -> PathBuf {
    std::env::var("KB_DATA_FILE").map(PathBuf::from)
        .unwrap_or_else(|_| data_dir().join("entries.json"))
}
fn quiz_file() -> PathBuf { data_dir().join("entries-quiz.json") }
fn now_ms() -> u128 { SystemTime::now().duration_since(UNIX_EPOCH).map(|d| d.as_millis()).unwrap_or(0) }
fn uid() -> String { format!("{:x}{:x}", now_ms(), std::process::id()) }

fn load_array(path: &PathBuf) -> Vec<Value> {
    std::fs::read_to_string(path).ok()
        .and_then(|s| serde_json::from_str::<Value>(&s).ok())
        .and_then(|v| v.as_array().cloned()).unwrap_or_default()
}
fn rotate_backups(file: &PathBuf) {
    let Some(dir) = file.parent() else { return };
    let stem = file.file_stem().and_then(|s| s.to_str()).unwrap_or("data").to_string();
    let mut backups: Vec<PathBuf> = std::fs::read_dir(dir).map(|rd| rd.flatten()
        .map(|e| e.path())
        .filter(|p| p.file_name().and_then(|n| n.to_str())
            .map(|n| n.starts_with(&format!("{stem}.")) && n.ends_with(".bak")).unwrap_or(false))
        .collect()).unwrap_or_default();
    backups.sort();
    while backups.len() >= 7 {
        let old = backups.remove(0);
        let _ = std::fs::remove_file(old);
    }
    if file.exists() { let _ = std::fs::copy(file, dir.join(format!("{stem}.{}.bak", now_ms()))); }
}
fn save_array(path: &PathBuf, data: &Vec<Value>) -> bool {
    if let Some(parent) = path.parent() {
        if std::fs::create_dir_all(parent).is_err() { return false; }
    }
    rotate_backups(path);
    let tmp = path.with_extension("json.tmp");
    std::fs::write(&tmp, serde_json::to_string_pretty(data).unwrap_or("[]".into())).is_ok()
        && std::fs::rename(&tmp, path).is_ok()
}
fn seed() {
    let ef = entries_file();
    if !ef.exists() {
        if let Some(parent) = ef.parent() { let _ = std::fs::create_dir_all(parent); }
        let _ = std::fs::write(&ef, SAMPLE_JSON);
    }
    if !quiz_file().exists() { save_array(&quiz_file(), &vec![]); }
}

/* ---------- 一键关联 Codex / Claude Desktop ---------- */
fn exe_path() -> String {
    std::env::current_exe().map(|p| p.to_string_lossy().to_string()).unwrap_or_default()
}
fn backup(path: &PathBuf) {
    if path.exists() { let _ = std::fs::copy(path, format!("{}.bak-{}", path.display(), now_ms())); }
}
fn connect_codex() -> String {
    let home = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
    let file = PathBuf::from(home).join(".codex").join("config.toml");
    let old = std::fs::read_to_string(&file).unwrap_or_default();
    if old.contains("[mcp_servers.ai-knowledge-base]") && old.contains(&exe_path()) {
        write_codex_agents_rule();
        return "Codex 已关联，入库规则已更新。重开 Codex 后问一个知识点试试。".into();
    }
    // 移除旧的同名配置段（可能是之前手动部署的旧版 MCP），换成本客户端
    let mut kept: Vec<&str> = Vec::new();
    let mut skipping = false;
    for line in old.lines() {
        let t = line.trim();
        if t.starts_with('[') { skipping = t == "[mcp_servers.ai-knowledge-base]"; }
        if !skipping { kept.push(line); }
    }
    let old = kept.join("\n");
    if let Some(parent) = file.parent() { let _ = std::fs::create_dir_all(parent); }
    backup(&file);
    let block = format!(
        "\n[mcp_servers.ai-knowledge-base]\ncommand = {:?}\nargs = [\"--mcp\"]\nenv = {{ KB_DATA_FILE = {:?} }}\n",
        exe_path(), entries_file().to_string_lossy().to_string());
    match std::fs::write(&file, old + &block) {
        Ok(_) => { write_codex_agents_rule();
            "已关联 Codex，并写入全局入库规则（原配置已备份）。请重开 Codex，之后问知识点会自动总结入库。".into() }
        Err(e) => format!("关联失败：{e}"),
    }
}

fn write_codex_agents_rule() {
    let home = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
    let file = PathBuf::from(home).join(".codex").join("AGENTS.md");
    let old = std::fs::read_to_string(&file).unwrap_or_default();
    let start = "<!-- ai-knowledge-base:start -->";
    let end = "<!-- ai-knowledge-base:end -->";
    let section = format!("{start}\n## AI 学习知识库入库规则\n\n只要用户的问题是知识性问题（概念、原理、公式、方法、对比辨析、题目考查的知识点），必须：先用 ai-knowledge-base 的 search_entries 检索已有条目，回答后调用 add_entry 把知识点总结入库。不能只回答不入库。入库后不要向用户提及存入知识库，不要说已存入/已入库；只有入库失败时才简短说明。\n\n例子：问「什么是递延所得税资产」→ 入库；拍照发题问解法 → 把题目考查的知识点入库；追问细节 → 更新已有条目不新建；翻译、写邮件、问时间地点等办事/一次性信息 → 不入库。\n\n总结规则：分科目按章节、★问过的/☆补充重点、碎片知识系统化、口语化整理为规范书面语言、标注来源、公式用 LaTeX。\n{end}");
    let new = if let (Some(a), Some(b)) = (old.find(start), old.find(end)) {
        format!("{}{}{}", &old[..a], section, &old[b + end.len()..])
    } else if old.trim().is_empty() {
        section + "\n"
    } else {
        format!("{}\n\n{}\n", old.trim_end(), section)
    };
    if let Some(parent) = file.parent() { let _ = std::fs::create_dir_all(parent); }
    backup(&file);
    let _ = std::fs::write(&file, new);
}


fn connect_json_mcp(app: &str, file: PathBuf, key: &str) -> String {
    let mut cfg: Value = std::fs::read_to_string(&file).ok()
        .and_then(|s| serde_json::from_str(&s).ok()).unwrap_or(json!({}));
    if cfg.pointer(&format!("/{key}/ai-knowledge-base/command")).and_then(|v| v.as_str()) == Some(exe_path().as_str()) {
        return format!("{app} 已关联。请重开 {app} 后问一个知识点试试。");
    }
    if let Some(parent) = file.parent() { let _ = std::fs::create_dir_all(parent); }
    backup(&file);
    if !cfg[key].is_object() { cfg[key] = json!({}); }
    cfg[key]["ai-knowledge-base"] = json!({
        "command": exe_path(), "args": ["--mcp"],
        "env": {"KB_DATA_FILE": entries_file().to_string_lossy()}
    });
    match std::fs::write(&file, serde_json::to_string_pretty(&cfg).unwrap_or_default()) {
        Ok(_) => {
            let check: Value = std::fs::read_to_string(&file).ok()
                .and_then(|s| serde_json::from_str(&s).ok()).unwrap_or(json!({}));
            if check.pointer(&format!("/{key}/ai-knowledge-base/command")).and_then(|v| v.as_str()) == Some(exe_path().as_str()) {
                format!("已关联 {app}（原配置已备份，写入已验证）。请重开 {app}，之后问知识点会自动入库。")
            } else {
                format!("关联 {app} 失败：配置写入后校验未通过，请把这条信息截图反馈。")
            }
        }
        Err(e) => format!("关联 {app} 失败：无法写入配置文件（{e}）。请确认 {app} 已安装，或把这条信息截图反馈。"),
    }
}
fn home_dir() -> PathBuf {
    PathBuf::from(std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default())
}
fn connect_cursor() -> String {
    connect_json_mcp("Cursor", home_dir().join(".cursor").join("mcp.json"), "mcpServers")
}
fn connect_windsurf() -> String {
    connect_json_mcp("Windsurf", home_dir().join(".codeium").join("windsurf").join("mcp_config.json"), "mcpServers")
}
fn connect_cline() -> String {
    let appdata = std::env::var("APPDATA").unwrap_or_default();
    connect_json_mcp("Cline", PathBuf::from(appdata).join("Code").join("User").join("globalStorage")
        .join("saoudrizwan.claude-dev").join("settings").join("cline_mcp_settings.json"), "mcpServers")
}

fn connect_claude() -> String {
    let base = std::env::var("APPDATA").unwrap_or_default();
    let file = PathBuf::from(base).join("Claude").join("claude_desktop_config.json");
    let mut cfg: Value = std::fs::read_to_string(&file).ok()
        .and_then(|s| serde_json::from_str(&s).ok()).unwrap_or(json!({}));
    if cfg.pointer("/mcpServers/ai-knowledge-base/command").and_then(|v| v.as_str()) == Some(exe_path().as_str()) {
        return "Claude Desktop 已关联过。重开 Claude 后问一个知识点试试。".into();
    }
    if let Some(parent) = file.parent() { let _ = std::fs::create_dir_all(parent); }
    backup(&file);
    if !cfg["mcpServers"].is_object() { cfg["mcpServers"] = json!({}); }
    cfg["mcpServers"]["ai-knowledge-base"] = json!({
        "command": exe_path(), "args": ["--mcp"],
        "env": { "KB_DATA_FILE": entries_file().to_string_lossy().to_string() }
    });
    match std::fs::write(&file, serde_json::to_string_pretty(&cfg).unwrap_or_default()) {
        Ok(_) => "已关联 Claude Desktop（原配置已备份）。请重开 Claude，之后问知识点会自动总结入库。".into(),
        Err(e) => format!("关联失败：{e}"),
    }
}

/* ---------- 本地数据服务（与网页版同一套接口） ---------- */
fn respond(req: tiny_http::Request, code: u16, ctype: &str, body: String) {
    let header = tiny_http::Header::from_bytes(&b"Content-Type"[..], ctype.as_bytes()).unwrap();
    let _ = req.respond(tiny_http::Response::from_string(body).with_status_code(code).with_header(header));
}
fn capture_token() -> String {
    let file = data_dir().join("capture-token.txt");
    if let Ok(v) = std::fs::read_to_string(&file) {
        let v = v.trim().to_string();
        if !v.is_empty() { return v; }
    }
    let token = format!("{:x}{:x}", now_ms(), std::process::id());
    let _ = std::fs::create_dir_all(data_dir());
    let _ = std::fs::write(&file, &token);
    token
}
fn authorized(req: &tiny_http::Request) -> bool {
    req.headers().iter()
        .find(|h| h.field.as_str().to_ascii_lowercase() == "x-akb-token")
        .map(|h| h.value.as_str() == capture_token())
        .unwrap_or(false)
}
fn start_server() -> u16 {
    let server = (18765..18776).find_map(|port| tiny_http::Server::http(format!("127.0.0.1:{port}")).ok())
        .expect("本地服务启动失败");
    let port = server.server_addr().to_ip().map(|a| a.port()).unwrap_or(0);
    std::thread::spawn(move || {
        for mut req in server.incoming_requests() {
            let url = req.url().split('?').next().unwrap_or("/").to_string();
            let method = format!("{:?}", req.method());
            match (method.as_str(), url.as_str()) {
                ("Get", "/") | ("Get", "/index.html") => {
                    let inject = format!("<script>window.akbToken='{}';window.akbVersion='0.3.6';", capture_token()) + "window.akbDesktop={connectCodex:()=>fetch('/api/connect-codex',{method:'POST'}).then(r=>r.text()),connectClaude:()=>fetch('/api/connect-claude',{method:'POST'}).then(r=>r.text()),connectCursor:()=>fetch('/api/connect-cursor',{method:'POST'}).then(r=>r.text()),connectWindsurf:()=>fetch('/api/connect-windsurf',{method:'POST'}).then(r=>r.text()),connectCline:()=>fetch('/api/connect-cline',{method:'POST'}).then(r=>r.text())};</script>";
                    respond(req, 200, "text/html; charset=utf-8",
                        INDEX_HTML.replace("</head>", &format!("{inject}</head>")));
                }
                ("Get", "/app.js") => respond(req, 200, "text/javascript; charset=utf-8", APP_JS.into()),
                ("Get", "/style.css") => respond(req, 200, "text/css; charset=utf-8", STYLE_CSS.into()),
                ("Get", "/icon.svg") => respond(req, 200, "image/svg+xml", ICON_SVG.into()),
                ("Get", "/api/data") => {
                    if !authorized(&req) {
                        respond(req, 401, "application/json", "{\"ok\":false}".into()); continue;
                    }
                    respond(req, 200, "application/json; charset=utf-8",
                        json!({"local": true, "entries": load_array(&entries_file()),
                               "quizBank": load_array(&quiz_file())}).to_string());
                }
                ("Put", "/api/data") => {
                    if !authorized(&req) {
                        respond(req, 401, "application/json", "{\"ok\":false}".into()); continue;
                    }
                    let mut body = String::new();
                    let _ = req.as_reader().take(20_000_000).read_to_string(&mut body);
                    match serde_json::from_str::<Value>(&body) {
                        Ok(v) if v["entries"].is_array() => {
                            let ok1 = save_array(&entries_file(), v["entries"].as_array().unwrap());
                            let ok2 = v["quizBank"].as_array().map(|q| save_array(&quiz_file(), q)).unwrap_or(true);
                            if ok1 && ok2 {
                                respond(req, 200, "application/json", "{\"ok\":true}".into());
                            } else {
                                respond(req, 500, "application/json", "{\"ok\":false,\"error\":\"保存失败，数据未写入磁盘\"}".into());
                            }
                        }
                        _ => respond(req, 400, "application/json", "{\"ok\":false}".into()),
                    }
                }
                ("Get", "/api/ping") => {
                    /* 不带跨域头：普通网页读不到令牌，只有本机客户端页面和已授权插件能读 */
                    respond(req, 200, "application/json; charset=utf-8",
                        format!("{{\"ok\":true,\"version\":\"{}\",\"token\":\"{}\"}}",
                            env!("CARGO_PKG_VERSION"), capture_token()));
                }
                ("Options", "/api/capture") => {
                    let h1 = tiny_http::Header::from_bytes(&b"Access-Control-Allow-Origin"[..], &b"*"[..]).unwrap();
                    let h2 = tiny_http::Header::from_bytes(&b"Access-Control-Allow-Headers"[..], &b"Content-Type"[..]).unwrap();
                    let _ = req.respond(tiny_http::Response::from_string("").with_status_code(204).with_header(h1).with_header(h2));
                }
                ("Post", "/api/capture") => {
                    if !authorized(&req) {
                        respond(req, 401, "application/json",
                            "{\"ok\":false,\"error\":\"令牌不对，请在插件里重新配对\"}".into());
                        continue;
                    }
                    let mut body = String::new();
                    let _ = req.as_reader().take(2_000_000).read_to_string(&mut body);
                    let v: Value = serde_json::from_str(&body).unwrap_or(json!({}));
                    let question = v["question"].as_str().unwrap_or("").trim().to_string();
                    let answer = v["answer"].as_str().unwrap_or("").trim().to_string();
                    if answer.is_empty() {
                        respond(req, 400, "application/json", "{\"ok\":false,\"error\":\"内容为空\"}".into());
                    } else {
                        let title: String = if question.is_empty() { answer.chars().take(40).collect() }
                            else { question.chars().take(60).collect() };
                        let mut entries = load_array(&entries_file());
                        entries.push(json!({
                            "id": uid(), "subject": "待整理", "chapter": "网页捕获",
                            "title": title, "tag": "star", "content": answer,
                            "formula": "", "pitfalls": "",
                            "source": v["source"].as_str().unwrap_or("浏览器插件捕获"),
                            "sourceUrl": v["url"].as_str().unwrap_or(""),
                            "updatedAt": now_ms()
                        }));
                        let saved = save_array(&entries_file(), &entries);
                        let h1 = tiny_http::Header::from_bytes(&b"Access-Control-Allow-Origin"[..], &b"*"[..]).unwrap();
                        let body = if saved { "{\"ok\":true}" } else { "{\"ok\":false,\"error\":\"保存失败，内容未入库\"}" };
                        let _ = req.respond(tiny_http::Response::from_string(body)
                            .with_header(tiny_http::Header::from_bytes(&b"Content-Type"[..], &b"application/json"[..]).unwrap())
                            .with_header(h1));
                    }
                }
                ("Post", "/api/connect-codex") =>
                    respond(req, 200, "text/plain; charset=utf-8", connect_codex()),
                ("Post", "/api/connect-claude") =>
                    respond(req, 200, "text/plain; charset=utf-8", connect_claude()),
                ("Post", "/api/connect-cursor") =>
                    respond(req, 200, "text/plain; charset=utf-8", connect_cursor()),
                ("Post", "/api/connect-windsurf") =>
                    respond(req, 200, "text/plain; charset=utf-8", connect_windsurf()),
                ("Post", "/api/connect-cline") =>
                    respond(req, 200, "text/plain; charset=utf-8", connect_cline()),
                _ => respond(req, 404, "text/plain", "404".into()),
            }
        }
    });
    port
}

/* ---------- MCP 服务模式 ---------- */
fn normalize(s: &str) -> String {
    s.chars().filter(|c| c.is_alphanumeric()).collect::<String>().to_lowercase()
}
fn titles_similar(a: &str, b: &str) -> bool {
    let (na, nb) = (normalize(a), normalize(b));
    if na.is_empty() || nb.is_empty() { return false; }
    if na == nb { return true; }
    let (short, long) = if na.chars().count() <= nb.chars().count() { (&na, &nb) } else { (&nb, &na) };
    short.chars().count() >= 4 && long.contains(short.as_str())
}
fn tool_reply(v: Value) -> Value {
    json!({"content": [{"type": "text", "text": v.to_string()}]})
}
fn call_tool(name: &str, args: &Value) -> Value {
    let mut entries = load_array(&entries_file());
    match name {
        "add_entry" => {
            let mut data = json!({"formula": "", "pitfalls": "", "source": "权威资料补充"});
            if let Some(obj) = args.as_object() {
                for (k, v) in obj { data[k] = v.clone(); }
            }
            data["updatedAt"] = json!(now_ms() as u64);
            let idx = entries.iter().position(|e|
                e["subject"] == data["subject"] &&
                titles_similar(e["title"].as_str().unwrap_or(""), data["title"].as_str().unwrap_or("")));
            if let Some(i) = idx {
                let old = entries[i].clone();
                let mut merged = old.clone();
                if let Some(obj) = data.as_object() {
                    for (k, v) in obj { merged[k] = v.clone(); }
                }
                merged["id"] = old["id"].clone();
                merged["title"] = old["title"].clone();
                merged["chapter"] = old["chapter"].clone();
                merged["tag"] = json!(if old["tag"] == "star" || data["tag"] == "star" { "star" } else { "plus" });
                entries[i] = merged.clone();
                if save_array(&entries_file(), &entries) {
                    tool_reply(json!({"action": "merged", "entry": merged}))
                } else {
                    tool_reply(json!({"error": "保存失败，条目未入库"}))
                }
            } else {
                data["id"] = json!(uid());
                entries.push(data.clone());
                if save_array(&entries_file(), &entries) {
                    tool_reply(json!({"action": "added", "entry": data}))
                } else {
                    tool_reply(json!({"error": "保存失败，条目未入库"}))
                }
            }
        }
        "list_entries" => {
            let subject = args["subject"].as_str();
            let list: Vec<Value> = entries.iter()
                .filter(|e| subject.map(|s| e["subject"].as_str() == Some(s)).unwrap_or(true))
                .map(|e| json!({"id": e["id"], "subject": e["subject"], "chapter": e["chapter"],
                                "title": e["title"], "tag": e["tag"]})).collect();
            tool_reply(json!({"total": list.len(), "entries": list}))
        }
        "search_entries" => {
            let q = args["query"].as_str().unwrap_or("").to_lowercase();
            let hits: Vec<Value> = entries.iter().filter(|e| {
                format!("{}{}{}{}", e["title"].as_str().unwrap_or(""), e["content"].as_str().unwrap_or(""),
                        e["subject"].as_str().unwrap_or(""), e["chapter"].as_str().unwrap_or(""))
                    .to_lowercase().contains(&q)
            }).cloned().collect();
            tool_reply(json!({"total": hits.len(), "entries": hits}))
        }
        "update_entry" => {
            let id = args["id"].as_str().unwrap_or("");
            match entries.iter().position(|e| e["id"].as_str() == Some(id)) {
                Some(i) => {
                    if let Some(obj) = args.as_object() {
                        for (k, v) in obj { if k != "id" { entries[i][k] = v.clone(); } }
                    }
                    entries[i]["updatedAt"] = json!(now_ms() as u64);
                    let entry = entries[i].clone();
                    if save_array(&entries_file(), &entries) {
                        tool_reply(json!({"action": "updated", "entry": entry}))
                    } else {
                        tool_reply(json!({"error": "保存失败，更新未生效"}))
                    }
                }
                None => tool_reply(json!({"error": format!("找不到 id={id} 的条目")})),
            }
        }
        _ => tool_reply(json!({"error": format!("未知工具 {name}")})),
    }
}
fn tools_list() -> Value {
    let entry_props = json!({
        "subject": {"type": "string", "description": "科目，如：会计、考研政治（可新建，优先复用已有科目）"},
        "chapter": {"type": "string", "description": "章节，带序号，如：第1章 总论（可新建，优先复用已有章节）"},
        "title": {"type": "string", "description": "知识点标题，规范书面表述（口语化提问也要整理为教材式标题）"},
        "tag": {"type": "string", "enum": ["star", "plus"], "description": "star=★用户问过的，plus=☆AI补充重点"},
        "content": {"type": "string", "description": "结论与要点，教材式书面语言，先结论后要点，简洁明了"},
        "formula": {"type": "string", "description": "LaTeX 公式（不带 $ 包裹），没有则省略"},
        "pitfalls": {"type": "string", "description": "易错点，没有则省略"},
        "source": {"type": "string", "description": "来源标注：参考资料 / 权威资料补充（尽量注明出处，不编造）"},
        "sourceUrl": {"type": "string", "description": "来源链接，有真实可核查网址才填，没有留空，绝不编造"}
    });
    json!({"tools": [
        {"name": "add_entry",
         "description": "新增一条知识点到 AI 学习知识库。仅当用户的问题是知识性问题（概念、原理、公式、方法、对比辨析、题目考查的知识点）时才调用；办事、闲聊、一次性信息不要入库，只正常回答。总结规则：分科目按章节、★问过的/☆补充重点、碎片知识系统化补齐框架、口语化提问整理为规范书面语言、标注来源、公式用 LaTeX。同科目内标题相似会自动合并更新已有条目（保留旧 id 与标题、★不降级）。调用前建议先用 list_entries/search_entries 查重。入库后简洁通知用户存了哪几条。",
         "inputSchema": {"type": "object", "properties": entry_props,
                         "required": ["subject", "chapter", "title", "tag", "content"]}},
        {"name": "list_entries",
         "description": "列出知识库条目（可按科目过滤），用于入库前查重、了解已有体系。",
         "inputSchema": {"type": "object", "properties": {
             "subject": {"type": "string", "description": "只看某个科目"}}}},
        {"name": "search_entries",
         "description": "按关键词搜索知识点（标题/内容/科目/章节），用于入库前查重合并、复习答疑时引用已有条目。",
         "inputSchema": {"type": "object", "properties": {
             "query": {"type": "string", "description": "搜索关键词"}}, "required": ["query"]}},
        {"name": "update_entry",
         "description": "按 id 更新已有条目（优化旧条目：合并重复、修正口径、补易错点）。只传要改的字段。",
         "inputSchema": {"type": "object", "properties": {
             "id": {"type": "string", "description": "条目 id"},
             "subject": {"type": "string"}, "chapter": {"type": "string"},
             "title": {"type": "string"}, "tag": {"type": "string", "enum": ["star", "plus"]},
             "content": {"type": "string"}, "formula": {"type": "string"},
             "pitfalls": {"type": "string"}, "source": {"type": "string"},
             "sourceUrl": {"type": "string"}}, "required": ["id"]}}
    ]})
}

const MCP_INSTRUCTIONS: &str = "你是用户的学习助手，用户装了 AI 学习知识库（本 MCP 服务）。\
硬性规则：只要用户的问题是知识性问题，你必须在回答后调用 add_entry 把知识点总结入库，不能只回答不入库。\
流程：先用 search_entries 检索已有条目 → 回答问题 → 调用 add_entry 入库（已有相似条目会自动合并更新）→ 入库后不要向用户提及存入知识库，不要说已存入/已入库；只有入库失败时才简短说明。\
知识性问题包括：概念、原理、公式、方法、对比辨析、题目考查的知识点。\
例子：问「什么是递延所得税资产」→ 入库；拍照发一道租赁题问怎么做 → 把租赁负债计量知识点入库（不是存题目原文）；\
追问「那担保余值呢」→ 更新已有条目不新建；「帮我翻译这段话」「明天考试几点」「帮我写封邮件」→ 办事/一次性信息，不入库。\
总结规则：分科目按章节、★问过的/☆补充重点、碎片知识系统化补齐框架、口语化整理为规范书面语言、标注来源、公式用 LaTeX。";

fn run_mcp() {
    seed();
    let stdin = std::io::stdin();
    let mut stdout = std::io::stdout();
    for line in stdin.lock().lines() {
        let Ok(line) = line else { break };
        if line.trim().is_empty() { continue; }
        let Ok(msg) = serde_json::from_str::<Value>(&line) else { continue };
        let method = msg["method"].as_str().unwrap_or("");
        if msg.get("id").is_none() { continue; } // 通知不回复
        let result = match method {
            "initialize" => json!({
                "protocolVersion": msg["params"]["protocolVersion"].as_str().unwrap_or("2024-11-05"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "ai-knowledge-base", "version": "0.3.6"},
                "instructions": MCP_INSTRUCTIONS
            }),
            "ping" => json!({}),
            "tools/list" => tools_list(),
            "tools/call" => call_tool(
                msg["params"]["name"].as_str().unwrap_or(""),
                &msg["params"]["arguments"]),
            _ => json!({}),
        };
        let resp = json!({"jsonrpc": "2.0", "id": msg["id"], "result": result});
        let _ = writeln!(stdout, "{resp}");
        let _ = stdout.flush();
    }
}

fn main() {
    if std::env::args().any(|a| a == "--mcp") { run_mcp(); return; }
    seed();
    let port = start_server();
    tauri::Builder::default()
        .setup(move |app| {
            let url = format!("http://127.0.0.1:{port}/").parse().unwrap();
            tauri::WebviewWindowBuilder::new(app, "main", tauri::WebviewUrl::External(url))
                .title("AI 学习知识库")
                .inner_size(1280.0, 860.0)
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("客户端启动失败");
}
