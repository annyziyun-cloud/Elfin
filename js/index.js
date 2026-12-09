/* ================= 1. 獨立音量設定（BGM 與 SFX 分開控制） ================= */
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
    bgmVolume: 0.5, // 背景音樂預設音量（0.0 ~ 1.0）
    sfxVolume: 0.7  // 按鍵音效預設音量（0.0 ~ 1.0）
  };
}

const audioSettings = loadAudioSettings();

/* ================= 2. 取得畫面上的元素 ================= */
const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");
const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");
const menuButtons = document.querySelectorAll(".menu-btn");

// 套用初始音量
titleBgm.volume = audioSettings.bgmVolume;
sfxHover.volume = audioSettings.sfxVolume;
sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. 同步 BGM 按鈕文字（以「實際是否正在播放」為唯一標準） ================= */
function syncBgmUI() {
  const isPlaying = !titleBgm.paused && !titleBgm.ended;
  bgmIcon.textContent = isPlaying ? "♪" : "✕";
  bgmLabel.textContent = isPlaying ? "BGM: ON" : "BGM: OFF";
  bgmToggleBtn.setAttribute("aria-pressed", String(isPlaying));
  bgmToggleBtn.classList.toggle("is-muted", !isPlaying);
}

// 只要音樂開始播或暫停，就自動更新按鈕文字，絕不會反過來
titleBgm.addEventListener("play", syncBgmUI);
titleBgm.addEventListener("pause", syncBgmUI);

/* ================= 4. 右上角 BGM 開關點擊控制 ================= */
bgmToggleBtn.addEventListener("click", () => {
  playClickSound();

  if (titleBgm.paused) {
    titleBgm.play().catch((err) => {
      console.warn("BGM 播放失敗：", err);
      syncBgmUI();
    });
  } else {
    titleBgm.pause();
  }
});

/* ================= 5. 首次點擊畫面空白處時自動啟動 BGM ================= */
function startBgmOnFirstClick(e) {
  // 如果點的是右上角 BGM 按鈕本身，交給上面的 click 處理，不重複觸發
  if (bgmToggleBtn.contains(e.target)) {
    document.removeEventListener("click", startBgmOnFirstClick);
    return;
  }

  if (titleBgm.paused) {
    titleBgm.play().catch(() => {});
  }
  document.removeEventListener("click", startBgmOnFirstClick);
}
document.addEventListener("click", startBgmOnFirstClick);

/* ================= 6. 按鍵音效（快速劃過每次皆重播） ================= */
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

// 綁定四顆主選單按鈕的移入與點擊音效
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});

/* ================= 7. 網頁載入完成時初始化 ================= */
syncBgmUI();
titleBgm.play().catch(() => {
  // 若瀏覽器阻擋自動播放，按鈕會誠實顯示 BGM: OFF，等玩家點擊後自動變成 ON
  syncBgmUI();
});
