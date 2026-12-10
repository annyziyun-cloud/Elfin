/* ================= 1. 設定資料結構與存取（與封面共用音量鍵名） ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const GAME_SETTINGS_KEY = "elfin_game_settings_v1";

// 角度範圍設定：0°（上端） ~ 75°（下端）
const MIN_ANGLE = 0;
const MAX_ANGLE = 75;

function loadAllSettings() {
  let audio = { bgmVolume: 0.5, sfxVolume: 0.7 };
  let game = {
    narrationVolume: 0.8,
    bgmVolume: 0.5,
    narrationLang: "en", // "en" (0°) 或 "zh" (75°)
    textLang: "en"       // "en" (0°) 或 "zh" (75°)
  };

  try {
    const savedAudio = localStorage.getItem(AUDIO_SETTINGS_KEY);
    if (savedAudio) {
      audio = { ...audio, ...JSON.parse(savedAudio) };
      game.bgmVolume = audio.bgmVolume;
    }
    const savedGame = localStorage.getItem(GAME_SETTINGS_KEY);
    if (savedGame) {
      game = { ...game, ...JSON.parse(savedGame) };
    }
  } catch (err) {
    console.warn("讀取設定失敗，使用預設值");
  }

  return { audio, game };
}

const { audio: audioSettings, game: currentSettings } = loadAllSettings();

/* ================= 2. 取得畫面元素 ================= */
const settingsBgm = document.getElementById("settingsBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

const moonDialZone = document.getElementById("moonDialZone");
const moonStarLayer = document.getElementById("moonStarLayer");
const dialLabelTop = document.getElementById("dialLabelTop");
const dialLabelBottom = document.getElementById("dialLabelBottom");

const btnCatMusic = document.getElementById("btnCatMusic");
const btnCatGlobe = document.getElementById("btnCatGlobe");
const subOptions = document.getElementById("subOptions");
const subBtnFirst = document.getElementById("subBtnFirst");
const subBtnSecond = document.getElementById("subBtnSecond");

const btnSaveSettings = document.getElementById("btnSaveSettings");
const saveToast = document.getElementById("saveToast");

settingsBgm.volume = currentSettings.bgmVolume;
sfxHover.volume = audioSettings.sfxVolume;
sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. 目前編輯狀態（預設開啟 Music -> narration） ================= */
let activeCategory = "music"; // "music" | "globe"
let activeSubItem = "narration"; // music: "narration" | "bgm"；globe: "narration" | "text"
let currentAngle = 0;
let isDragging = false;

/* ================= 4. 音效工具 ================= */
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

/* ================= 5. 角度與數值換算 ================= */
function clampAngle(deg) {
  return Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, deg));
}

// 取得目前正在編輯項目的目標角度
function getAngleFromCurrentSetting() {
  if (activeCategory === "music") {
    const vol = activeSubItem === "narration"
      ? currentSettings.narrationVolume
      : currentSettings.bgmVolume;
    return Math.round(vol * MAX_ANGLE);
  } else {
    const lang = activeSubItem === "narration"
      ? currentSettings.narrationLang
      : currentSettings.textLang;
    return lang === "zh" ? MAX_ANGLE : MIN_ANGLE;
  }
}

// 根據角度即時寫入暫存狀態並更新畫面
function applyAngleToSetting(deg, shouldSnapLang = false) {
  let finalAngle = clampAngle(deg);

  if (activeCategory === "music") {
    const ratio = finalAngle / MAX_ANGLE;
    if (activeSubItem === "narration") {
      currentSettings.narrationVolume = Number(ratio.toFixed(2));
    } else {
      currentSettings.bgmVolume = Number(ratio.toFixed(2));
      settingsBgm.volume = currentSettings.bgmVolume;
    }
  } else {
    // 語言模式：靠近哪一端（以 37.5° 為中線）就自動吸附
    if (shouldSnapLang) {
      finalAngle = finalAngle >= MAX_ANGLE / 2 ? MAX_ANGLE : MIN_ANGLE;
    }
    const lang = finalAngle >= MAX_ANGLE / 2 ? "zh" : "en";
    if (activeSubItem === "narration") {
      currentSettings.narrationLang = lang;
    } else {
      currentSettings.textLang = lang;
    }
  }

  currentAngle = finalAngle;
  moonStarLayer.style.transform = `rotate(${currentAngle}deg)`;
  updateDialLabels();
}

// 更新月亮右側的端點文字與高亮狀態
function updateDialLabels() {
  dialLabelTop.classList.remove("is-highlighted");
  dialLabelBottom.classList.remove("is-highlighted");

  if (activeCategory === "music") {
    const percent = Math.round((currentAngle / MAX_ANGLE) * 100);
    dialLabelTop.textContent = `0% (${percent}%)`;
    dialLabelBottom.textContent = "100%";
  } else {
    dialLabelTop.textContent = "English";
    dialLabelBottom.textContent = "中文";
    if (currentAngle >= MAX_ANGLE / 2) {
      dialLabelBottom.classList.add("is-highlighted");
    } else {
      dialLabelTop.classList.add("is-highlighted");
    }
  }
}

