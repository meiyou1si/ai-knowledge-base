const CLIENT = "http://127.0.0.1:18765";
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type !== "capture") return;
  (async () => {
    try {
      const ping = await (await fetch(CLIENT + "/api/ping")).json();
      const resp = await fetch(CLIENT + "/api/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-AKB-Token": ping.token },
        body: JSON.stringify(msg.payload)
      });
      const data = await resp.json().catch(() => ({}));
      sendResponse({ ok: !!data.ok, error: data.error || "" });
    } catch (e) {
      sendResponse({ ok: false, error: "连不上客户端，请先打开 AI 学习知识库客户端" });
    }
  })();
  return true;
});
