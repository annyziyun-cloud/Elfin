// 讀取或初始化獨立的音量設定（BGM 與 SFX 完全分開）
const SETTINGS_KEY = "elfin_settings_v1";

function loadSettings() {
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    bgmVolume: 0.5,   // 預設背景音樂音量 (0.0 ~ 1.0)
    sfxVolume: 0.7,   // 預設音效音量 (0.0 ~ 1.0)
    bgmMuted: false
  };
}

let gameSettings = loadSettings();

// 取得音訊元素與按鈕
const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");
const bgmToggle = document.getElementById("bgmToggle");
const menuButtons = document.querySelectorAll(".menu-btn");

// 套用初始音量
titleBgm.volume = gameSettings.bgmVolume;
sfxHover.volume = gameSettings.sfxVolume;
sfxClick.volume = gameSettings.sfxVolume;

// 更新右上角按鈕文字顯示
function updateBgmToggleText() {
  bgmToggle.textContent = titleBgm.paused ? "BGM: OFF" : "BGM: ON";
}

// 嘗試播放 BGM
async function playBgm() {
  try {
    await titleBgm.play();
    updateBgmToggleText();
  } catch (err) {
    // 若瀏覽器阻擋自動播放，維持顯示 BGM: OFF 等待使用者點擊
    updateBgmToggleText();
  }
}

// 1. 網頁載入時嘗試自動播放，並設定首次點擊畫面時自動喚醒音樂
window.addEventListener("DOMContentLoaded", () => {
  if (!gameSettings.bgmMuted) {
    playBgm();
  }
});

document.addEventListener("pointerdown", () => {
  if (titleBgm.paused && !gameSettings.bgmMuted) {
    playBgm();
  }
}, { once: true });

// 2. 右上角 BGM 開關控制
bgmToggle.addEventListener("click", (e) => {
  e.stopPropagation(); // 避免觸發全頁面的首次點擊事件
  playClickSound();

  if (titleBgm.paused) {
    gameSettings.bgmMuted = false;
    playBgm();
  } else {
    gameSettings.bgmMuted = true;
    titleBgm.pause();
    updateBgmToggleText();
  }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings));
});

// 3. 播放音效函式（確保快速劃過也能每次重新觸發）
function playHoverSound() {
  if (gameSettings.sfxVolume <= 0) return;
  sfxHover.currentTime = 0; // 強制歸零，讓連續快速劃過時每次都會響
  sfxHover.play().catch(() => {});
}

function playClickSound() {
  if (gameSettings.sfxVolume <= 0) return;
  sfxClick.currentTime = 0;
  sfxClick.play().catch(() => {});
}

// 4. 綁定四顆主選單按鈕的移入與點擊音效
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", () => {
    playHoverSound();
  });

  btn.addEventListener("click", () => {
    playClickSound();
  });
});
