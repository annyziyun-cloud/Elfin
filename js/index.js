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
    bgmVolume: 0.5, // BGM 獨立音量
    sfxVolume: 0.7, // SFX 獨立音量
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
const bgmToggle = document.getElementById("bgmToggle");
const menuButtons = document.querySelectorAll(".menu-btn");

// 套用獨立音量
titleBgm.volume = gameSettings.bgmVolume;
sfxHover.volume = gameSettings.sfxVolume;
sfxClick.volume = gameSettings.sfxVolume;

// 依照實際播放狀態同步按鈕文字與無障礙屬性
function updateBgmToggleUI() {
  const isPlaying = !titleBgm.paused && !titleBgm.ended;
  bgmToggle.textContent = isPlaying ? "BGM: ON" : "BGM: OFF";
  bgmToggle.setAttribute("aria-pressed", String(isPlaying));
}

titleBgm.addEventListener("play", updateBgmToggleUI);
titleBgm.addEventListener("pause", updateBgmToggleUI);

async function playBgm() {
  try {
    await titleBgm.play();
    updateBgmToggleUI();
  } catch (err) {
    console.warn("BGM 尚未能自動播放（等待使用者互動）：", err.message);
    updateBgmToggleUI();
  }
}

// 播放獨立音效（快速劃過時每次皆從頭重播）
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

// 1. 載入時嘗試自動播放
if (!gameSettings.bgmMuted) {
  playBgm();
} else {
  updateBgmToggleUI();
}

// 2. 首次點擊畫面空白處時自動喚醒 BGM（排除點擊 BGM 按鈕本身，避免衝突）
function handleFirstInteraction(e) {
  if (bgmToggle.contains(e.target)) return;
  if (titleBgm.paused && !gameSettings.bgmMuted) {
    playBgm();
  }
  document.removeEventListener("pointerdown", handleFirstInteraction);
}
document.addEventListener("pointerdown", handleFirstInteraction);

// 3. 右上角 BGM 開關按鈕
bgmToggle.addEventListener("click", () => {
  playClickSound();

  if (titleBgm.paused) {
    gameSettings.bgmMuted = false;
    playBgm();
  } else {
    gameSettings.bgmMuted = true;
    titleBgm.pause();
    updateBgmToggleUI();
  }
  saveSettings(gameSettings);
});

// 4. 主選單四顆按鈕的移入與點擊音效
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});
