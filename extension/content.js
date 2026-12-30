(function () {
  const btn = document.createElement("button");
  btn.textContent = "存入知识库";
  btn.style.cssText = "position:fixed;right:20px;bottom:96px;z-index:99999;background:#1d4ed8;color:#fff;border:none;border-radius:999px;padding:10px 18px;font-size:14px;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.25)";
  document.body.appendChild(btn);

  function lastTexts() {
    const sel = window.getSelection().toString().trim();
    if (sel) return { question: "", answer: sel };
    const blocks = [...document.querySelectorAll(
      '[data-message-author-role], .markdown, .ds-markdown, [class*="message"], [class*="answer"], article'
    )].map(el => el.innerText.trim()).filter(t => t.length > 20);
    const answer = blocks.length ? blocks[blocks.length - 1] : "";
    const question = blocks.length > 1 ? blocks[blocks.length - 2].slice(0, 200) : "";
    return { question, answer };
  }

  btn.addEventListener("click", () => {
    const { question, answer } = lastTexts();
    if (!answer) { btn.textContent = "没找到内容，先选中文字再点"; setTimeout(() => btn.textContent = "存入知识库", 2000); return; }
    btn.textContent = "存入中…";
    chrome.runtime.sendMessage({
      type: "capture",
      payload: { question, answer, source: "浏览器插件捕获 · " + location.hostname, url: location.href }
    }, res => {
      btn.textContent = res && res.ok ? "已存入 ✓" : (res && res.error ? "失败：先打开客户端" : "存入失败");
      setTimeout(() => btn.textContent = "存入知识库", 2500);
    });
  });
})();
