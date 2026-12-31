"use strict";
/* AI 知识点总结库 — 纯静态前端，数据存 localStorage。
   关联 AI 方式一：内置提问（OpenAI 兼容接口，自带密钥）。
   规则见 rules/RULES.md 与 prompts/system-prompt.md。 */

const LS_ENTRIES = "akb_entries_v1";
const LS_SETTINGS = "akb_settings_v1";
const LS_THEME = "akb_theme";
const LS_ONBOARDED = "akb_onboarded";
const LS_SAMPLE_VERSION = "akb_sample_version";
const LS_QUIZ_BANK = "akb_quiz_bank_v1";
const SAMPLE_VERSION = 2;
const OLD_SAMPLE_TITLES = ["函数的定义","单调性判断","期望与方差","内存与硬盘的区别","HTTP 与 HTTPS","借贷记账法","资产负债表与利润表的区别","存货发出计价方法","矛盾的普遍性与特殊性","实事求是思想路线","社会主义核心价值观"];

const SAMPLE = [
  {subject:"数学",chapter:"第1章 函数",title:"函数的定义",tag:"star",
   content:"函数是两个非空数集之间的一种对应关系：对于定义域内每一个 x，按照对应法则 f，都有唯一确定的 y 与之对应。记作 y=f(x)。三要素：定义域、值域、对应法则。",
   formula:"y=f(x),\\quad x\\in A",pitfalls:"一个 x 只能对应一个 y；一个 y 可以对应多个 x。",source:"示例数据"},
  {subject:"数学",chapter:"第1章 函数",title:"单调性判断",tag:"plus",
   content:"在区间 I 上任取 x1<x2，若 f(x1)<f(x2) 则单调递增；若 f(x1)>f(x2) 则单调递减。也可以用导数符号判断：f'(x)>0 递增，f'(x)<0 递减。",
   formula:"x_1<x_2,\\ f(x_1)<f(x_2)\\Rightarrow f\\text{ 在 }I\\text{ 上递增}",pitfalls:"单调性是区间上的性质，不能只看某一点。",source:"示例数据"},
  {subject:"数学",chapter:"第2章 概率",title:"期望与方差",tag:"plus",
   content:"期望 E(X) 是随机变量取值的加权平均；方差 D(X) 刻画取值偏离期望的程度。常用公式 D(X)=E(X²)−[E(X)]²。",
   formula:"D(X)=E(X^2)-[E(X)]^2",pitfalls:"D(aX+b)=a²D(X)，常数 b 不影响方差。",source:"示例数据"},
  {subject:"计算机常识",chapter:"第1章 硬件",title:"内存与硬盘的区别",tag:"star",
   content:"内存像书桌：速度快、容量小、断电清空，存放正在处理的数据；硬盘像书柜：容量大、长期保存、速度慢。处理文件时先从硬盘读入内存，加工后再存回硬盘。",
   formula:"",pitfalls:"内存不够会卡顿，硬盘不够是存不下，两者不能互相替代。",source:"示例数据"},
  {subject:"计算机常识",chapter:"第2章 网络",title:"HTTP 与 HTTPS",tag:"plus",
   content:"HTTP 是明文传输的网页协议；HTTPS 在 HTTP 外层加了 TLS 加密，数据传输中被窃听也看不懂，浏览器地址栏会显示小锁标志。",
   formula:"",pitfalls:"HTTPS 只保证传输加密，不代表网站本身可信。",source:"示例数据"},
  {subject:"会计",chapter:"第1章 会计基础",title:"借贷记账法",tag:"star",
   content:"借贷记账法以「借」「贷」作为记账符号：资产、费用类账户借方记增加、贷方记减少；负债、所有者权益、收入类账户贷方记增加、借方记减少。基本规则是「有借必有贷，借贷必相等」，每笔分录借方金额合计等于贷方金额合计。",
   formula:"\\text{资产}=\\text{负债}+\\text{所有者权益}",pitfalls:"「借」「贷」只是记账符号，不表示借入或贷出；判断增减先看账户类别。",source:"示例数据（备考模板）"},
  {subject:"会计",chapter:"第2章 财务报表",title:"资产负债表与利润表的区别",tag:"plus",
   content:"资产负债表反映企业在某一时点的财务状况（资产、负债、所有者权益），是静态报表；利润表反映企业在一定会计期间的经营成果（收入、费用、利润），是动态报表。两者的勾稽关系：利润表得出的净利润经利润分配后进入资产负债表的留存收益。",
   formula:"",pitfalls:"资产负债表是时点数、利润表是时期数，编制时不要混用期间口径。",source:"示例数据（备考模板）"},
  {subject:"会计",chapter:"第3章 存货",title:"存货发出计价方法",tag:"plus",
   content:"发出存货的计价方法主要有先进先出法、月末一次加权平均法、移动加权平均法和个别计价法。物价上涨时，先进先出法下发出存货成本较低、当期利润较高；加权平均法下成本较均衡。计价方法一经选定不得随意变更。",
   formula:"\\text{加权平均单价}=\\frac{\\text{期初存货成本}+\\text{本期购入成本}}{\\text{期初数量}+\\text{本期购入数量}}",pitfalls:"后进先出法在我国会计准则下不允许使用。",source:"示例数据（备考模板）"},
  {subject:"考研政治",chapter:"第1章 马克思主义基本原理",title:"矛盾的普遍性与特殊性",tag:"star",
   content:"矛盾的普遍性指矛盾存在于一切事物中、贯穿事物发展过程的始终；特殊性指不同事物的矛盾各有其特点。普遍性与特殊性相互联结：普遍性寓于特殊性之中，特殊性包含普遍性。方法论要求坚持具体问题具体分析，把马克思主义基本原理同中国具体实际相结合。",
   formula:"",pitfalls:"主要矛盾与矛盾的主要方面不要混淆：前者决定事物的发展方向，后者决定事物的性质。",source:"示例数据（备考模板）"},
  {subject:"考研政治",chapter:"第2章 毛泽东思想",title:"实事求是思想路线",tag:"plus",
   content:"实事求是是毛泽东思想的活的灵魂之一，也是党的思想路线的核心：一切从实际出发，理论联系实际，在实践中检验真理和发展真理。它要求把马克思列宁主义普遍原理同中国革命和建设的具体实践相结合，反对主观主义、教条主义和经验主义。",
   formula:"",pitfalls:"实事求是与解放思想、与时俱进、求真务实是统一的整体，不要割裂理解。",source:"示例数据（备考模板）"},
  {subject:"考研政治",chapter:"第3章 思想道德与法治",title:"社会主义核心价值观",tag:"plus",
   content:"社会主义核心价值观分三个层面：国家层面倡导富强、民主、文明、和谐；社会层面倡导自由、平等、公正、法治；公民个人层面倡导爱国、敬业、诚信、友善。三个层面相互联系、相互贯通，是社会主义核心价值体系的高度凝练和集中表达。",
   formula:"",pitfalls:"注意区分三个层面的对应词，考试常以错位搭配的方式设陷阱。",source:"示例数据（备考模板）"},
  {subject:"会计",chapter:"第4章 租赁",title:"租赁负债与使用权资产的初始计量",tag:"star",
   content:"承租人在租赁期开始日确认使用权资产和租赁负债。租赁负债按尚未支付的租赁付款额现值计量，租赁付款额包括固定付款额减租赁激励、取决于指数或比率的可变付款额、合理确定将行使的购买选择权行权价、终止租赁罚款以及担保余值下预计应支付的款项。使用权资产成本=租赁负债初始金额+预付租金-租赁激励+初始直接费用+预计复原成本。无预付、激励和初始直接费用时，两者初始金额相等。",
   formula:"\\text{租赁负债}=\\sum \\frac{\\text{租赁付款额}}{(1+r)^t}",pitfalls:"担保余值按预计应支付的款项计入，而不是担保余值全额；后续每期利息=期初租赁负债余额×折现率，计入财务费用。",source:"示例数据（备考模板）"},
  {subject:"会计",chapter:"第5章 收入",title:"收入确认五步法",tag:"plus",
   content:"收入确认五步法：①识别与客户订立的合同；②识别合同中的单项履约义务；③确定交易价格；④将交易价格分摊至各单项履约义务；⑤在履行履约义务时确认收入。判断在某一时段内还是某一时点履行，决定收入确认的时点与方式。",
   formula:"",pitfalls:"交易价格不含代第三方收取的款项和预期退还客户的款项；可变对价要受不发生重大转回的限制。",source:"示例数据（备考模板）"},
  {subject:"数学",chapter:"第3章 线性代数",title:"特征值与特征向量",tag:"star",
   content:"若非零向量 x 满足 Ax=λx，则 λ 为矩阵 A 的特征值，x 为对应特征向量。特征值由特征方程 |λE-A|=0 求解。n 阶矩阵有 n 个特征值（重根按重数计），特征值之和等于矩阵的迹，特征值之积等于矩阵的行列式。",
   formula:"|\\lambda E-A|=0,\\quad Ax=\\lambda x\\ (x\\ne 0)",pitfalls:"特征向量必须是非零向量；不同特征值的特征向量线性无关。",source:"示例数据"},
  {subject:"数学",chapter:"第2章 概率",title:"协方差与相关系数",tag:"plus",
   content:"协方差刻画两个随机变量同向或反向变化的程度，相关系数是协方差的标准化，取值在 [-1,1] 之间。相关系数为 0 只说明不相关（无线性关系），不能推出相互独立；相互独立则一定不相关。",
   formula:"\\rho_{XY}=\\frac{\\operatorname{Cov}(X,Y)}{\\sqrt{D(X)}\\,\\sqrt{D(Y)}}",pitfalls:"独立 ⇒ 不相关，不相关 ⇏ 独立；正态分布下不相关与独立等价。",source:"示例数据"},
  {subject:"计算机常识",chapter:"第3章 数据结构",title:"时间复杂度与大 O 表示法",tag:"plus",
   content:"时间复杂度刻画算法运行时间随输入规模 n 增长的趋势，大 O 表示法只保留最高阶项并忽略常数系数。常见量级由小到大：O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)。比较算法时先看量级，量级相同再看常数和实际场景。",
   formula:"T(n)=O(f(n))",pitfalls:"大 O 是上界估计，不等于实际运行时间；空间复杂度需单独评估。",source:"示例数据"},
  {subject:"考研政治",chapter:"第4章 中国近现代史纲要",title:"新民主主义革命的总路线",tag:"plus",
   content:"新民主主义革命总路线：无产阶级领导的，人民大众的，反对帝国主义、封建主义和官僚资本主义的革命。革命对象是帝国主义、封建主义、官僚资本主义；革命动力包括工人阶级、农民阶级、城市小资产阶级和民族资产阶级；领导力量是无产阶级及其政党。",
   formula:"",pitfalls:"民族资产阶级既有革命性又有妥协性，是革命动力之一，不要与官僚资产阶级混淆。",source:"示例数据（备考模板）"}

];

const PROVIDERS = {
  zhipu:{base:"https://open.bigmodel.cn/api/paas/v4",model:"glm-4-flash",
    guide:`<strong>智谱 GLM（免费，但网页直连受限）</strong>：glm-4-flash 模型免费使用。注意：智谱接口未开放浏览器跨域访问，在网页版里直接调用会被浏览器拦截（报 Failed to fetch）；网页版请优先用硅基流动等支持网页直连的服务商，智谱更适合本地/MCP 场景。
      <ol><li>打开 <a href="https://open.bigmodel.cn/" target="_blank" rel="noopener">open.bigmodel.cn</a>，用手机号注册并登录；</li>
      <li>进入控制台，找到「API Keys」，点击创建并复制密钥；</li>
      <li>把密钥粘贴到下方「API 密钥」，保存即可提问。</li></ol>`},
  siliconflow:{base:"https://api.siliconflow.cn/v1",model:"Qwen/Qwen2.5-7B-Instruct",
    guide:`<strong>硅基流动 SiliconFlow（免费模型，推荐）</strong>：支持网页直连，平台提供多个免费模型，模型名以平台免费模型列表为准，下方填的是示例 Qwen/Qwen2.5-7B-Instruct，若不可用请换成列表里的免费模型名。
      <ol><li>打开 <a href="https://siliconflow.cn/" target="_blank" rel="noopener">siliconflow.cn</a> 注册并登录；</li>
      <li>在控制台「API 密钥」里新建密钥并复制；</li>
      <li>粘贴到下方「API 密钥」，并确认「模型」是平台当前免费列表中的模型名。</li></ol>`},
  deepseek:{base:"https://api.deepseek.com/v1",model:"deepseek-chat",
    guide:`<strong>DeepSeek（低价）</strong>：按量计费，价格很低，充少量金额可用很久。
      <ol><li>打开 <a href="https://platform.deepseek.com/" target="_blank" rel="noopener">platform.deepseek.com</a> 注册并登录，按需充值；</li>
      <li>在「API keys」页面创建密钥并复制（只显示一次，请妥善保存）；</li>
      <li>粘贴到下方「API 密钥」保存。</li></ol>`},
  qwen:{base:"https://dashscope.aliyuncs.com/compatible-mode/v1",model:"qwen-turbo",
    guide:`<strong>通义千问（新用户免费额度）</strong>：阿里云百炼平台，新用户有免费额度。
      <ol><li>打开 <a href="https://bailian.console.aliyun.com/" target="_blank" rel="noopener">bailian.console.aliyun.com</a>，用阿里云账号登录并开通百炼；</li>
      <li>在「API-KEY 管理」中创建密钥并复制；</li>
      <li>粘贴到下方「API 密钥」保存。</li></ol>`},
  ollama:{base:"http://localhost:11434/v1",model:"qwen2.5:7b",
    guide:`<strong>Ollama 本地（完全免费）</strong>：模型跑在自己电脑上，不需要密钥。
      <ol><li>打开 <a href="https://ollama.com/" target="_blank" rel="noopener">ollama.com</a> 下载安装 Ollama；</li>
      <li>在终端运行 <code>ollama pull qwen2.5:7b</code> 下载模型并保持 Ollama 运行；</li>
      <li>下方「API 密钥」留空保存即可。注意：部署在 https 网站时浏览器可能拦截访问本机地址，本机直接打开页面最稳。</li></ol>`},
  gemini:{base:"https://generativelanguage.googleapis.com/v1beta/openai",model:"gemini-2.0-flash",
    guide:`<strong>Gemini（免费额度，大陆地区可能受限）</strong>：
      <ol><li>打开 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>，用 Google 账号登录；</li>
      <li>点击「Create API key」创建并复制密钥；</li>
      <li>粘贴到下方「API 密钥」保存。大陆地区访问可能受限，连不上时请改用硅基流动等国内免费选项。</li></ol>`},
  openai:{base:"https://api.openai.com/v1",model:"gpt-4o-mini",
    guide:`<strong>OpenAI</strong>：按量计费，需绑定支付方式充值；大陆地区访问可能受限。
      <ol><li>打开 <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener">platform.openai.com/api-keys</a> 注册并登录；</li>
      <li>创建新的 API key 并复制（只显示一次）；</li>
      <li>粘贴到下方「API 密钥」保存。</li></ol>`},
  custom:{base:"",model:"",
    guide:`<strong>自定义</strong>：填任意 OpenAI 兼容接口的地址（通常以 <code>/v1</code> 结尾）、密钥和模型名，保存即可。`}
};
const DEFAULT_PROVIDER = "siliconflow";

