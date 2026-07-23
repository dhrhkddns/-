// Chrome Ctrl+휠 확대에 쓰는 기본 배율 단계
const ZOOM_FACTORS = [
  0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5,
];

const CTRL_SCROLL_UP_STEPS = 10;

function nearestZoomIndex(current) {
  let bestIdx = 0;
  let bestDiff = Infinity;
  for (let i = 0; i < ZOOM_FACTORS.length; i++) {
    const diff = Math.abs(ZOOM_FACTORS[i] - current);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIdx = i;
    }
  }
  return bestIdx;
}

async function applyCtrlScrollUp(tabId) {
  const current = await chrome.tabs.getZoom(tabId);
  const idx = nearestZoomIndex(current);
  const nextIdx = Math.min(idx + CTRL_SCROLL_UP_STEPS, ZOOM_FACTORS.length - 1);
  const nextZoom = ZOOM_FACTORS[nextIdx];
  if (Math.abs(nextZoom - current) < 0.001) return;
  await chrome.tabs.setZoom(tabId, nextZoom);
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "CTRL_SCROLL_UP_10") return;
  const tabId = sender.tab && sender.tab.id;
  if (tabId == null) {
    sendResponse({ ok: false, error: "no-tab" });
    return false;
  }

  applyCtrlScrollUp(tabId)
    .then(() => sendResponse({ ok: true }))
    .catch((err) => sendResponse({ ok: false, error: String(err) }));

  return true;
});
