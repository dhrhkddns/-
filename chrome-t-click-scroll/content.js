(() => {
  let tHeld = false;
  let suppressClick = false;

  function isTypingTarget(el) {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    return Boolean(el.closest("[contenteditable='true']"));
  }

  function applyCtrlScrollUpTen() {
    // Chrome에서 Ctrl+휠 업 = 페이지 확대. 휠 이벤트는 합성으로는 확대가
    // 적용되지 않으므로 확장 API로 동일 단계 확대를 적용한다.
    try {
      chrome.runtime.sendMessage({ type: "CTRL_SCROLL_UP_10" }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_) {
      // ignore
    }
  }

  window.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "t" && e.key !== "T") return;
      if (e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      tHeld = true;
    },
    true
  );

  window.addEventListener(
    "keyup",
    (e) => {
      if (e.key === "t" || e.key === "T") tHeld = false;
    },
    true
  );

  window.addEventListener("blur", () => {
    tHeld = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) tHeld = false;
  });

  window.addEventListener(
    "mousedown",
    (e) => {
      if (!tHeld || e.button !== 0) return;
      if (isTypingTarget(e.target)) return;

      e.preventDefault();
      e.stopPropagation();
      suppressClick = true;
      applyCtrlScrollUpTen();
    },
    true
  );

  window.addEventListener(
    "click",
    (e) => {
      if (!suppressClick) return;
      suppressClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true
  );
})();