const FALLBACK_SYSTEM_PROMPT = `你是一个知识点总结助手。用户向你提问，你先判断这个问题是否值得入库，再只输出 JSON，不要输出其他文字。
入库识别（should_store）：
- 知识性问题（概念、原理、方法、考点、可长期复用的知识）→ should_store=true，把知识系统化总结成条目放入 entries。
- 办事、闲聊、一次性信息（查天气、设提醒、寒暄、只对当下有用的信息）→ should_store=false，entries 为空数组，只在 answer 里直接回答。
answer 字段：给用户看的回答，先给结论、简洁明了；should_store=true 时也要写，让用户不点开条目就能看到答案。
条目规则：
1. 分科目、按章节目录归类；科目或章节不存在时新建，章节带序号，命名简洁（如「中国税收」「第1章 增值税」）。
2. 用户亲自问的知识点标 "star"（★）；你觉得重要、顺带补充的标 "plus"（☆）。
3. 碎片化、口语化的问题不要只答碎片、不要保留口语原话：整理为规范书面语言（教材式表述），系统化补齐相关框架与前后关联，可输出多条条目。
4. 有参考资料以资料为准；没有则依据权威资料总结，并在 source 字段标注来源类型。有真实可核查的来源网址时填 sourceUrl，没有就填空字符串，绝不编造链接。
5. 公式用 LaTeX 写在 formula 字段（教科书排版），没有公式填空字符串。
6. 内容简洁明了：先给结论，再给要点；易错点单独写 pitfalls。
输出格式（严格 JSON）：
{"should_store":true,"answer":"给用户的回答","entries":[{"subject":"科目","chapter":"章节","title":"标题","tag":"star","content":"结论与要点","formula":"LaTeX公式或空","pitfalls":"易错点或空","source":"来源标注","sourceUrl":"真实来源网址或空"}]}
不入库时：{"should_store":false,"answer":"给用户的回答","entries":[]}`;

let entries = loadEntries();
let localMode = false; /* 本地服务器模式：与 MCP 共用 data/entries.json */
let localSaveTimer = null, localSaveWarned = false;
function scheduleLocalSave(){
  if(!localMode) return;
  clearTimeout(localSaveTimer);
  localSaveTimer = setTimeout(async () => {
    try{
      const r = await fetch("/api/data", {method:"PUT", headers:{"Content-Type":"application/json", "X-AKB-Token": window.akbToken || ""},
        body:JSON.stringify({entries, quizBank})});
      if(!r.ok) throw new Error("HTTP " + r.status);
    }catch(e){
      if(!localSaveWarned){ localSaveWarned = true;
        alert("写回本地数据文件失败（" + e.message + "）。改动暂存在浏览器里，请确认本地服务器 serve.mjs 还在运行。"); }
    }
  }, 500);
}
async function initLocalMode(){
  if(!["localhost", "127.0.0.1"].includes(location.hostname)) return;
  try{
    const r = await fetch("/api/data", {cache:"no-store", headers:{"X-AKB-Token": window.akbToken || ""}});
    if(!r.ok) return;
    const data = await r.json();
    if(!data.local || !Array.isArray(data.entries)) return;
    entries = data.entries;
    quizBank = Array.isArray(data.quizBank) ? data.quizBank : [];
    localMode = true;
    const badge = document.createElement("div");
    badge.textContent = window.akbDesktop ? "客户端模式 · 数据在本机" : "本地模式 · 与 MCP 共用数据文件";
    badge.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:60;font-size:12px;padding:4px 10px;border-radius:999px;background:var(--surface,#fff);border:1px solid var(--border,#ddd);color:var(--muted,#666)";
    document.body.appendChild(badge);
    render();
    /* 外部 AI（Codex/Claude 经 MCP）入库后自动刷新，无需手动重开 */
    let lastSnapshot = JSON.stringify({entries, quizBank});
    setInterval(async () => {
      if(!$("#entryPanel").hidden) return; /* 正在编辑时不打扰 */
      try{
        const rr = await fetch("/api/data", {cache:"no-store", headers:{"X-AKB-Token": window.akbToken || ""}});
        if(!rr.ok) return;
        const dd = await rr.json();
        const snap = JSON.stringify({entries:dd.entries, quizBank:dd.quizBank || []});
        if(snap !== lastSnapshot){
          lastSnapshot = snap;
          entries = dd.entries; quizBank = dd.quizBank || [];
          render();
        }
      }catch(e){}
    }, 4000);
  }catch(e){/* 不是本地服务器，照旧用浏览器存储 */}
}
let settings = loadSettings();
let view = {type:"home"};           // {type:"home"} | {type:"subject", subject} | {type:"quiz"} | {type:"bank"} | {type:"bankDetail", id}
let quizBank = loadQuizBank();
let quizState = {subject:"", extra:"", file:null, fileName:"", status:"", statusErr:false, output:"", lastSavedId:"",
  types:[["单选题",10,false],["多选题",5,false],["判断题",5,false],["简答题",2,false],["计算题",2,false],["综合题",1,false],["论述题",1,false],["案例分析题",1,false]]
    .map(([name,count,on]) => ({name,count,on}))};
let tagFilter = "all";              // all | star | plus
let expanded = new Set();           // 目录中展开的科目
let currentChapter = null;
let manualJumpUntil = 0; /* 手动跳转后短暂锁定当前章节，避免滚动监听覆盖 */

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); } /* 函数声明提升：loadEntries 首次播种时即需调用 */

