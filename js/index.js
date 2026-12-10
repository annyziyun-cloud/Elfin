/* ================= 1. 獨立音量設定（BGM 與 SFX 分開） ================= */
const SETTINGS_KEY = "elfin_audio_settings_v2";

function loadAudioSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      return { bgmVolume: 0.5, sfxVolume: 0.7, ...JSON.parse(saved) };
    }
  } catch (err) {
    console.warn("讀取音量設定失敗，使用預設值");
  }
  return {
    bgmVolume: 0.5,
    sfxVolume: 0.7
  };
}

const audioSettings = loadAudioSettings();

/* ================= 2. 取得畫面元素 ================= */
const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");
const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");
const menuButtons = document.querySelectorAll(".menu-btn");
const iconButtons = document.querySelectorAll(".icon-btn");

titleBgm.volume = audioSettings.bgmVolume;
sfxHover.volume = audioSettings.sfxVolume;
sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. BGM 開關同步（依實際播放狀態顯示 ON / OFF） ================= */
function syncBgmUI() {
  const isPlaying = !titleBgm.paused && !titleBgm.ended;
  bgmIcon.textContent = isPlaying ? "♪" : "✕";
  bgmLabel.textContent = isPlaying ? "BGM: ON" : "BGM: OFF";
  bgmToggleBtn.setAttribute("aria-pressed", String(isPlaying));
  bgmToggleBtn.classList.toggle("is-muted", !isPlaying);
}

titleBgm.addEventListener("play", syncBgmUI);
titleBgm.addEventListener("pause", syncBgmUI);

bgmToggleBtn.addEventListener("click", () => {
  playClickSound();
  if (titleBgm.paused) {
    titleBgm.play().catch(() => syncBgmUI());
  } else {
    titleBgm.pause();
  }
});

/* ================= 4. 獨立音效播放 ================= */
function playHoverSound() {
  if (audioSettings.sfxVolume <= 0) return;
  sfxHover.currentTime = 0;
  sfxHover.play().catch(() => {});
}

function playClickSound() {
  if (audioSettings.sfxVolume <= 0) return;
  sfxClick.currentTime = 0;
  sfxClick.play().catch(() => {});
}

/* ================= 5. 主選單互動（移入音效＋點擊鑰匙開鎖動畫） ================= */
const startModal = document.getElementById("startModal");
const btnConfirmStart = document.getElementById("btnConfirmStart");
const btnCancelStart = document.getElementById("btnCancelStart");

function openStartModal() {
  startModal.classList.add("is-open");
  startModal.setAttribute("aria-hidden", "false");
}

function closeStartModal() {
  startModal.classList.remove("is-open");
  startModal.setAttribute("aria-hidden", "true");
}

menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);

  btn.addEventListener("click", () => {
    playClickSound();
    btn.classList.add("is-unlocking");

    // 等待鑰匙向右戳完（220ms）再執行對應動作
    setTimeout(() => {
      btn.classList.remove("is-unlocking");

      if (btn.id === "btnStart") {
        openStartModal();
      } else if (btn.id === "btnSettings") {
        if (window.ElfinTransition) {
          window.ElfinTransition.go("settings.html");
        } else {
          window.location.href = "settings.html";
        }
      }
    }, 220);
  });
});

/* ================= 5-1. 確認視窗按鈕事件 ================= */
[btnCancelStart, btnConfirmStart].forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
});

// 點擊取消或視窗外圍暗處關閉
btnCancelStart.addEventListener("click", () => {
  playClickSound();
  closeStartModal();
});

startModal.addEventListener("click", (e) => {
  if (e.target === startModal) {
    closeStartModal();
  }
});

// 點擊確認開始
btnConfirmStart.addEventListener("click", () => {
  playClickSound();
  closeStartModal();
  // 下一步：在這裡加上「檢查存檔是否已滿」與跳轉頁面的邏輯
});

/* ================= 6. 右下角雙圖標音效 ================= */
iconButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});

/* ================= 7. 載入時嘗試自動播放 BGM ================= */
syncBgmUI();
titleBgm.play().catch(() => {
  syncBgmUI();
});