/* ================= 6. 類別與子選項切換 ================= */
function switchCategory(category) {
  if (activeCategory === category) return;
  activeCategory = category;

  btnCatMusic.classList.toggle("is-active", category === "music");
  btnCatMusic.setAttribute("aria-selected", String(category === "music"));

  btnCatGlobe.classList.toggle("is-active", category === "globe");
  btnCatGlobe.setAttribute("aria-selected", String(category === "globe"));

  // 子選項平滑淡出換字再淡入
  subOptions.classList.add("is-switching");
  setTimeout(() => {
    if (category === "music") {
      subBtnFirst.textContent = "narration";
      subBtnFirst.dataset.sub = "narration";
      subBtnSecond.textContent = "bgm";
      subBtnSecond.dataset.sub = "bgm";
    } else {
      subBtnFirst.textContent = "narration";
      subBtnFirst.dataset.sub = "narration";
      subBtnSecond.textContent = "text";
      subBtnSecond.dataset.sub = "text";
    }

    // 切換主類別時預設選第一個子項目
    selectSubItem("narration");
    subOptions.classList.remove("is-switching");
  }, 150);
}

function selectSubItem(subKey) {
  activeSubItem = subKey;
  subBtnFirst.classList.toggle("is-active", subBtnFirst.dataset.sub === subKey);
  subBtnSecond.classList.toggle("is-active", subBtnSecond.dataset.sub === subKey);

  // 將月亮星星轉到該項目目前的數值角度
  currentAngle = getAngleFromCurrentSetting();
  moonStarLayer.style.transform = `rotate(${currentAngle}deg)`;
  updateDialLabels();
}

btnCatMusic.addEventListener("mouseenter", playHoverSound);
btnCatGlobe.addEventListener("mouseenter", playHoverSound);
btnCatMusic.addEventListener("click", () => {
  playClickSound();
  switchCategory("music");
});
btnCatGlobe.addEventListener("click", () => {
  playClickSound();
  switchCategory("globe");
});

[subBtnFirst, subBtnSecond].forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", () => {
    playClickSound();
    selectSubItem(btn.dataset.sub);
  });
});

/* ================= 7. 月亮＋星星拖曳計算（0° ~ 75°） ================= */
function calculateAngleFromPointer(clientX, clientY) {
  const rect = moonDialZone.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  // 計算滑鼠相對於月亮圓心的角度（將右上方 0° 起始點對齊到 0° ~ 75° 區間）
  const rad = Math.atan2(clientY - centerY, clientX - centerX);
  let deg = (rad * 180) / Math.PI + 45; // +45° 偏移，讓右上方起點對應 0°
  if (deg < -180) deg += 360;
  return clampAngle(deg);
}

moonDialZone.addEventListener("pointerdown", (e) => {
  isDragging = true;
  moonDialZone.classList.add("is-dragging");
  moonDialZone.setPointerCapture(e.pointerId);
  const deg = calculateAngleFromPointer(e.clientX, e.clientY);
  applyAngleToSetting(deg, false);
});

moonDialZone.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const deg = calculateAngleFromPointer(e.clientX, e.clientY);
  applyAngleToSetting(deg, false);
});

function endDialDrag(e) {
  if (!isDragging) return;
  isDragging = false;
  moonDialZone.classList.remove("is-dragging");
  if (e && moonDialZone.hasPointerCapture(e.pointerId)) {
    moonDialZone.releasePointerCapture(e.pointerId);
  }
  // 放開時，若為語言模式則自動吸附到 0° 或 75°
  applyAngleToSetting(currentAngle, true);
  playClickSound();
}

moonDialZone.addEventListener("pointerup", endDialDrag);
moonDialZone.addEventListener("pointercancel", endDialDrag);

/* ================= 8. 儲存設定（Save Settings） ================= */
btnSaveSettings.addEventListener("mouseenter", playHoverSound);
btnSaveSettings.addEventListener("click", () => {
  playClickSound();
  try {
    localStorage.setItem(GAME_SETTINGS_KEY, JSON.stringify(currentSettings));
    // 同步更新封面共用的音量設定
    const updatedAudio = {
      ...audioSettings,
      bgmVolume: currentSettings.bgmVolume
    };
    localStorage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(updatedAudio));

    saveToast.classList.add("is-visible");
    setTimeout(() => {
      saveToast.classList.remove("is-visible");
    }, 1800);
  } catch (err) {
    console.warn("儲存設定失敗");
  }
});

/* ================= 9. 初始化畫面 ================= */
selectSubItem("narration");
settingsBgm.play().catch(() => {});