function loadEntries(){
  try{
    const raw = localStorage.getItem(LS_ENTRIES);
    if(raw){
      let list = JSON.parse(raw);
      /* 示例版本迁移：旧版内置示例升级为新版，用户自增/修改的条目保留 */
      if(Number(localStorage.getItem(LS_SAMPLE_VERSION) || 1) < SAMPLE_VERSION){
        const kept = list.filter(e => !(String(e.source || "").startsWith("示例数据") && OLD_SAMPLE_TITLES.includes(e.title)));
        const keptTitles = new Set(kept.map(e => e.subject + "/" + e.title));
        const fresh = SAMPLE.filter(e => !keptTitles.has(e.subject + "/" + e.title))
          .map(e => ({...e, id:uid(), updatedAt:Date.now()}));
        list = kept.concat(fresh);
        localStorage.setItem(LS_ENTRIES, JSON.stringify(list));
        localStorage.setItem(LS_SAMPLE_VERSION, String(SAMPLE_VERSION));
      }
      return list;
    }
  }catch(e){/* 损坏则用示例 */}
  const seeded = SAMPLE.map(e => ({...e, id:uid(), updatedAt:Date.now()}));
  localStorage.setItem(LS_ENTRIES, JSON.stringify(seeded));
  localStorage.setItem(LS_SAMPLE_VERSION, String(SAMPLE_VERSION));
  return seeded;
}
let deletedIds = (() => { try{ return JSON.parse(localStorage.getItem("akb_deleted_ids")) || []; }catch(e){ return []; } })();
function recordDeleted(ids){
  const now = Date.now();
  for(const id of ids) if(id && !deletedIds.some(d => d.id === id)) deletedIds.push({id, deletedAt:now});
  deletedIds = deletedIds.filter(d => Date.now() - (d.deletedAt || 0) < 180*24*3600*1000).slice(-2000);
  localStorage.setItem("akb_deleted_ids", JSON.stringify(deletedIds));
}
function saveEntries(){
  try{ const prev = localStorage.getItem(LS_ENTRIES); if(prev) localStorage.setItem("akb_entries_backup", prev); }catch(e){}
  localStorage.setItem(LS_ENTRIES, JSON.stringify(entries));
  scheduleLocalSave();
  scheduleAutoSync();
}
let autoSyncTimer = null, suppressAutoSync = false;
function scheduleAutoSync(){
  if(suppressAutoSync || !settings?.autoSync || !settings.github?.repo || !settings.github?.token) return;
  clearTimeout(autoSyncTimer);
  autoSyncTimer = setTimeout(() => {
    ghPush(true).then(() => localStorage.setItem("akb_last_sync", String(Date.now())))
      .catch(() => {
        const el = document.querySelector("#ghStatus");
        if(el){ el.className = "ask-status err"; el.textContent = "自动同步失败：请检查网络与令牌，数据已保存在本机。"; }
      });
  }, 8000);
}
function loadSettings(){
  let saved = {};
  try{ saved = JSON.parse(localStorage.getItem(LS_SETTINGS)) || {}; }catch(e){ saved = {}; }
  return {
    provider:DEFAULT_PROVIDER,
    base:PROVIDERS[DEFAULT_PROVIDER].base,
    key:"",
    model:PROVIDERS[DEFAULT_PROVIDER].model,
    storeMode:"auto",
    autoSync:false,
    ...saved,
    github:{repo:"", branch:"main", path:"data/entries.json", token:"", ...(saved.github || {})}
  };
}
function saveSettings(){ localStorage.setItem(LS_SETTINGS, JSON.stringify(settings)); }
function loadQuizBank(){
  try{ const list = JSON.parse(localStorage.getItem(LS_QUIZ_BANK)); return Array.isArray(list) ? list : []; }
  catch(e){ return []; }
}
function idbKv(mode, fn){
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("akb-db", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("kv");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("kv", mode);
      const req = fn(tx.objectStore("kv"));
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    };
  });
}
function saveQuizBank(){
  idbKv("readwrite", st => st.put(quizBank, "quizBank")).catch(() => {});
  try{ localStorage.setItem(LS_QUIZ_BANK, JSON.stringify(quizBank)); }
  catch(e){ localStorage.removeItem(LS_QUIZ_BANK); /* 空间不足时只存 IndexedDB，把 localStorage 留给条目 */ }
  scheduleLocalSave();
  scheduleAutoSync();
}
async function loadQuizBankFromIdb(){
  if(localMode) return;
  try{
    const list = await idbKv("readonly", st => st.get("quizBank"));
    if(Array.isArray(list) && list.length){
      const ids = new Set(quizBank.map(q => q.id));
      quizBank = [...quizBank, ...list.filter(q => !ids.has(q.id))]
        .sort((a,b) => String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
      if(view.type === "quizBank") render();
    } else if(quizBank.length) saveQuizBank(); /* 首次迁移 */
  }catch(e){/* IndexedDB 不可用时继续用 localStorage */}
}

function subjects(){
  const map = new Map();
  for(const e of entries){
    if(!map.has(e.subject)) map.set(e.subject, new Map());
    const ch = map.get(e.subject);
    if(!ch.has(e.chapter)) ch.set(e.chapter, []);
    ch.get(e.chapter).push(e);
  }
  return map;
}

/* ---------- 渲染 ---------- */
function render(){
  renderDir();
  if(view.type === "home") renderHome();
  else if(view.type === "quiz") renderQuiz();
  else if(view.type === "bank") renderBank();
  else if(view.type === "bankDetail") renderBankDetail(view.id);
  else if(view.type === "graph") renderGraph();
  else renderSubject(view.subject);
  $("#subjectList").innerHTML = [...subjects().keys()].map(s => `<option value="${esc(s)}">`).join("");
}

function renderDir(){
  const map = subjects();
  let html = `<button class="dir-top ${view.type==="home"?"current":""}" data-home="1">首页总览<span class="count">${entries.length} 条</span></button>
    <button class="dir-top ${view.type==="quiz"?"current":""}" data-open-quiz="1">AI 出题</button>
    <button class="dir-top ${view.type==="bank"||view.type==="bankDetail"?"current":""}" data-open-bank="1">题库<span class="count">${quizBank.length} 套</span></button>
    <button class="dir-top ${view.type==="graph"?"current":""}" data-open-graph="1">知识图谱</button>
    <div class="dir-section">科目目录</div>`;
  for(const [subject, chapters] of map){
    const total = [...chapters.values()].reduce((n, a) => n + a.length, 0);
    const open = expanded.has(subject);
    html += `<div class="dir-subject">
      <button class="dir-subject-row dir-subject-item" data-toggle="${esc(subject)}">
        <span>${open ? "▾" : "▸"}</span><span>${esc(subject)}</span><span class="count">${total} 条</span>
      </button>`;
    if(open){
      html += `<div class="dir-chapters">` + [...chapters.entries()].map(([ch, list]) =>
        `<button class="dir-chapter ${view.subject===subject && currentChapter===ch ? "current":""}"
           data-jump-subject="${esc(subject)}" data-jump-chapter="${esc(ch)}">${esc(ch)}<span class="count">${list.length}</span></button>`
      ).join("") + `</div>`;
    }
    html += `</div>`;
  }
  $("#dirNav").innerHTML = html;
}

function renderHome(){
  const tocEl = $("#toc"); if(tocEl) tocEl.hidden = true;
  const map = subjects();
  const stars = entries.filter(e => e.tag === "star").length;
  const weakList = entries.filter(e => e.mastery === "weak");
  const row = e => `<button class="recent-row" data-related="${e.id}">
      <span>${e.tag === "star" ? "★" : "☆"} ${esc(e.title)}</span>
      <span class="meta">${esc(e.subject)} / ${esc(e.chapter)}</span>
    </button>`;
  let html = `<h1>首页总览</h1>
    <div class="stats">共 ${entries.length} 条 · ★ 我问过的 ${stars} · ☆ AI 补充重点 ${entries.length - stars} · ${map.size} 个科目 · 题库 ${quizBank.length} 套</div>`;
  if(!entries.length){
    html += `<div class="empty">还没有知识点。点一个示例问题开始，或「新增条目」手动添加。
      <div class="row" style="justify-content:center">
        ${["什么是租赁负债？","协方差和相关系数有什么区别？","矛盾的普遍性与特殊性怎么理解？"].map(q =>
          `<button class="btn small" data-sample-q="${q}">${q}</button>`).join("")}
      </div></div>`;
  } else {
    html += `<h2 class="home-h2">还不熟（${weakList.length}）</h2>`;
    html += weakList.length ? weakList.slice(0, 15).map(row).join("")
      : `<div class="empty">没有标记不熟的条目。复习时点条目下方的「标记不熟」，这里会汇总成清单。</div>`;
    if(weakList.length > 15) html += `<div class="stats">只显示前 15 条，其余去各科目页用「还不熟」筛选看。</div>`;
    html += `<h2 class="home-h2">各科概览</h2>`;
    for(const [subject, chapters] of map){
      const list = [...chapters.values()].flat();
      const w = list.filter(e => e.mastery === "weak").length;
      html += `<div class="recent-row">
        <button class="subject-row-open" data-open-subject="${esc(subject)}">
          <span>${esc(subject)}</span>
          <span class="meta">${list.length} 条 · ${chapters.size} 章${w ? ` · 还不熟 ${w}` : ""}</span>
        </button>
        <button class="btn small danger" data-delete-subject="${esc(subject)}">删除科目</button>
      </div>`;
    }
    if(quizBank.length){
      const q = quizBank[0];
      html += `<h2 class="home-h2">最近题库</h2>
        <button class="recent-row" data-bank-detail="${q.id}">
          <span>${esc(q.title)}</span>
          <span class="meta">${esc(q.spec || "")}</span>
        </button>`;
    }
  }
  $("#main").innerHTML = html;
}

function formulaHtml(f){
  if(!f) return "";
  if(window.katex){
    try{ return `<div class="formula">${katex.renderToString(f, {displayMode:true, throwOnError:false})}</div>`; }
    catch(e){/* 降级 */}
  }
  return `<div class="formula"><span class="formula-plain">${esc(f)}</span></div>`;
}

function relatedHtml(e){
  const rel = entries.filter(x => x.id !== e.id &&
    (x.subject === e.subject && x.chapter === e.chapter)).slice(0, 3);
  if(!rel.length) return "";
  return `<div class="related">相关条目：` + rel.map(x =>
    `<button class="related-link" data-related="${x.id}">${x.tag === "star" ? "★" : "☆"} ${esc(x.title)}</button>`).join("") + `</div>`;
}
function entryHtml(e){
  return `<article class="entry" id="entry-${e.id}">
    <h3>${e.tag === "star" ? "★" : "☆"} ${esc(e.title)}</h3>
    <div class="meta">${esc(e.subject)} / ${esc(e.chapter)}${e.source ? " · 来源：" + esc(e.source) : ""}${/^https?:\/\//.test(e.sourceUrl || "") ? ` · <a href="${esc(e.sourceUrl)}" target="_blank" rel="noopener">打开来源 ↗</a>` : ""}
      ${e.mastery === "weak" ? `<span class="verify-badge weak">还不熟</span>` : e.mastery === "known" ? `<span class="verify-badge ok">已掌握</span>` : ""}</div>
    <p>${esc(e.content)}</p>
    ${formulaHtml(e.formula)}
    ${e.pitfalls ? `<p class="pitfalls"><strong>【易错点】</strong>${esc(e.pitfalls)}</p>` : ""}
    ${relatedHtml(e)}
    <div class="entry-actions"><button data-edit="${e.id}">编辑</button>${e.versions?.length ? `<button data-history="${e.id}">历史版本（${e.versions.length}）</button>` : ""}<button data-mastery="${e.id}" data-level="weak">${e.mastery === "weak" ? "取消不熟" : "标记不熟"}</button><button data-mastery="${e.id}" data-level="known">${e.mastery === "known" ? "取消掌握" : "标记已掌握"}</button></div>
    <div class="history-panel" id="history-${e.id}" hidden>
      ${(e.versions || []).map((v, vi) => `
      <div class="history-item">
        <div class="meta">${new Date(v.at).toLocaleString("zh-CN")} 的版本</div>
        <p>${esc(v.content)}</p>
        ${v.pitfalls ? `<p class="pitfalls"><strong>【易错点】</strong>${esc(v.pitfalls)}</p>` : ""}
        <button class="btn small" data-restore-version="${e.id}" data-version-index="${vi}">恢复此版</button>
      </div>`).join("")}
    </div>
  </article>`;
}

const SUBJECT_COLORS = ["#2563eb","#0f766e","#b45309","#7c3aed","#be185d","#0369a1","#4d7c0f","#a16207"];
function subjectColor(name){
  let h = 0; for(const c of name) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return SUBJECT_COLORS[h % SUBJECT_COLORS.length];
}
function matchFilter(e){
  if(tagFilter === "all") return true;
  if(tagFilter === "weak") return e.mastery === "weak";
  return e.tag === tagFilter;
}
function renderSubject(subject){
  const chapters = subjects().get(subject);
  if(!chapters){ view = {type:"home"}; renderHome(); return; }
  const all = [...chapters.values()].flat();
  document.documentElement.style.setProperty("--subject-color", subjectColor(subject));
  let html = `<div class="breadcrumb"><button data-home="1">首页</button> / <button data-crumb-subject="${esc(subject)}">${esc(subject)}</button>${currentChapter ? ` / <button data-crumb-chapter="${esc(currentChapter)}">${esc(currentChapter)}</button>` : ""}</div>
    <h1>${esc(subject)}</h1>
    <div class="stats">${all.length} 条 · ${chapters.size} 章 <button class="btn small danger" data-delete-subject="${esc(subject)}">删除科目</button></div>
    <div class="filter-bar">
      ${[["all","全部"],["star","★ 我问过的"],["plus","☆ AI 补充重点"],["weak","还不熟"]].map(([v,t]) =>
        `<button class="btn ${tagFilter===v?"on":""}" data-filter="${v}">${t}</button>`).join("")}
    </div>`;
  let shownTotal = 0;
  for(const [ch, list] of chapters){
    const shown = list.filter(e => matchFilter(e));
    shownTotal += shown.length;
    if(!shown.length) continue;
    html += `<h2 class="chapter-title" id="chapter-${esc(ch)}" data-chapter="${esc(ch)}">${esc(ch)}</h2>`;
    html += shown.map(entryHtml).join("");
  }
  if(!shownTotal) html += `<div class="empty">这个筛选下没有条目。</div>`;
  $("#main").innerHTML = html;
  const toc = $("#toc");
  if(toc) toc.innerHTML = `<div class="toc-title">本页目录</div>` + [...chapters.entries()].map(([ch, list]) =>
    `<button class="toc-chapter ${currentChapter===ch ? "current":""}" data-toc-chapter="${esc(ch)}">${esc(ch)}</button>` +
    list.filter(e => matchFilter(e))
      .map(e => `<button class="toc-entry" data-toc-entry="${e.id}">${e.tag === "star" ? "★" : "☆"} ${esc(e.title)}</button>`).join("")
  ).join("");
  if(toc) toc.hidden = all.length <= 10; /* 条目少时右侧目录与左侧重复，超过10条才显示 */
  observeChapters();
}

let chapterObserver = null;
function observeChapters(){
  if(chapterObserver) chapterObserver.disconnect();
  chapterObserver = new IntersectionObserver(es => {
    if(Date.now() < manualJumpUntil) return;
    for(const en of es) if(en.isIntersecting){
      currentChapter = en.target.dataset.chapter;
      renderDir();
    }
  }, {rootMargin:"-20% 0px -70% 0px"});
  document.querySelectorAll(".chapter-title").forEach(el => chapterObserver.observe(el));
}

function openSubject(subject, chapter, entryId){
  view = {type:"subject", subject};
  expanded.add(subject);
  tagFilter = "all";
  if(chapter){ currentChapter = chapter; manualJumpUntil = Date.now() + 1500; }
  render();
  closeDrawer();
  requestAnimationFrame(() => {
    const chapterEl = chapter ? document.getElementById("chapter-" + chapter) : null;
    const target = entryId ? document.getElementById("entry-" + entryId) : chapterEl;
    if(target){
      /* 按顶栏高度计算落点；页面不足一屏滚不动时靠高亮给出明确反馈 */
      const topbarH = document.querySelector(".topbar")?.offsetHeight || 56;
      const y = target.getBoundingClientRect().top + window.scrollY - topbarH - 14;
      window.scrollTo({top:Math.max(y, 0), behavior:"smooth"});
      const flashEls = [chapterEl, target].filter(Boolean);
      if(chapterEl && !entryId){
        const first = chapterEl.nextElementSibling;
        if(first && first.classList.contains("entry")) flashEls.push(first);
      }
      flashEls.forEach(el => el.classList.add("flash"));
      setTimeout(() => flashEls.forEach(el => el.classList.remove("flash")), 1800);
      if(chapter) renderDir();
    } else window.scrollTo({top:0});
  });
}

/* ---------- 搜索 ---------- */
function highlight(text, q){
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if(i < 0) return esc(text);
  return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + q.length)) + "</mark>" + esc(text.slice(i + q.length));
}
function doSearch(q){
  const box = $("#searchResults");
  q = q.trim();
  if(!q){ box.hidden = true; return; }
  const hits = entries.filter(e =>
    (e.title + e.content + e.subject + e.chapter).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  if(hits.length){
    const groups = new Map();
    for(const e of hits){ if(!groups.has(e.subject)) groups.set(e.subject, []); groups.get(e.subject).push(e); }
    box.innerHTML = [...groups.entries()].map(([subject, list]) =>
      `<div class="search-group">${esc(subject)}</div>` + list.map(e =>
        `<div class="search-item" data-hit="${e.id}">
           <div class="path">${esc(e.chapter)} ${e.tag === "star" ? "★" : "☆"}</div>
           <div>${highlight(e.title, q)}</div>
           <div class="preview">${esc(e.content)}</div>
         </div>`).join("")
    ).join("");
  } else box.innerHTML = `<div class="search-item">没有找到相关知识点</div>`;
  box.hidden = false;
}

let graphSubject = "";
let graphAnim = null;
function renderGraph(){
  const tocEl = $("#toc"); if(tocEl) tocEl.hidden = true;
  if(graphAnim) cancelAnimationFrame(graphAnim);
  const map = subjects();
  const subjectList = [...map.keys()];
  if(!subjectList.includes(graphSubject)) graphSubject = subjectList[0] || "";
  const chapters = map.get(graphSubject) || new Map();
  const list = [...chapters.values()].flat();
  const weak = list.filter(e => e.mastery === "weak").length;
  $("#main").innerHTML = `<div class="breadcrumb"><button data-home="1">首页</button> / <span>知识图谱</span></div>
    <h1>知识图谱</h1>
    <div class="filter-bar">${subjectList.map(sub =>
      `<button class="btn ${sub === graphSubject ? "on" : ""}" data-graph-subject="${esc(sub)}">${esc(sub)}</button>`).join("")}</div>
    <div class="stats">${esc(graphSubject)} · ${list.length} 条 · ${chapters.size} 章${weak ? ` · 还不熟 ${weak}` : ""}。拖动节点可整理布局，悬停高亮相邻，点条目节点跳转；橙圈=还不熟，绿圈=已掌握。</div>
    ${list.length ? `<canvas id="graphCanvas" class="graph-canvas"></canvas>` : `<div class="empty">这一科还没有知识点。</div>`}`;
  if(list.length) initGraphCanvas(graphSubject, chapters);
}

function initGraphCanvas(subject, chapters){
  const canvas = $("#graphCanvas");
  const ctx = canvas.getContext("2d");
  const chapterNames = [...chapters.keys()];
  const palette = ["#7dd3fc","#a78bfa","#f9a8d4","#6ee7b7","#fcd34d","#fca5a5","#93c5fd","#5eead4"];
  const colorOf = ch => palette[Math.max(0, chapterNames.indexOf(ch)) % palette.length];
  let W = 0, H = 0;
  const nodes = [], edges = [];
  chapterNames.forEach((ch, ci) => {
    const hub = {id:"hub:" + ch, label:ch, hub:true, chapter:ch, r:15,
      x:0, y:0, vx:0, vy:0};
    nodes.push(hub);
    let prev = null;
    for(const e of chapters.get(ch)){
      const n = {id:e.id, label:e.title, entry:e, chapter:ch, r:7, x:0, y:0, vx:0, vy:0};
      nodes.push(n);
      edges.push([hub, n, 0.9]);
      if(prev) edges.push([prev, n, 0.35]);
      prev = n;
    }
  });
  const neighbors = new Map(nodes.map(n => [n, new Set([n])]));
  for(const [a, b] of edges){ neighbors.get(a).add(b); neighbors.get(b).add(a); }
  /* 星尘背景 */
  const stars = Array.from({length:130}, () => ({x:Math.random(), y:Math.random(), r:Math.random() * 1.3 + 0.3, a:Math.random() * 0.5 + 0.12}));

  function resize(){
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    W = rect.width; H = Math.max(420, Math.min(640, rect.width * 0.72));
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if(!nodes[0].placed){
      chapterNames.forEach((ch, ci) => {
        const ang = chapterNames.length === 1 ? 0 : (ci / chapterNames.length) * Math.PI * 2;
        const hx = W/2 + Math.cos(ang) * W * 0.26, hy = H/2 + Math.sin(ang) * H * 0.26;
        for(const n of nodes.filter(n => n.chapter === ch)){
          n.x = hx + (Math.random() - 0.5) * 150;
          n.y = hy + (Math.random() - 0.5) * 150;
          n.placed = true;
        }
      });
    }
  }
  resize();
  window.addEventListener("resize", resize);

  let hover = null, drag = null, downAt = null, moved = false;
  function pick(mx, my){
    let best = null, bd = 1e9;
    for(const n of nodes){
      const d = Math.hypot(n.x - mx, n.y - my);
      if(d < Math.max(n.r + 8, 16) && d < bd){ best = n; bd = d; }
    }
    return best;
  }
  function toLocal(ev){
    const rect = canvas.getBoundingClientRect();
    const t = ev.touches ? ev.touches[0] : ev;
    return {x:t.clientX - rect.left, y:t.clientY - rect.top};
  }
  canvas.addEventListener("mousemove", ev => {
    const {x, y} = toLocal(ev);
    if(drag){ drag.x = x; drag.y = y; drag.vx = drag.vy = 0; moved = true; }
    else { hover = pick(x, y); canvas.style.cursor = hover ? "pointer" : "grab"; }
  });
  canvas.addEventListener("mousedown", ev => {
    const {x, y} = toLocal(ev);
    drag = pick(x, y); downAt = {x, y}; moved = false;
  });
  canvas.addEventListener("mouseup", ev => {
    const {x, y} = toLocal(ev);
    if(drag && !moved && drag.entry) openSubject(subject, drag.entry.chapter, drag.entry.id);
    drag = null;
  });
  canvas.addEventListener("mouseleave", () => { hover = null; drag = null; });
  canvas.addEventListener("touchstart", ev => {
    const {x, y} = toLocal(ev);
    drag = pick(x, y); moved = false;
    if(drag) ev.preventDefault();
  }, {passive:false});
  canvas.addEventListener("touchmove", ev => {
    if(!drag) return;
    const {x, y} = toLocal(ev);
    drag.x = x; drag.y = y; drag.vx = drag.vy = 0; moved = true;
    ev.preventDefault();
  }, {passive:false});
  canvas.addEventListener("touchend", () => {
    if(drag && !moved && drag.entry) openSubject(subject, drag.entry.chapter, drag.entry.id);
    drag = null;
  });

  function tick(){
    if(!document.body.contains(canvas)){ cancelAnimationFrame(graphAnim); return; }
    /* 力导向：斥力 + 弹簧 + 向心 */
    for(let i = 0; i < nodes.length; i++){
      const a = nodes[i];
      for(let j = i + 1; j < nodes.length; j++){
        const b = nodes[j];
        let dx = a.x - b.x, dy = a.y - b.y;
        let d2 = dx*dx + dy*dy || 1;
        const f = Math.min(2600 / d2, 2.2);
        const d = Math.sqrt(d2); dx /= d; dy /= d;
        a.vx += dx * f; a.vy += dy * f;
        b.vx -= dx * f; b.vy -= dy * f;
      }
      a.vx += (W/2 - a.x) * 0.0016;
      a.vy += (H/2 - a.y) * 0.0016;
    }
    for(const [a, b, w] of edges){
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const rest = a.hub || b.hub ? 105 : 78;
      const f = (d - rest) * 0.012 * w;
      a.vx += dx / d * f; a.vy += dy / d * f;
      b.vx -= dx / d * f; b.vy -= dy / d * f;
    }
    for(const n of nodes){
      if(n === drag) continue;
      n.vx *= 0.82; n.vy *= 0.82;
      n.x += n.vx; n.y += n.vy;
      n.x = Math.max(34, Math.min(W - 34, n.x));
      n.y = Math.max(30, Math.min(H - 30, n.y));
    }
    draw();
    graphAnim = requestAnimationFrame(tick);
  }
  function draw(){
    const grad = ctx.createRadialGradient(W/2, H/2, 60, W/2, H/2, Math.max(W, H) * 0.75);
    grad.addColorStop(0, "#1b2340");
    grad.addColorStop(0.55, "#12172e");
    grad.addColorStop(1, "#0a0d1d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    for(const st of stars){
      ctx.globalAlpha = st.a;
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.arc(st.x * W, st.y * H, st.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    const focus = hover || drag;
    const lit = focus ? neighbors.get(focus) : null;
    for(const [a, b] of edges){
      const on = !lit || (lit.has(a) && lit.has(b));
      ctx.strokeStyle = on ? "rgba(203,213,225,0.5)" : "rgba(148,163,184,0.07)";
      ctx.lineWidth = on && lit ? 1.6 : 1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for(const n of nodes){
      const dim = lit && !lit.has(n);
      const color = colorOf(n.chapter);
      ctx.save();
      ctx.globalAlpha = dim ? 0.18 : 1;
      ctx.shadowColor = color;
      ctx.shadowBlur = n.hub ? 22 : 13;
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath(); ctx.arc(n.x - n.r * 0.28, n.y - n.r * 0.28, n.r * 0.34, 0, Math.PI * 2); ctx.fill();
      if(n.entry?.mastery === "weak" || n.entry?.mastery === "known"){
        ctx.strokeStyle = n.entry.mastery === "weak" ? "#fb923c" : "#4ade80";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 4.5, 0, Math.PI * 2); ctx.stroke();
      }
      const label = n.label.length > 12 ? n.label.slice(0, 12) + "…" : n.label;
      ctx.font = n.hub ? "700 13px system-ui, sans-serif" : "12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = "rgba(10,13,29,0.88)";
      ctx.strokeText(label, n.x, n.y + n.r + 15);
      ctx.fillStyle = n.hub ? "#f1f5f9" : "rgba(226,232,240,0.92)";
      ctx.fillText(label, n.x, n.y + n.r + 15);
      ctx.restore();
    }
  }
  tick();
}

/* ---------- 条目增删改 ---------- */
function openEntryForm(entry){
  $("#entryPanelTitle").textContent = entry ? "编辑条目" : "新增条目";
  $("#fId").value = entry?.id || "";
  $("#fSubject").value = entry?.subject || (view.type === "subject" ? view.subject : "");
  $("#fChapter").value = entry?.chapter || "";
  $("#fTitle").value = entry?.title || "";
  $("#fTag").value = entry?.tag || "star";
  $("#fContent").value = entry?.content || "";
  $("#fFormula").value = entry?.formula || "";
  $("#fPitfalls").value = entry?.pitfalls || "";
  $("#fSource").value = entry?.source || "";
  $("#fSourceUrl").value = entry?.sourceUrl || "";
  $("#entryDelete").hidden = !entry;
  $("#entryPanel").hidden = false;
}
/* 归一化标题：去空格/标点/大小写差异，用于查重 */
function normalizeTitle(s){
  return String(s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}
function titlesSimilar(a, b){
  const x = normalizeTitle(a), y = normalizeTitle(b);
  if(!x || !y) return false;
  if(x === y) return true;
  const shorter = Math.min(x.length, y.length);
  /* 一方包含另一方且长度差小，视为同一知识点 */
  return shorter >= 4 && Math.abs(x.length - y.length) <= 3 && (x.includes(y) || y.includes(x));
}
function contentSimilarity(a, b){
  /* 中文二元组 Dice 系数：标题不同但内容讲同一件事时也能判重 */
  const grams = t => {
    const x = normalizeTitle(t), set = new Set();
    for(let i = 0; i + 1 < x.length; i++) set.add(x.slice(i, i + 2));
    return set;
  };
  const A = grams(a), B = grams(b);
  if(!A.size || !B.size) return 0;
  let hit = 0; for(const g of A) if(B.has(g)) hit++;
  return 2 * hit / (A.size + B.size);
}
function snapshotVersion(old, next){
  /* 内容有变化时把旧版存入版本历史（最多 10 版，最新在前） */
  if(old.content === next.content && (old.pitfalls||"") === (next.pitfalls||"") &&
     (old.formula||"") === (next.formula||"")) return old.versions || [];
  const v = {at:old.updatedAt || Date.now(), content:old.content, pitfalls:old.pitfalls || "",
    formula:old.formula || "", source:old.source || "", sourceUrl:old.sourceUrl || "",
    };
  return [v, ...(old.versions || [])].slice(0, 10);
}
function upsertEntry(data){
  const entry = {...data};
  let i = entries.findIndex(e =>
    normalizeTitle(e.subject) === normalizeTitle(entry.subject) && titlesSimilar(e.title, entry.title));
  if(i < 0) i = entries.findIndex(e =>
    normalizeTitle(e.subject) === normalizeTitle(entry.subject) &&
    contentSimilarity(e.title + e.content, entry.title + entry.content) >= 0.72);
  if(i >= 0){
    const versions = snapshotVersion(entries[i], entry);
    entries[i] = {...entries[i], ...entry, versions, updatedAt:Date.now()};
    saveEntries(); return entries[i];
  }
  const e = {...entry, id:uid(), updatedAt:Date.now()};
  entries.push(e); saveEntries(); return e;
}
function mergeQuizBank(list){
  let n = 0;
  for(const q of list || []){
    if(!q || !q.title || !q.content) continue;
    const i = quizBank.findIndex(x => x.id === q.id);
    if(i >= 0) quizBank[i] = {...quizBank[i], ...q};
    else quizBank.push(q);
    n++;
  }
  quizBank.sort((a,b) => String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
  saveQuizBank();
  return n;
}

/* ---------- 导入导出 ---------- */
function download(name, text, type){
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], {type}));
  a.download = name; a.click();
  URL.revokeObjectURL(a.href);
}
function exportMarkdown(){
  let md = "# 知识点总结库\n";
  for(const [subject, chapters] of subjects()){
    md += `\n## ${subject}\n`;
    for(const [ch, list] of chapters){
      md += `\n### ${ch}\n`;
      for(const e of list){
        md += `\n#### ${e.tag === "star" ? "★" : "☆"} ${e.title}\n\n${e.content}\n`;
        if(e.formula) md += `\n$$${e.formula}$$\n`;
        if(e.pitfalls) md += `\n**【易错点】**${e.pitfalls}\n`;
        if(e.source) md += `\n> 来源：${e.source}${e.sourceUrl ? `（${e.sourceUrl}）` : ""}\n`;
      }
    }
  }
  download("knowledge-base.md", md, "text/markdown");
}

/* ---------- 向 AI 提问 ---------- */
async function systemPrompt(){
  try{
    const r = await fetch("prompts/system-prompt.md");
    if(r.ok) return await r.text();
  }catch(e){/* file:// 打开时走内置版 */}
  return FALLBACK_SYSTEM_PROMPT;
}
function extractJson(text){
  const cleaned = String(text ?? "").replace(/```json|```/g, "").trim();
  const starts = [cleaned.indexOf("{"), cleaned.indexOf("[")].filter(i => i >= 0);
  const ends = [cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]")].filter(i => i >= 0);
  if(!starts.length || !ends.length) return null;
  return JSON.parse(cleaned.slice(Math.min(...starts), Math.max(...ends) + 1));
}
function normalizeAiEntry(e){
  if(!e.subject || !e.chapter || !e.title || !e.content) throw new Error("条目缺字段（科目/章节/标题/内容）");
  return {subject:String(e.subject), chapter:String(e.chapter), title:String(e.title),
    tag:e.tag === "plus" ? "plus" : "star", content:String(e.content),
    formula:String(e.formula || ""), pitfalls:String(e.pitfalls || ""), source:String(e.source || "AI 总结"),
    sourceUrl:/^https?:\/\//.test(e.sourceUrl || "") ? String(e.sourceUrl) : "",
    model:settings.model || "", generatedAt:new Date().toISOString(),
    };
}
/* 手动导入兜底：兼容 {entries:[…]}、{should_store,answer,entries} 或条目数组 */
function parseAiEntries(text){
  const obj = extractJson(text);
  if(obj === null) throw new Error("没有找到 JSON，请粘贴 AI 返回的完整 JSON 文本");
  const list = Array.isArray(obj) ? obj : obj.entries;
  if(!Array.isArray(list) || !list.length) throw new Error("JSON 里没有条目（entries 为空）");
  return list.map(normalizeAiEntry);
}
/* 提问返回：{should_store, answer, entries}；纯文本则只当回答、不入库 */
function parseAiResponse(text){
  let obj = null;
  try{ obj = extractJson(text); }catch(e){ obj = null; }
  if(obj === null || typeof obj !== "object")
    return {shouldStore:false, answer:String(text ?? "").trim(), entries:[]};
  const list = Array.isArray(obj) ? obj : (Array.isArray(obj.entries) ? obj.entries : []);
  const shouldStore = Array.isArray(obj) ? list.length > 0
    : (typeof obj.should_store === "boolean" ? obj.should_store : list.length > 0);
  return {
    shouldStore:shouldStore && list.length > 0,
    answer:String(obj.answer || "").trim(),
    entries:shouldStore ? list.map(normalizeAiEntry) : []
  };
}
let pendingAskEntries = null;  /* ask 模式待确认入库的条目 */
let lastStoreSnapshot = null;  /* auto 模式撤销用的入库前快照 */
let lastStoredFirst = null;    /* auto 模式入库后跳转目标 */

function clearAskAreas(){
  $("#askAnswer").hidden = true; $("#askAnswer").textContent = "";
  $("#askConfirm").hidden = true; $("#askConfirm").innerHTML = "";
  $("#askNotice").hidden = true; $("#askNotice").innerHTML = "";
  pendingAskEntries = null;
}
function showAskAnswer(answer){
  if(!answer) return;
  $("#askAnswer").textContent = answer;
  $("#askAnswer").hidden = false;
}
function storeEntries(list){
  const snapshot = JSON.parse(JSON.stringify(entries));
  const saved = list.map(upsertEntry);
  render();
  return {snapshot, saved};
}

async function askAi(question){
  const status = $("#askStatus");
  status.className = "ask-status";
  clearAskAreas();
  if(!settings.base || !settings.model || (!settings.key && !/localhost|127\.0\.0\.1/.test(settings.base))){
    status.className = "ask-status err";
    status.textContent = "还没有配置 AI 接口。点下面「AI 设置」，按引导申请免费密钥（推荐硅基流动免费模型）并填入，保存后再提问。";
    return;
  }
  status.textContent = "AI 正在思考…";
  $("#askSubmit").disabled = true;
  try{
    const existing = entries.map(e => `${e.subject}/${e.chapter}/${e.title}`).join("；");
    const resp = await fetch(settings.base.replace(/\/$/, "") + "/chat/completions", {
      method:"POST",
      headers:{"Content-Type":"application/json", ...(settings.key ? {Authorization:"Bearer " + settings.key} : {})},
      body:JSON.stringify({model:settings.model, temperature:0.3, messages:[
        {role:"system", content:await systemPrompt()},
        {role:"user", content:`已有条目目录（避免重复，相关则合并优化）：${existing || "（空）"}\n\n我的问题：${question}`}
      ]})
    });
    if(!resp.ok) throw new Error(`接口返回 ${resp.status}：${(await resp.text()).slice(0, 200)}`);
    const data = await resp.json();
    const text = data.choices?.[0]?.message?.content || "";
    const {shouldStore, answer, entries:list} = parseAiResponse(text);
    showAskAnswer(answer || (shouldStore ? "" : text.trim()));
    const mode = settings.storeMode || "auto";
    const explicitAsked = /存|记一下|入库/.test(question);

    if(!shouldStore || !list.length){
      status.textContent = "已回答，未入库（办事 / 闲聊 / 一次性信息不进知识库）。";
      return;
    }
    if(mode === "explicit" && !explicitAsked){
      status.textContent = "已回答，未入库（当前为「只存明说」模式：问题里写「存 / 记一下 / 入库」才会入库）。";
      return;
    }
    if(mode === "ask"){
      pendingAskEntries = list;
      status.textContent = "这是知识性问题，确认后入库：";
      $("#askConfirm").innerHTML =
        `<div>将入库 ${list.length} 条：</div>
         <ul>${list.map(e => `<li>${esc(e.subject)} / ${esc(e.chapter)} / ${e.tag === "star" ? "★" : "☆"} ${esc(e.title)}</li>`).join("")}</ul>
         <div class="row end">
           <button class="btn" data-cancel-store="1">不入库</button>
           <button class="btn primary" data-confirm-store="1">确认入库</button>
         </div>`;
      $("#askConfirm").hidden = false;
      return;
    }
    /* auto 全自动：入库后通知，可撤销 */
    const {snapshot, saved} = storeEntries(list);
    lastStoreSnapshot = snapshot;
    lastStoredFirst = saved[0];
    status.textContent = "";
    $("#askNotice").innerHTML =
      `<div>已自动入库 ${saved.length} 条：${saved.map(e => `「${esc(e.title)}」`).join("、")}。</div>
       <div class="row end">
         <button class="btn" data-undo-store="1">撤销本次入库</button>
         <button class="btn primary" data-view-stored="1">查看条目</button>
       </div>`;
    $("#askNotice").hidden = false;
  }catch(err){
    status.className = "ask-status err";
    status.textContent = "提问失败：" + err.message + "\n可以检查 AI 设置（地址/密钥/模型）后重试，或换个问法。";
  }finally{
    $("#askSubmit").disabled = false;
  }
}

/* ---------- 事件 ---------- */
function closeDrawer(){ $("#sidebar").classList.remove("open"); $("#drawerMask").hidden = true; }

document.addEventListener("click", ev => {
  const t = ev.target;
  const toggle = t.closest("[data-toggle]");
  if(toggle){
    const s = toggle.dataset.toggle;
    expanded.has(s) ? expanded.delete(s) : expanded.add(s);
    renderDir(); return;
  }
  if(t.closest("[data-home]")){ view = {type:"home"}; currentChapter = null; render(); closeDrawer(); window.scrollTo({top:0}); return; }
  if(t.closest("[data-open-quiz]")){ openQuiz(); return; }
  if(t.closest("[data-open-bank]")){ openBank(); return; }
  if(t.closest("[data-open-graph]")){ view = {type:"graph"}; render(); return; }
  const graphSub = t.closest("[data-graph-subject]");
  if(graphSub){ graphSubject = graphSub.dataset.graphSubject; render(); return; }
  const bankOpen = t.closest("[data-bank-open]");
  if(bankOpen){ view = {type:"bankDetail", id:bankOpen.dataset.bankOpen}; render(); window.scrollTo({top:0}); return; }
  const bankDl = t.closest("[data-bank-download]");
  if(bankDl){
    const q = quizBank.find(x => x.id === bankDl.dataset.bankDownload);
    if(q) download(q.title.replace(/[\\/:*?"<>|]/g,"") + ".md", q.content, "text/markdown");
    return;
  }
  const bankCopy = t.closest("[data-bank-copy]");
  if(bankCopy){
    const q = quizBank.find(x => x.id === bankCopy.dataset.bankCopy);
    if(q) navigator.clipboard?.writeText(q.content).then(()=>alert("已复制全文"),()=>{});
    return;
  }
  const bankDel = t.closest("[data-bank-delete]");
  if(bankDel){
    const q = quizBank.find(x => x.id === bankDel.dataset.bankDelete);
    if(q && confirm("删除「" + q.title + "」？删了找不回来。")){
      quizBank = quizBank.filter(x => x.id !== q.id); saveQuizBank();
      if(view.type === "bankDetail") view = {type:"bank"};
      render();
    }
    return;
  }
  const delSubject = t.closest("[data-delete-subject]");
  if(delSubject){
    const subject = delSubject.dataset.deleteSubject;
    const list = entries.filter(e => e.subject === subject);
    const quizList = quizBank.filter(q => q.subject === subject);
    if(list.length && confirm(`删除整个科目「${subject}」？\n将删除 ${list.length} 条知识点${quizList.length ? `和 ${quizList.length} 套该科练习题` : ""}，删了找不回来。`)){
      recordDeleted(list.map(e => e.id));
      entries = entries.filter(e => e.subject !== subject);
      if(quizList.length){ quizBank = quizBank.filter(q => q.subject !== subject); saveQuizBank(); }
      expanded.delete(subject);
      currentChapter = null;
      view = {type:"home"};
      saveEntries(); render(); closeDrawer(); window.scrollTo({top:0});
    }
    return;
  }
  const jump = t.closest("[data-jump-subject]");
  if(jump){ openSubject(jump.dataset.jumpSubject, jump.dataset.jumpChapter); return; }
  const sampleQ = t.closest("[data-sample-q]");
  if(sampleQ){ $("#askPanel").hidden = false; $("#askInput").value = sampleQ.dataset.sampleQ; $("#askInput").focus(); return; }
  const crumbS = t.closest("[data-crumb-subject]");
  if(crumbS){ currentChapter = null; openSubject(crumbS.dataset.crumbSubject); return; }
  const crumbC = t.closest("[data-crumb-chapter]");
  if(crumbC && view.type === "subject"){ openSubject(view.subject, crumbC.dataset.crumbChapter); return; }
  const rel = t.closest("[data-related]");
  if(rel){
    const e = entries.find(x => x.id === rel.dataset.related);
    if(e) openSubject(e.subject, e.chapter, e.id);
    return;
  }
  const tocCh = t.closest("[data-toc-chapter]");
  if(tocCh && view.type === "subject"){ openSubject(view.subject, tocCh.dataset.tocChapter); return; }
  const tocEn = t.closest("[data-toc-entry]");
  if(tocEn && view.type === "subject"){
    const e = entries.find(x => x.id === tocEn.dataset.tocEntry);
    if(e) openSubject(e.subject, e.chapter, e.id);
    return;
  }
  const open = t.closest("[data-open-subject]");
  if(open){ openSubject(open.dataset.openSubject); return; }
  const filter = t.closest("[data-filter]");
  if(filter){ tagFilter = filter.dataset.filter; renderSubject(view.subject); return; }
  const mastery = t.closest("[data-mastery]");
  if(mastery){
    const e = entries.find(x => x.id === mastery.dataset.mastery);
    if(e){ e.mastery = e.mastery === mastery.dataset.level ? "" : mastery.dataset.level; saveEntries(); render(); }
    return;
  }
  const hist = t.closest("[data-history]");
  if(hist){
    const panel = document.getElementById("history-" + hist.dataset.history);
    if(panel) panel.hidden = !panel.hidden;
    return;
  }
  const restore = t.closest("[data-restore-version]");
  if(restore){
    const e = entries.find(x => x.id === restore.dataset.restoreVersion);
    const v = e?.versions?.[Number(restore.dataset.versionIndex)];
    if(e && v && confirm("恢复到这个历史版本？当前版本会先存入历史，不会丢。")){
      const versions = snapshotVersion(e, v);
      Object.assign(e, {content:v.content, pitfalls:v.pitfalls, formula:v.formula,
        source:v.source, sourceUrl:v.sourceUrl, versions, updatedAt:Date.now()});
      saveEntries(); render();
    }
    return;
  }
  const edit = t.closest("[data-edit]");
  if(edit){ openEntryForm(entries.find(e => e.id === edit.dataset.edit)); return; }
  const hit = t.closest("[data-hit]");
  if(hit){
    const e = entries.find(x => x.id === hit.dataset.hit);
    $("#searchResults").hidden = true; $("#searchInput").value = "";
    if(e) openSubject(e.subject, e.chapter, e.id);
    return;
  }
  if(t.closest("[data-confirm-store]")){
    if(pendingAskEntries?.length){
      const {saved} = storeEntries(pendingAskEntries);
      pendingAskEntries = null;
      $("#askPanel").hidden = true;
      openSubject(saved[0].subject, saved[0].chapter, saved[0].id);
    }
    return;
  }
  if(t.closest("[data-cancel-store]")){
    pendingAskEntries = null;
    $("#askConfirm").hidden = true;
    $("#askStatus").textContent = "已取消入库，仅保留上面的回答。";
    return;
  }
  if(t.closest("[data-undo-store]")){
    if(lastStoreSnapshot){
      entries = lastStoreSnapshot;
      lastStoreSnapshot = null; lastStoredFirst = null;
      saveEntries(); render();
      $("#askNotice").hidden = true;
      $("#askStatus").textContent = "已撤销本次入库，知识库恢复到入库前状态。";
    }
    return;
  }
  if(t.closest("[data-view-stored]")){
    if(lastStoredFirst){
      $("#askPanel").hidden = true;
      openSubject(lastStoredFirst.subject, lastStoredFirst.chapter, lastStoredFirst.id);
    }
    return;
  }
  const close = t.closest("[data-close]");
  if(close){ document.getElementById(close.dataset.close).hidden = true; return; }
  if(t.classList.contains("modal")){
    if(t.id === "onboardPanel") closeOnboard(); else t.hidden = true;
  }
  if(!t.closest(".search-wrap")) $("#searchResults").hidden = true;
  if(!t.closest(".combo")){ const cl = $("#quizSubjectList"); if(cl) cl.hidden = true; }
});

$("#brandLink").addEventListener("click", e => { e.preventDefault(); view = {type:"home"}; render(); });
$("#drawerBtn").addEventListener("click", () => { $("#sidebar").classList.add("open"); $("#drawerMask").hidden = false; });
$("#drawerClose").addEventListener("click", closeDrawer);
$("#drawerMask").addEventListener("click", closeDrawer);
$("#searchInput").addEventListener("input", e => doSearch(e.target.value));
$("#searchInput").addEventListener("keydown", e => {
  const box = $("#searchResults");
  if(e.key === "Escape"){ box.hidden = true; return; }
  const items = [...box.querySelectorAll("[data-hit]")];
  if(!items.length || box.hidden) return;
  let i = items.findIndex(el => el.classList.contains("active"));
  if(e.key === "ArrowDown"){ e.preventDefault(); i = Math.min(i + 1, items.length - 1); }
  else if(e.key === "ArrowUp"){ e.preventDefault(); i = Math.max(i - 1, 0); }
  else if(e.key === "Enter" && i >= 0){ e.preventDefault(); items[i].click(); return; }
  else return;
  items.forEach((el, j) => el.classList.toggle("active", j === i));
  items[i].scrollIntoView({block:"nearest"});
});
document.addEventListener("keydown", e => {
  if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"){ e.preventDefault(); $("#searchInput").focus(); }
});
$("#addEntryBtn").addEventListener("click", () => openEntryForm(null));
$("#entryForm").addEventListener("submit", e => {
  e.preventDefault();
  const data = {subject:$("#fSubject").value.trim(), chapter:$("#fChapter").value.trim(),
    title:$("#fTitle").value.trim(), tag:$("#fTag").value, content:$("#fContent").value.trim(),
    formula:$("#fFormula").value.trim(), pitfalls:$("#fPitfalls").value.trim(), source:$("#fSource").value.trim(),
    sourceUrl:$("#fSourceUrl").value.trim()};
  const id = $("#fId").value;
  let saved;
  if(id){ const i = entries.findIndex(x => x.id === id);
    entries[i] = {...entries[i], ...data, versions:snapshotVersion(entries[i], data), updatedAt:Date.now()};
    saveEntries(); saved = entries[i]; }
  else saved = upsertEntry(data);
  $("#entryPanel").hidden = true;
  openSubject(saved.subject, saved.chapter, saved.id);
});
$("#entryDelete").addEventListener("click", () => {
  if(!confirm("确定删除这条知识点？")) return;
  recordDeleted([$("#fId").value]); entries = entries.filter(e => e.id !== $("#fId").value);
  saveEntries(); $("#entryPanel").hidden = true; render();
});
$("#exportJsonBtn").addEventListener("click", () => {
  localStorage.setItem("akb_last_export", String(Date.now()));
  download("knowledge-base.json", JSON.stringify(
    {version:2, exportedAt:new Date().toISOString(), entries, quizBank}, null, 2), "application/json");
});
$("#exportMdBtn").addEventListener("click", exportMarkdown);
$("#importJsonInput").addEventListener("change", async e => {
  const file = e.target.files[0]; if(!file) return;
  try{
    const parsed = JSON.parse(await file.text());
    const list = Array.isArray(parsed) ? parsed : parsed.entries;
    if(!Array.isArray(list)) throw new Error("文件不是条目数组");
    let n = 0;
    for(const item of list){
      if(item.subject && item.chapter && item.title && item.content){
        if(item.id && deletedIds.some(d => d.id === item.id && (d.deletedAt || 0) >= (item.updatedAt || 0))) continue;
        const sameId = item.id && entries.find(e => e.id === item.id);
        if(sameId && (sameId.updatedAt || 0) >= (item.updatedAt || 0)) continue; /* 本地更新，不被旧版覆盖 */
        upsertEntry({subject:item.subject, chapter:item.chapter, title:item.title,
          tag:item.tag === "plus" ? "plus" : "star", content:item.content,
          formula:item.formula || "", pitfalls:item.pitfalls || "", source:item.source || "导入",
          sourceUrl:item.sourceUrl || ""});
        n++;
      }
    }
    const qn = Array.isArray(parsed) ? 0 : mergeQuizBank(parsed.quizBank);
    alert(`导入完成，共 ${n} 条知识点${qn ? `、${qn} 套题库` : ""}（同科目同标题已合并更新）。`);
    view = {type:"home"}; render();
  }catch(err){ alert("导入失败：" + err.message); }
  e.target.value = "";
});

/* 设置 */
function showProviderGuide(name){
  $("#providerGuide").innerHTML = (PROVIDERS[name] || PROVIDERS.custom).guide;
}
function fillSettings(){
  $("#providerPreset").value = settings.provider || DEFAULT_PROVIDER;
  $("#apiBase").value = settings.base ?? PROVIDERS[DEFAULT_PROVIDER].base;
  $("#apiKey").value = settings.key || "";
  $("#apiModel").value = settings.model ?? PROVIDERS[DEFAULT_PROVIDER].model;
  $("#storeMode").value = settings.storeMode || "auto";
  $("#ghRepo").value = settings.github.repo || "";
  $("#ghBranch").value = settings.github.branch || "main";
  $("#ghPath").value = settings.github.path || "data/entries.json";
  $("#ghToken").value = settings.github.token || "";
  $("#ghAutoSync").checked = settings.autoSync === true;
  $("#ghStatus").textContent = "";
  showProviderGuide($("#providerPreset").value);
}
function collectSettings(){
  settings = {
    provider:$("#providerPreset").value,
    base:$("#apiBase").value.trim(),
    key:$("#apiKey").value.trim(),
    model:$("#apiModel").value.trim(),
    storeMode:$("#storeMode").value,
    autoSync:$("#ghAutoSync").checked,
    github:{
      repo:$("#ghRepo").value.trim(),
      branch:$("#ghBranch").value.trim() || "main",
      path:$("#ghPath").value.trim() || "data/entries.json",
      token:$("#ghToken").value.trim()
    }
  };
  saveSettings();
}
$("#providerPreset").addEventListener("change", e => {
  const p = PROVIDERS[e.target.value];
  if(p.base) $("#apiBase").value = p.base;
  if(p.model) $("#apiModel").value = p.model;
  showProviderGuide(e.target.value);
});
$("#settingsBtn").addEventListener("click", () => { fillSettings(); $("#settingsPanel").hidden = false; });
$("#askSettingsLink").addEventListener("click", () => { fillSettings(); $("#settingsPanel").hidden = false; });
$("#clearSecrets")?.addEventListener("click", () => {
  if(!confirm("清除本机保存的 AI 密钥和 GitHub 令牌？条目数据不受影响。")) return;
  settings.key = ""; settings.github.token = ""; saveSettings(); fillSettings();
  $("#ghStatus").textContent = "密钥与令牌已清除。";
});
$("#settingsSave").addEventListener("click", () => {
  collectSettings(); $("#settingsPanel").hidden = true;
  $("#askStatus").className = "ask-status"; $("#askStatus").textContent = "设置已保存，可以提问了。";
});

/* GitHub 同步（可选）：令牌只存 localStorage；条目与题库分两个文件同步，条目文件保持数组格式兼容 MCP */
function ghConfig(collect = true){
  if(collect) collectSettings();
  const {repo, branch, path, token} = settings.github;
  if(!/^[^/\s]+\/[^/\s]+$/.test(repo)) throw new Error("仓库格式应为 owner/repo，如 yourname/knowledge-base");
  if(!token) throw new Error("请先填 GitHub 令牌（建议细粒度令牌，只授权该仓库 Contents 读写）");
  const quizPath = path.replace(/\.json$/i, "") + "-quiz.json";
  const urlFor = fp => `https://api.github.com/repos/${repo}/contents/${fp.split("/").map(encodeURIComponent).join("/")}`;
  const deletedPath = path.replace(/\.json$/i, "") + "-deleted.json";
  return {repo, branch, path, quizPath, deletedPath, token, url:urlFor(path), quizUrl:urlFor(quizPath), deletedUrl:urlFor(deletedPath)};
}
function ghHeaders(token){
  return {Authorization:"Bearer " + token, Accept:"application/vnd.github+json"};
}
function ghError(status){
  if(status === 401) return "令牌无效或已过期，请重新生成后填入";
  if(status === 403) return "没有权限或触发限流：请确认令牌已授权该仓库 Contents 读写";
  if(status === 404) return "找不到仓库或文件：请核对仓库名、分支和路径（推送时文件不存在会自动创建）";
  if(status === 409 || status === 422) return "远端文件已变化，请先「从 GitHub 拉取」合并后再推送";
  return `GitHub 返回 ${status}`;
}
function base64ToUtf8(b64){
  const bin = atob(b64.replace(/\s/g, ""));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function utf8ToBase64(text){
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for(let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
async function ghPull(silent = false){
  const status = $("#ghStatus");
  if(!silent){ status.className = "ask-status"; $("#ghPullBtn").disabled = true; }
  try{
    const cfg = ghConfig(!silent);
    if(!silent) status.textContent = "正在从 GitHub 拉取…";
    const resp = await fetch(`${cfg.url}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(!resp.ok) throw new Error(ghError(resp.status));
    const data = await resp.json();
    const parsed = JSON.parse(base64ToUtf8(data.content || ""));
    const list = Array.isArray(parsed) ? parsed : parsed.entries;
    if(!Array.isArray(list)) throw new Error("远端文件不是条目数组，无法合并");
    let n = 0;
    suppressAutoSync = true;
    for(const item of list){
      if(item.subject && item.chapter && item.title && item.content){
        if(item.id && deletedIds.some(d => d.id === item.id && (d.deletedAt || 0) >= (item.updatedAt || 0))) continue;
        const sameId = item.id && entries.find(e => e.id === item.id);
        if(sameId && (sameId.updatedAt || 0) >= (item.updatedAt || 0)) continue; /* 本地更新，不被旧版覆盖 */
        upsertEntry({subject:item.subject, chapter:item.chapter, title:item.title,
          tag:item.tag === "plus" ? "plus" : "star", content:item.content,
          formula:item.formula || "", pitfalls:item.pitfalls || "", source:item.source || "GitHub 同步",
          sourceUrl:item.sourceUrl || ""});
        n++;
      }
    }
    const dResp = await fetch(`${cfg.deletedUrl}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(dResp.ok){
      const dParsed = JSON.parse(base64ToUtf8((await dResp.json()).content || ""));
      if(Array.isArray(dParsed)){
        for(const d of dParsed){
          if(!deletedIds.some(x => x.id === d.id)) deletedIds.push(d);
          entries = entries.filter(e => !(e.id === d.id && (e.updatedAt || 0) <= (d.deletedAt || 0)));
        }
        localStorage.setItem("akb_deleted_ids", JSON.stringify(deletedIds.slice(-500)));
      }
    }
    let qn = 0;
    const qResp = await fetch(`${cfg.quizUrl}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(qResp.ok){
      const qParsed = JSON.parse(base64ToUtf8((await qResp.json()).content || ""));
      qn = mergeQuizBank(Array.isArray(qParsed) ? qParsed : qParsed.quizBank);
    } else if(qResp.status !== 404) throw new Error("题库文件拉取失败：" + ghError(qResp.status));
    suppressAutoSync = false;
    render();
    if(!silent) status.textContent = `拉取完成，合并 ${n} 条知识点${qn ? `、${qn} 套题库` : ""}（同科目相似标题已合并更新）。`;
  }catch(err){
    suppressAutoSync = false;
    if(!silent){ status.className = "ask-status err"; status.textContent = "拉取失败：" + err.message; }
  }finally{ if(!silent) $("#ghPullBtn").disabled = false; }
}
async function ghPush(silent = false){
  const status = $("#ghStatus");
  if(!silent){ status.className = "ask-status"; $("#ghPushBtn").disabled = true; }
  try{
    const cfg = ghConfig(!silent);
    if(!silent) status.textContent = "正在推送到 GitHub…";
    let sha;
    const head = await fetch(`${cfg.url}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(head.ok) sha = (await head.json()).sha;
    else if(head.status !== 404) throw new Error(ghError(head.status));
    const resp = await fetch(cfg.url, {
      method:"PUT",
      headers:{...ghHeaders(cfg.token), "Content-Type":"application/json"},
      body:JSON.stringify({
        message:"Update knowledge base entries",
        content:utf8ToBase64(JSON.stringify(entries, null, 2)),
        branch:cfg.branch,
        ...(sha ? {sha} : {})
      })
    });
    if(!resp.ok) throw new Error(ghError(resp.status));
    let qSha;
    const qHead = await fetch(`${cfg.quizUrl}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(qHead.ok) qSha = (await qHead.json()).sha;
    else if(qHead.status !== 404) throw new Error("题库文件推送失败：" + ghError(qHead.status));
    const qResp = await fetch(cfg.quizUrl, {
      method:"PUT",
      headers:{...ghHeaders(cfg.token), "Content-Type":"application/json"},
      body:JSON.stringify({
        message:"Update quiz bank",
        content:utf8ToBase64(JSON.stringify(quizBank, null, 2)),
        branch:cfg.branch,
        ...(qSha ? {sha:qSha} : {})
      })
    });
    if(!qResp.ok) throw new Error("题库文件推送失败：" + ghError(qResp.status));
    let dSha;
    const dHead = await fetch(`${cfg.deletedUrl}?ref=${encodeURIComponent(cfg.branch)}`, {headers:ghHeaders(cfg.token)});
    if(dHead.ok) dSha = (await dHead.json()).sha;
    await fetch(cfg.deletedUrl, {
      method:"PUT",
      headers:{...ghHeaders(cfg.token), "Content-Type":"application/json"},
      body:JSON.stringify({
        message:"Update deleted entries",
        content:utf8ToBase64(JSON.stringify(deletedIds, null, 2)),
        branch:cfg.branch,
        ...(dSha ? {sha:dSha} : {})
      })
    });
    if(!silent) status.textContent = `推送完成，${entries.length} 条知识点写入 ${cfg.path}，${quizBank.length} 套题库写入 ${cfg.quizPath}（不含设置与令牌）。`;
  }catch(err){
    if(!silent){ status.className = "ask-status err"; status.textContent = "推送失败：" + err.message; }
    else throw err;
  }finally{ if(!silent) $("#ghPushBtn").disabled = false; }
}
$("#ghPullBtn").addEventListener("click", ghPull);
$("#ghPushBtn").addEventListener("click", ghPush);


/* 首次使用三步引导 */
function closeOnboard(){
  localStorage.setItem(LS_ONBOARDED, "1");
  $("#onboardPanel").hidden = true;
}
$("#onboardClose").addEventListener("click", closeOnboard);
$("#onboardBrowse").addEventListener("click", closeOnboard);
$("#onboardSettings").addEventListener("click", () => {
  closeOnboard();
  fillSettings();
  $("#settingsPanel").hidden = false;
});
$("#mNavDir")?.addEventListener("click", () => { $("#sidebar").classList.add("open"); $("#drawerMask").hidden = false; });
$("#mNavSearch")?.addEventListener("click", () => { window.scrollTo({top:0, behavior:"smooth"}); $("#searchInput").focus(); });
$("#mNavQuiz")?.addEventListener("click", openQuiz);
$("#mNavAsk")?.addEventListener("click", () => { $("#askPanel").hidden = false; $("#askInput").focus(); });
$("#reviewBtn")?.addEventListener("click", () => {
  if(!entries.length){ alert("还没有条目可抽查"); return; }
  const e = entries[Math.floor(Math.random()*entries.length)];
  if(confirm("抽查："+e.subject+" / "+e.chapter+"\n\n"+e.title+"\n\n先自己回忆，再点确定看内容")){
    openSubject(e.subject, e.chapter, e.id);
  }
});
$("#askBtn").addEventListener("click", () => { $("#askPanel").hidden = false; $("#askInput").focus(); });
$("#askSubmit").addEventListener("click", () => {
  const q = $("#askInput").value.trim();
  if(q) askAi(q);
});

/* AI 自动出题：以条目+参考资料为依据，合一版 */
function loadScript(src){
  return new Promise((res, rej) => {
    const el = document.createElement("script");
    el.src = src; el.onload = res;
    el.onerror = () => rej(new Error("解析组件加载失败，请检查网络后重试"));
    document.head.appendChild(el);
  });
}
async function readZipXmlTexts(file, pickFiles, paraTag){
  if(!window.JSZip) await loadScript("https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js");
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const names = pickFiles(Object.keys(zip.files));
  if(!names.length) throw new Error("这份文件里没找到可读的文字内容");
  let out = "";
  for(const name of names){
    const xml = await zip.file(name).async("string");
    const doc = new DOMParser().parseFromString(xml, "text/xml");
    const paras = [...doc.getElementsByTagName("*")].filter(el => el.localName === paraTag);
    for(const para of paras){
      const texts = [...para.getElementsByTagName("*")]
        .filter(el => el.localName === "t").map(el => el.textContent);
      if(texts.length) out += texts.join("") + "\n";
    }
    out += "\n";
  }
  if(out.trim().length < 20) throw new Error("这份文件解析出的文字太少，可能主要是图片，请换一份或导出为 PDF 后上传");
  return out;
}
async function ocrPdf(pdf, onStatus){
  if(!window.Tesseract)
    await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
  const maxPages = Math.min(pdf.numPages, 30);
  if(onStatus) onStatus(`这份 PDF 是扫描版，正在 OCR 识别文字（共 ${pdf.numPages} 页${pdf.numPages > 30 ? "，先识别前 30 页" : ""}，每页约需数秒）…`);
  const worker = await Tesseract.createWorker("chi_sim+eng");
  try{
    let text = "";
    for(let i = 1; i <= maxPages; i++){
      if(onStatus) onStatus(`扫描版 OCR 识别中：第 ${i} / ${maxPages} 页…`);
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({scale:1.8});
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width; canvas.height = viewport.height;
      await page.render({canvasContext:canvas.getContext("2d"), viewport}).promise;
      const {data} = await worker.recognize(canvas);
      text += data.text + "\n";
    }
    if(text.trim().length < 50) throw new Error("OCR 也没识别出文字，这份扫描件可能太模糊，请换一份清晰的");
    return text;
  }finally{ await worker.terminate().catch(()=>{}); }
}
async function readReferenceFile(file, onStatus){
  if(!file) return "";
  const name = file.name.toLowerCase();
  if(name.endsWith(".docx"))
    return readZipXmlTexts(file, () => ["word/document.xml"], "p");
  if(name.endsWith(".pptx"))
    return readZipXmlTexts(file, names => names
      .filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))
      .sort((a,b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0])), "p");
  if(name.endsWith(".doc") || name.endsWith(".ppt"))
    throw new Error("旧版 .doc/.ppt 格式浏览器解析不了，请另存为 .docx/.pptx 或导出 PDF 后上传");
  if(name.endsWith(".pdf")){
    if(!window.pdfjsLib){
      await loadScript("https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
    }
    const pdf = await pdfjsLib.getDocument({data: await file.arrayBuffer()}).promise;
    let text = "";
    for(let i = 1; i <= pdf.numPages; i++){
      const page = await pdf.getPage(i);
      const tc = await page.getTextContent();
      text += tc.items.map(it => it.str).join(" ") + "\n";
    }
    if(text.trim().length >= 50) return text;
    return ocrPdf(pdf, onStatus); /* 扫描版：OCR 兜底 */
  }
  return await file.text();
}
function openQuiz(){ view = {type:"quiz"}; render(); closeDrawer(); window.scrollTo({top:0}); }
function openBank(){ view = {type:"bank"}; render(); closeDrawer(); window.scrollTo({top:0}); }
$("#quizBtn").addEventListener("click", openQuiz);

/* 简易 Markdown 渲染（先转义再套格式，防注入） */
function mdHtml(md){
  return esc(md).split(/\n/).map(line => {
    if(/^#{1,3}\s/.test(line)) return `<h3 class="md-h">${line.replace(/^#{1,3}\s*/,"")}</h3>`;
    if(/^\s*[-*]\s/.test(line)) return `<p class="md-li">• ${line.replace(/^\s*[-*]\s*/,"")}</p>`;
    if(!line.trim()) return "";
    return `<p>${line}</p>`;
  }).join("").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
function quizSpecText(){
  return quizState.types.filter(t => t.on).map(t => `${t.name}${t.count}道`).join("、");
}
function renderQuiz(){
  const tocEl = $("#toc"); if(tocEl) tocEl.hidden = true;
  const names = [...subjects().keys()];

  const subjectCount = entries.filter(e => e.subject === quizState.subject).length;
  const total = quizState.types.filter(t => t.on).reduce((n,t) => n + (Number(t.count)||0), 0);
  $("#main").innerHTML = `
    <div class="breadcrumb"><button data-home="1">首页</button> / <span>AI 出题</span></div>
    <h1>AI 自动出题</h1>
    <div class="stats">以库里条目为依据出题；上传参考资料后以资料为准。资料只在本地解析，只发给你自己配置的 AI 接口。支持 PDF（扫描版自动 OCR 识别，较慢）、Word、PPT、TXT、Markdown。生成后自动存入题库。</div>
    <div class="quiz-form">
      <div class="quiz-field">
        <label for="quizSubject">科目（可选择已有科目，也可输入新科目）</label>
        <div class="combo">
          <input id="quizSubject" type="text" placeholder="点箭头选科目，或输入新科目" value="${esc(quizState.subject)}" autocomplete="off">
          <button type="button" id="quizSubjectArrow" class="combo-arrow" aria-label="展开或收起科目列表">▾</button>
          <div id="quizSubjectList" class="combo-list" hidden>
            ${names.map(n => `<button type="button" class="combo-option" data-subject-option="${esc(n)}">${esc(n)}</button>`).join("")}
          </div>
        </div>
        <span class="hint">${!quizState.subject ? "点右边箭头选已有科目，也可以直接打字输入新科目" : subjectCount ? `库里有 ${subjectCount} 条「${esc(quizState.subject)}」条目，将以条目为依据出题` : `「${esc(quizState.subject)}」是新科目，库里暂无条目，请上传参考资料，以资料为准出题`}</span>
      </div>
      <label>参考资料（可选，PDF / Word / PPT / TXT / Markdown）
        <input id="quizFile" type="file" accept=".pdf,.docx,.pptx,.txt,.md,text/plain,application/pdf">
        ${quizState.fileName ? `<span class="hint">已选：${esc(quizState.fileName)}</span>` : ""}
      </label>
      <div class="quiz-types">
        <div class="quiz-types-head">题型与题量（可多选，勾选题型后在后面填题量）</div>
        ${quizState.types.map((t,i) => `
        <div class="quiz-type-row ${t.on?"on":""}">
          <label class="quiz-type-name"><input type="checkbox" data-quiz-type="${i}" ${t.on?"checked":""}> ${t.name}</label>
          <input type="number" min="1" max="50" step="1" value="${t.count}" data-quiz-count="${i}" ${t.on?"":"disabled"} aria-label="${t.name}题量">
          <span class="hint">道</span>
        </div>`).join("")}
        <div class="hint">已选：${esc(quizSpecText() || "无")}，共 ${total} 道</div>
      </div>
      <label>补充要求（可选）
        <input id="quizExtra" type="text" placeholder="如：重点考第3章、难度接近期末卷、计算题带分录" value="${esc(quizState.extra)}">
      </label>
      <div id="quizStatus" class="ask-status ${quizState.statusErr?"err":""}">${esc(quizState.status)}</div>
      <div class="row">
        <button id="quizSubmit" class="btn primary">生成练习题</button>
        <button class="btn" data-open-bank="1">查看题库（${quizBank.length} 套）</button>
        ${quizState.output ? `<button id="quizDownload" class="btn">下载 Markdown</button>
        <button id="quizCopy" class="btn">复制全文</button>` : ""}
      </div>
      ${quizState.output ? `<div class="quiz-output">${mdHtml(quizState.output)}</div>` : ""}
    </div>`;
  const comboList = $("#quizSubjectList");
  const filterOptions = () => {
    const v = $("#quizSubject").value.trim();
    document.querySelectorAll("[data-subject-option]").forEach(o =>
      o.hidden = !!v && !o.dataset.subjectOption.includes(v));
  };
  $("#quizSubjectArrow").addEventListener("click", () => {
    comboList.hidden = !comboList.hidden; /* 点箭头展开，再点一次收起 */
    if(!comboList.hidden) filterOptions();
  });
  $("#quizSubject").addEventListener("input", e => {
    quizState.subject = e.target.value;
    comboList.hidden = false; filterOptions();
  });
  $("#quizSubject").addEventListener("change", e => { quizState.subject = e.target.value.trim(); renderQuiz(); });
  document.querySelectorAll("[data-subject-option]").forEach(o =>
    o.addEventListener("click", () => { quizState.subject = o.dataset.subjectOption; renderQuiz(); }));
  $("#quizFile").addEventListener("change", e => {
    quizState.file = e.target.files[0] || null;
    quizState.fileName = quizState.file ? quizState.file.name : "";
    renderQuiz();
  });
  $("#quizExtra").addEventListener("input", e => { quizState.extra = e.target.value; });
  document.querySelectorAll("[data-quiz-type]").forEach(cb => cb.addEventListener("change", () => {
    quizState.types[Number(cb.dataset.quizType)].on = cb.checked; renderQuiz();
  }));
  document.querySelectorAll("[data-quiz-count]").forEach(inp => inp.addEventListener("change", () => {
    const t = quizState.types[Number(inp.dataset.quizCount)];
    t.count = Math.min(50, Math.max(1, Math.floor(Number(inp.value) || 1)));
    renderQuiz();
  }));
  $("#quizSubmit").addEventListener("click", generateQuiz);
  $("#quizDownload")?.addEventListener("click", () =>
    download("练习题.md", quizState.output, "text/markdown"));
  $("#quizCopy")?.addEventListener("click", () =>
    navigator.clipboard?.writeText(quizState.output).then(()=>alert("已复制全文"),()=>{}));
}
async function generateQuiz(){
  const setStatus = (msg, err) => {
    quizState.status = msg; quizState.statusErr = !!err;
    const el = $("#quizStatus");
    if(el){ el.textContent = msg; el.className = "ask-status" + (err ? " err" : ""); }
  };
  if(!settings.base || !settings.model || (!settings.key && !/localhost|127\.0\.0\.1/.test(settings.base))){
    setStatus("还没有配置 AI 接口，请先在设置里填免费密钥。", true); return;
  }
  const subject = quizState.subject.trim();
  if(!subject){ setStatus("请先选择或输入科目。", true); return; }
  const list = entries.filter(e => e.subject === subject);
  if(!list.length && !quizState.file){
    setStatus("「" + subject + "」在库里还没有条目，请上传参考资料再出题，或换一个已有科目。", true); return;
  }
  const spec = quizSpecText();
  if(!spec){ setStatus("请至少勾选一种题型。", true); return; }
  const submitBtn = $("#quizSubmit");
  submitBtn.disabled = true; submitBtn.textContent = "生成中…";
  setStatus("正在解析资料并出题，题量大时可能需要一两分钟…");
  try{
    const ref = await readReferenceFile(quizState.file, msg => setStatus(msg));
    const prompt = `你是备考出题老师。依据${ref ? "参考资料（以资料为准）" : "知识点条目"}出练习题：题目与答案解析放在一起，每道题下紧跟解析，解析按「答案 → 知识点讲解 → 易错点」写，计算题逐步写公式和代入。每个知识点尽量覆盖，重点加重。用规范书面语言。题型题量：${spec}。${quizState.extra ? "补充要求：" + quizState.extra + "。" : ""}输出 Markdown，按题型分节，每题标注依据来源。科目：${subject}。` +
      (list.length ? `\n\n知识点条目：\n` + list.map(e => `- ${e.chapter} / ${e.title}：${e.content}${e.pitfalls ? " 易错点：" + e.pitfalls : ""}`).join("\n") : "") +
      (ref ? `\n\n参考资料（节选）：\n${ref.slice(0, 24000)}` : "");
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 180000);
    let resp;
    try{
      resp = await fetch(settings.base.replace(/\/$/, "") + "/chat/completions", {
        method:"POST", signal:ctrl.signal,
        headers:{"Content-Type":"application/json", ...(settings.key ? {Authorization:"Bearer " + settings.key} : {})},
        body:JSON.stringify({model:settings.model, temperature:0.4, messages:[{role:"user", content:prompt}]})
      });
    }catch(e){
      if(e.name === "AbortError") throw new Error("请求超时（3 分钟无响应），请减少题量或稍后重试");
      throw new Error("连不上 AI 接口，请检查网络、接口地址和密钥（" + e.message + "）");
    }finally{ clearTimeout(timer); }
    if(!resp.ok) throw new Error(`接口返回 ${resp.status}：${(await resp.text()).slice(0,200)}`);
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || "";
    if(!content.trim()) throw new Error("AI 没有返回内容，请重试");
    quizState.output = content;
    const now = new Date();
    const saved = {id:uid(), title:`${subject}练习题 · ${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")} ${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}`,
      subject, spec, source:quizState.fileName || "知识点条目", model:settings.model,
      createdAt:now.toISOString(), content};
    quizBank.unshift(saved); saveQuizBank();
    quizState.lastSavedId = saved.id;
    setStatus("生成完成，已存入题库。题目由 AI 生成，请核对答案。");
    render();
  }catch(err){
    setStatus("出题失败：" + err.message, true);
  }finally{
    const btn = $("#quizSubmit");
    if(btn){ btn.disabled = false; btn.textContent = "生成练习题"; }
  }
}

/* 题库：存放生成的练习题 */
function renderBank(){
  const tocEl = $("#toc"); if(tocEl) tocEl.hidden = true;
  let html = `<div class="breadcrumb"><button data-home="1">首页</button> / <span>题库</span></div>
    <h1>题库</h1>
    <div class="stats">共 ${quizBank.length} 套练习题，保存在本浏览器。生成新题去 <button class="small-link" data-open-quiz="1">AI 出题</button></div>`;
  if(!quizBank.length) html += `<div class="empty">题库还是空的。去「AI 出题」生成一套，会自动存到这里。</div>`;
  html += quizBank.map(q => `
    <div class="bank-row">
      <button class="bank-main" data-bank-open="${q.id}">
        <span class="name">${esc(q.title)}</span>
        <span class="meta">${esc(q.subject)} · ${esc(q.spec)} · 依据：${esc(q.source || "知识点条目")}</span>
      </button>
      <button class="btn small" data-bank-download="${q.id}">下载</button>
      <button class="btn small danger" data-bank-delete="${q.id}">删除</button>
    </div>`).join("");
  $("#main").innerHTML = html;
}
function renderBankDetail(id){
  const tocEl = $("#toc"); if(tocEl) tocEl.hidden = true;
  const q = quizBank.find(x => x.id === id);
  if(!q){ view = {type:"bank"}; renderBank(); return; }
  $("#main").innerHTML = `
    <div class="breadcrumb"><button data-home="1">首页</button> / <button data-open-bank="1">题库</button> / <span>${esc(q.subject)}</span></div>
    <h1>${esc(q.title)}</h1>
    <div class="stats">${esc(q.spec)} · 依据：${esc(q.source || "知识点条目")}${q.model ? " · 模型：" + esc(q.model) : ""}。题目由 AI 生成，请核对答案。</div>
    <div class="row">
      <button class="btn" data-bank-download="${q.id}">下载 Markdown</button>
      <button class="btn" data-bank-copy="${q.id}">复制全文</button>
      <button class="btn danger" data-bank-delete="${q.id}">删除这套</button>
      <button class="btn" data-open-quiz="1">再出一套</button>
    </div>
    <div class="quiz-output">${mdHtml(q.content)}</div>`;
}

/* 主题 */
function applyTheme(t){ document.documentElement.dataset.theme = t; localStorage.setItem(LS_THEME, t); }
applyTheme(localStorage.getItem(LS_THEME) ||
  (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
$("#themeBtn").addEventListener("click", () =>
  applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));

if(window.akbDesktop){
  $("#desktopConnect").hidden = false;
  $("#clearSampleRow").hidden = false;
  const steps = document.querySelector(".onboard-steps");
  if(steps) steps.innerHTML = `
    <li><strong>两种用法二选一</strong>：在客户端里填自己的 AI 密钥提问，或关联你惯用的 Codex / Claude Desktop。</li>
    <li><strong>关联 Codex</strong>：设置里点「关联 Codex」，重开 Codex 后问知识点会自动总结入库。</li>
    <li><strong>打开就是库</strong>：知识点按科目章节整理，复习、出题、题库都在左侧目录。</li>`;
  const hint = document.querySelector("#onboardPanel .hint");
  if(hint) hint.textContent = "数据和密钥只存在你自己的电脑上。";
  $("#clearSampleBtn").addEventListener("click", () => {
    const before = entries.length;
    entries = entries.filter(e => !String(e.source || "").startsWith("示例数据"));
    saveEntries(); render();
    alert(`已清除 ${before - entries.length} 条示例条目。`);
  });
  /* 窗口大小记忆 */
  try{
    const savedSize = JSON.parse(localStorage.getItem("akb_window_size") || "null");
    if(savedSize && savedSize.w > 600 && savedSize.h > 400) window.resizeTo(savedSize.w, savedSize.h);
  }catch(e){}
  let sizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(sizeTimer);
    sizeTimer = setTimeout(() => localStorage.setItem("akb_window_size",
      JSON.stringify({w: window.outerWidth, h: window.outerHeight})), 500);
  });
  /* 更新检查 */
  if(window.akbVersion){
    fetch("https://api.github.com/repos/meiyou1si/ai-knowledge-base/releases/latest")
      .then(r => r.ok ? r.json() : null)
      .then(rel => {
        if(!rel) return;
        const latest = String(rel.tag_name || "").replace(/^v/, "");
        const cur = window.akbVersion.split(".").map(Number);
        const lat = latest.split(".").map(Number);
        const newer = lat.some((v, i) => v > (cur[i] || 0) && lat.slice(0, i).every((x, j) => x === (cur[j] || 0)));
        if(newer && confirm(`有新版本 v${latest}（当前 v${window.akbVersion}），去下载？`))
          window.open(rel.html_url, "_blank");
      }).catch(() => {});
  }
  const bindConnect = (id, fn) => $(id).addEventListener("click", async () => {
    $("#connectStatus").textContent = "正在关联…";
    try{
      const result = await Promise.race([fn(), new Promise((_, rej) => setTimeout(() => rej(new Error("超时，客户端无响应")), 10000))]);
      $("#connectStatus").textContent = result || "关联完成。";
      $("#connectStatus").className = String(result).includes("失败") ? "ask-status err" : "ask-status";
    }catch(e){
      $("#connectStatus").className = "ask-status err";
      $("#connectStatus").textContent = "关联失败：" + e.message + "。请确认对应软件已安装，仍失败请截图反馈。";
    }
  });
  fetch("/api/ping").then(r => r.json()).then(d => {
    $("#captureTokenHint").textContent = `浏览器插件配对：装好插件后自动配对（客户端 v${d.version}），无需手动填令牌。`;
  }).catch(() => {});
  bindConnect("#connectCodex", () => window.akbDesktop.connectCodex());
  bindConnect("#connectClaude", () => window.akbDesktop.connectClaude());
  bindConnect("#connectCursor", () => window.akbDesktop.connectCursor());
  bindConnect("#connectWindsurf", () => window.akbDesktop.connectWindsurf());
  bindConnect("#connectCline", () => window.akbDesktop.connectCline());
}
render();
let structuring = false;
async function structureCaptures(){
  if(structuring || !localMode || !settings.apiKey) return;
  const raw = entries.filter(e => e.subject === "待整理" && String(e.source || "").includes("浏览器插件"));
  if(!raw.length) return;
  structuring = true;
  try{
    for(const item of raw){
      try{
        const resp = await fetch(settings.baseUrl.replace(/\/$/, "") + "/chat/completions", {
          method:"POST",
          headers:{"Content-Type":"application/json", "Authorization":"Bearer " + settings.apiKey},
          body:JSON.stringify({model:settings.model, messages:[
            {role:"system", content:"把用户给的问答总结成一条知识点条目，只输出 JSON：{\"subject\":\"科目\",\"chapter\":\"章节\",\"title\":\"标题\",\"content\":\"规范书面总结\",\"formula\":\"公式或空\",\"pitfalls\":\"易错点\"}。分科目按章节，碎片知识系统化，口语转书面。"},
            {role:"user", content:"问题：" + item.title + "\n回答：" + item.content}
          ]})
        });
        if(!resp.ok) continue;
        const data = await resp.json();
        const text = data.choices?.[0]?.message?.content || "";
        const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1));
        if(parsed.subject && parsed.title && parsed.content){
          entries = entries.filter(e => e.id !== item.id);
          upsertEntry({subject:parsed.subject, chapter:parsed.chapter || "未分章", title:parsed.title,
            tag:"star", content:parsed.content, formula:parsed.formula || "",
            pitfalls:parsed.pitfalls || "", source:item.source, sourceUrl:item.sourceUrl || ""});
        }
      }catch(e){/* 整理失败保留原文 */}
    }
    saveEntries(); render();
  } finally { structuring = false; }
}
setInterval(structureCaptures, 6000);
initLocalMode().then(() => {
  loadQuizBankFromIdb();
  /* 自动云同步：已配置仓库+令牌并开启自动同步时，打开页面自动拉取最新 */
  if(settings.autoSync && settings.github.repo && settings.github.token)
    ghPull(true).catch(() => {});
});
if(location.hash.startsWith("#entry-")){
  const e = entries.find(x => x.id === location.hash.slice(7));
  if(e) openSubject(e.subject, e.chapter, e.id);
}
if("serviceWorker" in navigator && location.protocol.startsWith("http") && !["localhost","127.0.0.1"].includes(location.hostname))
  navigator.serviceWorker.register("sw.js").catch(()=>{});
if(entries.length >= 30 && Date.now() - Number(localStorage.getItem("akb_last_export") || 0) > 7*24*3600*1000)
  setTimeout(()=>alert("知识库已有 "+entries.length+" 条，建议导出 JSON 备份，防止清缓存丢失。"), 800);
if(!localStorage.getItem(LS_ONBOARDED)) $("#onboardPanel").hidden = false;
