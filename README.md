# AI Knowledge Base — AI 学习知识库

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![在线演示](https://img.shields.io/badge/在线演示-GitHub%20Pages-brightgreen)](https://meiyou1si.github.io/ai-knowledge-base/)
[![最新发布](https://img.shields.io/github/v/release/meiyou1si/ai-knowledge-base)](https://github.com/meiyou1si/ai-knowledge-base/releases/latest)

**[▶ 在线体验](https://meiyou1si.github.io/ai-knowledge-base/)**（打开即用，示例数据 17 条；填免费 AI 密钥后可提问自动入库） · **[⬇ 下载桌面客户端 + 浏览器插件](https://github.com/meiyou1si/ai-knowledge-base/releases/latest)**

本仓库 main 分支包含全部形态的最新代码：网页/PWA、Tauri 桌面客户端（`src-tauri/`）、浏览器插件（`extension/`）、MCP 服务（`mcp-server/`）、Skill 包（`skill/`）。Releases 里的安装包由 main 分支代码构建，版本与代码一致。

**AI 学习知识库，专为备考学生。** 一个不局限于某个 AI 的个人知识库框架：**你问 AI 知识点，AI 按一套固定规则自行系统化总结，自动归类入库**，长成一个分科目、按章节、公式教科书排版的知识点库。问一句，库里长出一小节体系；考前按科目章节翻、搜、筛，就能复习。

适合：期末复习、考研、考公、考证等一切需要「边问边攒、成体系复习」的备考场景。科目可随时新建，不只服务某一次考试。


![界面截图](docs/screenshot.png)

## 桌面客户端（推荐：和 Muse 里一样的体验）

不想在工具之间倒数据，就用桌面客户端：聊天提问和知识库在同一个应用里，问完自动总结入库，打开就是库。

1. 到 [Releases](https://github.com/meiyou1si/ai-knowledge-base/releases) 下载 Windows 安装包（Tauri 版仅约 1.7MB），双击安装（未签名，Windows 弹「未知发布者」时点「更多信息 → 仍要运行」）。客户端启动时会自动检查新版本。
2. 打开客户端，在设置里填一次自己的 AI 密钥（硅基流动等免费模型即可），之后在客户端里提问、复习、出题。
3. 想用自己惯用的 AI：在设置里点「关联 Codex / Claude Desktop / Cursor / Windsurf / Cline」，自动配好。之后在那边问知识点会自动进库，打开客户端即可看到，不用改配置文件。

数据存在本机用户目录，不上传任何服务器。网页版保留为在线演示和手机端入口（手机打开链接添加到主屏幕即可当 App 用，填密钥提问入库；与电脑端数据同步见「数据与同步」）。

## 浏览器插件（在网页版 AI 里一键存入）

大多数人用网页版 AI 提问。装上本仓库 `extension/` 插件后，ChatGPT、DeepSeek、Kimi、豆包、通义千问、腾讯元宝、Gemini 网页右下角会出现「存入知识库」按钮：问完点一下，问答进入本机客户端，填了 AI 密钥会自动总结归类入库，没填则进「待整理」科目（选中文字再点则只存选中内容）。内容只发往本机客户端，不经过任何服务器。安装方法见 [extension/README.md](extension/README.md)。

## 效果清单

- 首页科目总览，**每科单独一个页面**，不堆在一页
- 左侧目录冻结（滚动知识点时目录不动），默认只显示科目，点开才展开章节，点章节跳转定位
- 顶部搜索框直接输入，下拉出跨科结果
- 知识点文档式简洁排版，公式用 KaTeX 渲染成教科书形式（分数、根号、上下标）
- **★ 我问过的 / ☆ AI 补充重点** 两种标记，可筛选；每条标注来源
- **版本历史**：条目每次被编辑或 AI 合并更新前自动保存旧版（最多 10 版），可查看并一键恢复，恢复时当前版也先入历史
- **来源链接**：条目可带参考资料网址，核对时一键打开原文；AI 入库时有真实来源才填，不编造链接
- **查重合并**：同科目下标题相似或内容高度相似（标题不同、讲同一件事）自动合并更新，不产生重复条目
- **掌握程度**：条目可标记「还不熟 / 已掌握」，科目页可按还不熟筛选，首页汇总还不熟清单
- **知识图谱**：按科目聚类、同章相连的可视化图，橙圈标出还不熟的条目，点节点跳转
- **入库识别**：只有知识性问题才入库，办事、闲聊、一次性信息只回答不入库
- **三档入库模式**：全自动（默认，静默入库不打扰聊天）/ 先问再存 / 只存明说
- 口语化提问入库时自动整理为规范书面语言（教材式表述）
- **AI 出题页 + 题库**：独立出题页面，题型多选、每种题型单独填题量，可上传参考资料（PDF 含扫描版 OCR、Word、PPT、TXT、Markdown）为依据生成「题目+解析」练习题，生成后自动存入题库，可查看、下载、删除
- 深浅色切换；条目可新增/编辑/删除，可新建科目和章节；科目可整体删除（首页「各科概览」目录里点「删除科目」，弹出确认后连同该科练习题一并删除）
- 知识点存浏览器 localStorage、题库存 IndexedDB（空间大得多），支持导出/导入 JSON（含题库）、导出 Markdown；GitHub 同步时知识点与题库分两个文件同步，可开启自动同步（变化后约 8 秒自动推送）
- 自带备考模板示例数据：会计、考研政治、数学、计算机常识共 17 条（`data/sample.json`）

## 快速开始

纯静态、无构建步骤。任选一种：

```bash
# 方式一：本地起静态服务器（推荐，提问功能需要）
python3 -m http.server 8000
# 或 npm start
# 打开 http://localhost:8000

# 方式二：直接双击 index.html（提问功能建议用方式一或部署后使用）
```

打开后先看示例数据熟悉界面，再按下面三种方式之一关联 AI，开始边问边攒自己的库。

## 关联 AI：三种方式

三种方式共用同一套规则（`rules/RULES.md`），选一种顺手的即可，也可以混用。

### 方式一：网页内置提问（自带密钥 BYOK）

点右上角「向 AI 提问」→「AI 设置」，填 API 地址、密钥、模型名，保存后直接在网页里提问。AI 按规则返回结构化结果（`{"should_store":true/false,"answer":"回答","entries":[...]}`），前端自动校验、查重合并、入库并跳转展示；非知识性问题只回答不入库。

- 接口为 OpenAI 兼容格式，预设 DeepSeek、Gemini、OpenAI、Ollama 本地，也可自定义任意兼容接口（智谱、硅基流动、通义千问等填对应地址即可，见下方免费 API 指南）
- **密钥只保存在你自己的浏览器 localStorage，不经过任何服务器，不进导出文件**
- 免费优先：先用免费额度/免费模型，不够再考虑低价方案

### 方式二：MCP 接口（在你惯用的 AI 里问，自动入库）

`mcp-server/` 是一个 Node.js MCP server，提供 `add_entry`、`list_entries`、`search_entries`、`update_entry` 四个工具，数据读写 `data/entries.json`。装到支持 MCP 的 AI 客户端后，你在那边正常聊天提问，AI 会按入库识别与三档模式自己调用工具把知识点总结入库。

前置条件：Node.js ≥ 18。

```bash
cd mcp-server
npm install
node index.js   # 以 stdio 方式运行，一般由客户端自动拉起，不用手动常开
```

Claude Desktop 配置（`claude_desktop_config.json`，路径换成你机器上的绝对路径）：

```json
{
  "mcpServers": {
    "ai-knowledge-base": {
      "command": "node",
      "args": ["/absolute/path/to/ai-knowledge-base/mcp-server/index.js"]
    }
  }
}
```

Cursor 配置（项目根目录 `.muse/mcp.json`）：

```json
{
  "mcpServers": {
    "ai-knowledge-base": {
      "command": "node",
      "args": ["/absolute/path/to/ai-knowledge-base/mcp-server/index.js"]
    }
  }
}
```

Codex 配置（`~/.codex/config.toml`，路径换成你机器上的绝对路径；也可以用命令 `codex mcp add ai-knowledge-base -- node /绝对路径/mcp-server/index.js`）：

```toml
[mcp_servers.ai-knowledge-base]
command = "node"
args = ["/绝对路径/mcp-server/index.js"]
```

其他支持 MCP 的客户端同理：把启动命令填为 `node /绝对路径/mcp-server/index.js`。想把数据写到别处，可在配置里加环境变量 `KB_DATA_FILE` 指定 `entries.json` 路径。

**自动云同步（在 Codex / Claude 里问，打开链接即最新）**：想实现「问完自动入库、想看时打开网页就在」，把 MCP 和网页接到同一个**私有** GitHub 仓库上，设置一次后全自动：

1. 在 GitHub 新建一个**私有**仓库（如 `yourname/my-knowledge-data`），生成细粒度令牌，只授权该仓库 Contents 读写。
2. MCP 配置里加环境变量（Codex 在 `[mcp_servers.ai-knowledge-base]` 下加 `env = { KB_GITHUB_REPO = "yourname/my-knowledge-data", KB_GITHUB_TOKEN = "你的令牌" }`；Claude Desktop / Cursor 在配置的 `env` 字段里加同样两项）。之后每次入库会自动把数据推到私有仓库，同步结果会随工具返回。
3. 网页端打开设置 → GitHub 同步：填同一仓库和令牌，勾选「自动同步」并保存。之后打开页面自动拉取最新，网页里的改动也自动推送。

这样在 Codex 里问知识点，刷新网页链接就能看到，不用本地服务器、不用导入。令牌只存在你自己电脑和浏览器里，不要提交到任何仓库。

**在网页上复习（本地模式，无需导入）**：MCP 写的是本地 `data/entries.json`，在线网页读的是浏览器存储，两边默认不通。想在网页上看 MCP 入库的内容，在仓库根目录启动本地服务器：

```bash
node serve.mjs        # 或 npm start
```

然后打开 http://127.0.0.1:8765 ——网页会自动进入本地模式（右下角有标识），直接读 `data/entries.json`，网页里的增删改也直接写回该文件。在 Codex / Claude 里问完知识点，刷新这个本地网页就能看到最新条目，不用导入。题库同理存 `data/entries-quiz.json`。本地服务器只监听本机地址，外部无法访问；写文件前自动备份 `.bak`。

### 方式三：Skill 技能包（装到你的 agent 里，自动触发）

`skill/` 是给支持技能包的 agent 用的版本：把整个 `skill/` 文件夹复制到 agent 的技能目录，改名为 `ai-knowledge-base`：

| 环境 | 放法 |
| --- | --- |
| Muse（个人技能） | `~/.muse/skills/ai-knowledge-base/` |
| Muse（项目技能） | 项目根目录 `.muse/skills/ai-knowledge-base/` |
| Muse（自定义技能） | `~/workspace/custom-skills/ai-knowledge-base/` |
| 其他支持技能包的 agent | 放到该 agent 文档规定的技能目录，结构保持不变 |

```bash
mkdir -p ~/.muse/skills
cp -r skill ~/.muse/skills/ai-knowledge-base
```

**装完自动触发，不用手动调用**：你问知识性问题时 agent 会自行加载技能、按规则总结入库；也可以明说「存下来」强制入库。入库走 MCP 工具（若已配置）或随附脚本 `skill/scripts/add-entry.mjs`（无第三方依赖，自动查重合并）。安装后一般需新开会话生效。细节见 `skill/SKILL.md`。

## 免费 API 申请指南

原则：**免费优先**。记知识点是短文本任务，免费模型/免费额度完全够用。以下入口与额度以各平台官网最新说明为准，申请前请在平台内确认模型是否仍免费。

| 方案 | 申请入口 | 步骤要点 | 网页「AI 设置」填写 |
| --- | --- | --- | --- |
| **智谱 GLM（免费模型）** | open.bigmodel.cn | 注册并实名认证 → 控制台「API Keys」创建密钥 → 在模型广场选带「免费」标注的 GLM-4-Flash 系列模型 | 地址 `https://open.bigmodel.cn/api/paas/v4/`，模型填所选免费模型名 |
| **硅基流动 SiliconFlow（免费模型）** | cloud.siliconflow.cn | 注册登录 → 左侧「API 密钥」新建密钥 → 模型广场筛选「免费」模型（如部分 Qwen 开源模型） | 地址 `https://api.siliconflow.cn/v1`，模型填所选免费模型名 |
| **通义千问（免费额度）** | bailian.console.aliyun.com（阿里云百炼） | 注册阿里云并实名 → 开通百炼服务（新用户有免费额度）→ 「API-KEY」管理创建密钥 | 地址 `https://dashscope.aliyuncs.com/compatible-mode/v1`，模型如 `qwen-turbo`（以平台为准） |
| **DeepSeek（低价）** | platform.deepseek.com | 注册登录 → 「API keys」创建密钥 → 充值少量金额（几元可用很久，按量扣费） | 地址 `https://api.deepseek.com/v1`，模型 `deepseek-chat` |
| **Ollama（本地免费）** | ollama.com 下载安装 | 安装后终端运行 `ollama pull qwen2.5:7b` 拉模型（按电脑配置选大小）→ 保持 Ollama 在后台运行 | 地址 `http://localhost:11434/v1`，模型填已拉取的模型名，密钥可留空或填 `ollama` |
| **Gemini（免费额度，地区受限）** | aistudio.google.com/apikey | 用 Google 账号登录 AI Studio → 「Create API key」创建密钥。**注意：中国大陆地区可能无法直接访问/申请，账号地区不受支持时不要强行绕过**，优先用上面国内免费方案 | 地址 `https://generativelanguage.googleapis.com/v1beta/openai/`，模型如 `gemini-2.0-flash`（以平台为准） |

安全提醒：密钥只填在网页「AI 设置」里（存浏览器本地）或本机环境变量中，**不要把真实密钥写进代码、提交到仓库、或发给任何人**；怀疑泄露时立即去平台后台删除重建。

## 入库识别与三档模式

### 什么才入库

只有**知识性问题**才入库：概念定义、原理公式、方法步骤、对比辨析、题目背后考查的知识点、就参考资料提问。

**不入库**（只回答）：办事类（订票、查快递、写邮件、改文件）、闲聊、一次性信息（天气、临时通知、具体时间地点）、纯翻译润色、个人隐私。

**明确说存才存**：与科目体系无关的零散常识、来源不可靠或时效性强的信息，你没明确说「存下来」时不入库；你说「不用记」时不存，说「存/入库」时必存。

### 三档模式

| 模式 | 行为 | 适合谁 |
| --- | --- | --- |
| **全自动（默认）** | 知识性问题自动总结入库，入库后通知你存了哪几条，**可撤销**（说「撤销刚才那条」即可） | 边问边攒、想省事 |
| **先问再存** | 先列拟入库标题清单，你同意才写入 | 想自己把关质量 |
| **只存明说** | 平时只回答，你明确说「存下来」才入库 | 知识库只放精选笔记 |

完整口径见 `rules/RULES.md`，内置提问的系统提示词在 `prompts/system-prompt.md`，改规则改这两个文件（Skill 版同步改 `skill/SKILL.md`）。

## 数据与同步

- **网页数据**存在浏览器 localStorage：换浏览器/清缓存会丢，重要数据请定期导出备份。
- **导出/导入**：支持导出、导入 JSON（完整条目数据，用于备份与迁移），以及导出 Markdown（用于打印、贴到笔记软件复习）。**导出文件只含知识条目，不含 API 密钥与任何令牌。**
- **MCP / Skill 数据**写在仓库 `data/entries.json`。在线网页用浏览器存储，与它是两份数据；用本地服务器（`node serve.mjs`）打开网页则直接读写同一份文件，无需导入。手动导入 JSON 仅作兜底。
- **可选 GitHub 同步**：把仓库（或其中的 `data/entries.json`）同步到你自己的 GitHub 仓库，实现多设备备份与网页/MCP 数据互通。若在网页设置中填写 GitHub 令牌，务必注意：
  - 只用**细粒度令牌（Fine-grained token）**，只授权这一个仓库的内容读写，设置过期时间；
  - 令牌只存浏览器本地，**绝不提交进仓库、绝不写进代码或导出文件**；
  - 公开仓库里的数据任何人可见，含个人笔记时请用私有仓库；
  - 令牌泄露时立即到 GitHub 设置里撤销。

## 部署教程

纯静态站点，三种免费部署任选其一。注意：部署只是把网页放到网上，数据仍在各自浏览器 localStorage 里，不会因为部署就共享。

### GitHub Pages

1. 把本仓库推到 GitHub（Pages 免费版需公开仓库）。
2. 仓库页面 → Settings → Pages → Source 选 `Deploy from a branch`，分支选 `main`、目录选 `/ (root)`，保存。
3. 等一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

### Gitee Pages

1. 把仓库同步/推送到 Gitee（码云）。
2. 仓库页面 → 服务 → Gitee Pages，选择部署分支（`main`）与部署目录（根目录），点击部署（首次使用可能需要实名认证或审核，以平台提示为准）。
3. 访问 `https://<你的用户名>.gitee.io/<仓库名>/`。每次更新代码后需在 Gitee Pages 页面手动点「更新」重新部署。

### Cloudflare Pages

1. 登录 dash.cloudflare.com → Workers & Pages → Create → Pages。
2. 选 `Connect to Git` 连接你的 GitHub/GitLab 仓库（或 `Upload assets` 直接上传项目文件夹）。
3. 构建设置：Framework preset 选 `None`，Build command 留空，Build output directory 填 `/`（根目录）。保存并部署。
4. 访问分配的 `https://<项目名>.pages.dev/`，之后每次推送代码自动重新部署。

## 规则摘要

AI 总结入库时遵守 `rules/RULES.md`，核心几条：

1. 入库识别：只有知识性问题入库；办事/闲聊/一次性信息不入库；零散或不可靠内容明确说存才存。
2. 三档模式：全自动（默认，通知可撤销）/ 先问再存 / 只存明说。
3. 分科目、按章节目录排序，每科单独一个部分，科目可新建（不只服务某次考试）。
4. ★ 问过的 / ☆ 补充重点；每条标注来源，有参考资料以资料为准，没有则依据权威资料并标注。
5. 碎片化问题系统化总结，并回头优化已有相关条目；同科目标题相似合并更新，不产生重复条目。
6. 口语化提问整理为规范书面语言；公式 LaTeX 教科书排版；内容简洁、先结论后要点、易错点单列。
8. 免费优先；密钥与令牌只存本地，不进仓库、不进导出。

## 目录结构

```
├── index.html            # 前端入口
├── style.css             # 样式（文档式简洁排版、目录冻结、深浅色）
├── app.js                # 前端逻辑（渲染、搜索、增删改、导入导出、内置提问）
├── data/
│   ├── sample.json       # 备考模板示例数据（会计/考研政治/数学/计算机常识，17 条）
│   └── entries.json      # MCP server / Skill 脚本读写的数据文件（初始与示例一致）
├── rules/RULES.md        # 知识点总结规则（入库识别、三档模式、查重合并等）
├── prompts/system-prompt.md  # 内置提问的系统提示词
├── skill/
│   ├── SKILL.md          # 技能包（供 agent 使用，含安装方法）
│   └── scripts/add-entry.mjs  # 条目写入脚本（无依赖，自动查重合并）
├── extension/          # 浏览器插件：网页版 AI 一键存入知识库
├── src-tauri/          # Tauri 桌面客户端（单程序含 MCP 模式）
├── mcp-server/           # MCP 接口（Node.js，含 package.json）
├── serve.mjs             # 本地服务器：网页与 MCP 共用 data/entries.json（npm start）
├── package.json          # 根配置（npm start 起本地服务器，npm run mcp 启 MCP）
└── LICENSE               # MIT 许可证
```

## 安全说明

- AI 密钥与 GitHub 令牌只存在你自己的浏览器/客户端本地存储，不进导出文件、不上传本站。GitHub 令牌请用细粒度令牌，只授权数据仓库的 Contents 读写，并设置过期时间。
- 浏览器插件通过本机令牌与客户端配对，普通网页无法向知识库写入；插件权限仅限目标 AI 网站与本机客户端地址。
- 客户端每次保存数据自动轮换备份（保留最近 7 份），同步删除有墓碑记录，删掉的条目不会被其他设备推回来。
- 安装包未做代码签名，Windows 会提示未知发布者；请只从本仓库 Releases 下载。

## 版权提醒

- 本框架代码为 MIT 开源，可自由使用、修改、分发。
- 但**你入库的内容**（教材、课件、题库、老师讲义的摘录或改写）版权归原作者/出版社所有。个人学习自用一般无碍；**把知识库公开部署、分享或传播前，请自行确认内容授权，公开传播的版权责任由发布者自行承担**。建议公开仓库只放框架与自己的原创总结，含教材课件内容的条目放私有仓库。

## 维护状态

- **状态：维护中。** 本项目接口配置化：AI 服务的地址、密钥、模型名都在设置里填写，服务商接口或模型变更时改配置即可，一般不需要改代码；免费模型名单变化时以各平台官网为准，更新本文档表格即可。
- **暂停维护标注方式**：若项目暂停维护，维护者会在本节顶部加上醒目说明（如「⚠️ 本项目已暂停维护，最后验证日期：YYYY-MM-DD」），并在仓库页面标注 Archived（如适用）。在看到该标注前，可按「维护中」理解；使用前留意最后更新时间与平台接口是否已变化。

## 许可证

[MIT](LICENSE)
