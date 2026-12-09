const SETTINGS_KEY = "elfin_settings_v1";

function loadSettings() {
  const saved = localStorage.getItem(SETTINGS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return {
    bgmVolume: 0.5,
    sfxVolume: 0.7,
    bgmMuted: false
  };
}

let gameSettings = loadSettings();

const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");
const bgmToggle = document.getElementById("bgmToggle");
const menuButtons = document.querySelectorAll(".menu-btn");

titleBgm.volume = gameSettings.bgmVolume;
sfxHover.volume = gameSettings.sfxVolume;
sfxClick.volume = gameSettings.sfxVolume;

function updateBgmToggleText() {
  bgmToggle.textContent = titleBgm.paused ? "BGM: OFF" : "BGM: ON";
}

async function playBgm() {
  try {
    await titleBgm.play();
    updateBgmToggleText();
  } catch (err) {
    updateBgmToggleText();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  if (!gameSettings.bgmMuted) {
    playBgm();
  }
  updateBgmToggleText();
});

document.addEventListener("pointerdown", () => {
  if (titleBgm.paused && !gameSettings.bgmMuted) {
    playBgm();
  }
}, { once: true });

bgmToggle.addEventListener("click", (e) => {
  e.stopPropagation();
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

menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", () => {
    playHoverSound();
  });

  btn.addEventListener("click", () => {
    playClickSound();
  });
});
