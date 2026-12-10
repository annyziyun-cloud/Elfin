/* ================= 1. 獨立音量設定與跨頁 BGM 狀態 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";

function loadAudioSettings() {
  const defaults = { bgmVolume: 0.5, sfxVolume: 0.7 };
  try {
    const saved = localStorage.getItem(AUDIO_SETTINGS_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch (err) {
    console.warn("讀取音量設定失敗，使用預設值");
    return defaults;
  }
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

const startModal = document.getElementById("startModal");
const btnConfirmStart = document.getElementById("btnConfirmStart");
const btnCancelStart = document.getElementById("btnCancelStart");

if (titleBgm) titleBgm.volume = audioSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. 共用音效與跳轉工具 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function saveBgmState() {
  if (!titleBgm) return;
  try {
    sessionStorage.setItem(BGM_TIME_KEY, String(titleBgm.currentTime || 0));
    sessionStorage.setItem(BGM_PAUSED_KEY, String(titleBgm.paused));
  } catch (err) {}
}

function goToPage(url) {
  saveBgmState();
  if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
    window.ElfinTransition.go(url);
  } else {
    window.location.href = url;
  }
}

/* ================= 4. BGM 開關同步與接續播放 ================= */
function syncBgmUI() {
  if (!titleBgm || !bgmToggleBtn || !bgmIcon || !bgmLabel) return;
  const isPlaying = !titleBgm.paused && !titleBgm.ended;
  bgmIcon.textContent = isPlaying ? "♪" : "✕";
  bgmLabel.textContent = isPlaying ? "BGM: ON" : "BGM: OFF";
  bgmToggleBtn.setAttribute("aria-pressed", String(isPlaying));
  bgmToggleBtn.classList.toggle("is-muted", !isPlaying);
}

if (titleBgm) {
  titleBgm.addEventListener("play", syncBgmUI);
  titleBgm.addEventListener("pause", syncBgmUI);
}

if (bgmToggleBtn && titleBgm) {
  bgmToggleBtn.addEventListener("click", () => {
    playClickSound();
    if (titleBgm.paused) {
      sessionStorage.setItem(BGM_PAUSED_KEY, "false");
      titleBgm.play().catch(() => syncBgmUI());
    } else {
      sessionStorage.setItem(BGM_PAUSED_KEY, "true");
      titleBgm.pause();
    }
  });
}

function initBgm() {
  syncBgmUI();
  if (!titleBgm) return;

  const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
  const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

  const applyTimeAndPlay = () => {
    if (Number.isFinite(savedTime) && savedTime > 0) {
      try {
        titleBgm.currentTime = savedTime;
      } catch (err) {}
    }
    if (!isManuallyPaused) {
      titleBgm.play().catch(() => syncBgmUI());
    }
  };

  if (titleBgm.readyState >= 1) {
    applyTimeAndPlay();
  } else {
    titleBgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
  }
}

/* ================= 5. 開始新遊戲確認視窗 ================= */
function openStartModal() {
  if (!startModal) return;
  startModal.classList.add("is-open");
  startModal.setAttribute("aria-hidden", "false");
}

function closeStartModal() {
  if (!startModal) return;
  startModal.classList.remove("is-open");
  startModal.setAttribute("aria-hidden", "true");
}

[btnCancelStart, btnConfirmStart].forEach((btn) => {
  if (btn) btn.addEventListener("mouseenter", playHoverSound);
});

if (btnCancelStart) {
  btnCancelStart.addEventListener("click", () => {
    playClickSound();
    closeStartModal();
  });
}

if (startModal) {
  startModal.addEventListener("click", (e) => {
    if (e.target === startModal) closeStartModal();
  });
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && startModal?.classList.contains("is-open")) {
    closeStartModal();
  }
});

if (btnConfirmStart) {
  btnConfirmStart.addEventListener("click", () => {
    playClickSound();
    closeStartModal();
    // 下一步：在這裡加上「檢查存檔是否已滿」與跳轉頁面的邏輯
  });
}

/* ================= 6. 主選單與右下角圖標互動 ================= */
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);

  btn.addEventListener("click", () => {
    playClickSound();
    btn.classList.add("is-unlocking");

    setTimeout(() => {
      btn.classList.remove("is-unlocking");

      if (btn.id === "btnStart") {
        openStartModal();
      } else if (btn.id === "btnSettings") {
        goToPage("settings.html");
      }
    }, 220);
  });
});

iconButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});

/* ================= 7. 初始化 ================= */
initBgm();
