(() => {
  const SCROLL_STEPS = 10;
  // Chrome 기본 휠 한 칸에 가까운 픽셀 양
  const PIXELS_PER_STEP = 100;

  let tHeld = false;
  let suppressClick = false;

  function isTypingTarget(el) {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    return Boolean(el.closest("[contenteditable='true']"));
  }

  function findScrollTarget(start) {
    let node = start instanceof Element ? start : null;
    while (node && node !== document.documentElement) {
      if (node instanceof HTMLElement) {
        const style = window.getComputedStyle(node);
        const overflowY = style.overflowY;
        const canScroll =
          (overflowY === "auto" || overflowY === "scroll" || overflowY === "overlay") &&
          node.scrollHeight > node.clientHeight + 1;
        if (canScroll) return node;
      }
      node = node.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  function scrollUpTen(target) {
    const distance = PIXELS_PER_STEP * SCROLL_STEPS;
    target.scrollBy({ top: -distance, left: 0, behavior: "auto" });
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

      const target = findScrollTarget(e.target);
      scrollUpTen(target);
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
