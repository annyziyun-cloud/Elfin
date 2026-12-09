const SETTINGS_KEY = "elfin_settings_v1";

function loadSettings() {
  try {
    const saved = localStorage.getItem(SETTINGS_KEY);
    if (saved) {
      return {
        bgmVolume: 0.5,
        sfxVolume: 0.7,
        bgmMuted: false,
        ...JSON.parse(saved)
      };
    }
  } catch (err) {
    console.warn("讀取設定失敗，改用預設值：", err);
  }
  return {
    bgmVolume: 0.5,
    sfxVolume: 0.7,
    bgmMuted: false
  };
}

function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn("儲存設定失敗：", err);
  }
}

const gameSettings = loadSettings();

const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");
const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");
const menuButtons = document.querySelectorAll(".menu-btn");

titleBgm.volume = gameSettings.bgmVolume;
sfxHover.volume = gameSettings.sfxVolume;
sfxClick.volume = gameSettings.sfxVolume;

// 依照「設定狀態」更新按鈕顯示（預設即為 ON）
function updateBgmToggleUI() {
  const isOn = !gameSettings.bgmMuted;
  bgmLabel.textContent = isOn ? "BGM: ON" : "BGM: OFF";
  bgmIcon.textContent = isOn ? "♪" : "✕";
  bgmToggleBtn.setAttribute("aria-pressed", String(isOn));
  bgmToggleBtn.classList.toggle("is-muted", !isOn);
}

async function playBgm() {
  try {
    await titleBgm.play();
  } catch (err) {
    console.warn("等待使用者點擊畫面後播放 BGM：", err.message);
  }
}

function playHoverSound() {
  if (gameSettings.sfxVolume <= 0) return;
  sfxHover.currentTime = 0;
  sfxHover.play().catch(() => {});
}

function playClickSound() {
  if (gameSettings.sfxVolume <= 0) return;
  sfxClick.currentTime = 0;
  sfxClick.play().catch(() => {});
}

// 1. 載入時套用 UI 並嘗試播放
updateBgmToggleUI();
if (!gameSettings.bgmMuted) {
  playBgm();
}

// 2. 首次點擊畫面空白處時自動喚醒 BGM
function handleFirstInteraction(e) {
  if (bgmToggleBtn.contains(e.target)) return;
  if (!gameSettings.bgmMuted && titleBgm.paused) {
    playBgm();
  }
  document.removeEventListener("pointerdown", handleFirstInteraction);
}
document.addEventListener("pointerdown", handleFirstInteraction);

// 3. 點擊右上角 BGM 開關
bgmToggleBtn.addEventListener("click", () => {
  playClickSound();
  gameSettings.bgmMuted = !gameSettings.bgmMuted;

  if (gameSettings.bgmMuted) {
    titleBgm.pause();
  } else {
    playBgm();
  }

  updateBgmToggleUI();
  saveSettings(gameSettings);
});

// 4. 主選單四顆按鈕的移入與點擊音效
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});
