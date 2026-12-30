chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== "capture") return;
  fetch("http://127.0.0.1:18765/api/capture", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(msg.payload)
  }).then(r => r.json()).then(d => sendResponse({ ok: !!d.ok }))
    .catch(() => sendResponse({ ok: false, error: "连不上客户端，请先打开 AI 学习知识库客户端" }));
  return true;
});
