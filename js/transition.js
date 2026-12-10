/* ================= 頁面切換柔順過渡工具 ================= */
const PAGE_FADE_DURATION = 260;

// 建立全螢幕轉場遮罩層
function ensureTransitionOverlay() {
  let overlay = document.getElementById("pageTransitionOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "pageTransitionOverlay";
    overlay.className = "page-transition-overlay is-active";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
  }
  return overlay;
}

// 頁面載入完成後，柔順淡入顯示畫面
function revealPage() {
  const overlay = ensureTransitionOverlay();
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      overlay.classList.remove("is-active");
    });
  });
}

// 帶過渡效果的跳轉函式
function navigateWithTransition(targetUrl) {
  if (!targetUrl) return;
  const overlay = ensureTransitionOverlay();
  overlay.classList.add("is-active");

  setTimeout(() => {
    window.location.href = targetUrl;
  }, PAGE_FADE_DURATION);
}

window.addEventListener("DOMContentLoaded", revealPage);

// 處理瀏覽器返回/上一頁快取（bfcache）時確保遮罩不會卡住
window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    revealPage();
  }
});

// 暴露給各頁 JS 呼叫
window.ElfinTransition = {
  go: navigateWithTransition
};
