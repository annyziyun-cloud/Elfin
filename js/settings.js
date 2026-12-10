/* ================= 1. 設定資料結構與存取（與封面共用音量鍵名） ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const GAME_SETTINGS_KEY = "elfin_game_settings_v1";

// 角度範圍設定：起始 14°（對齊 0% / English） ~ 終點 75°（對齊 100% / 中文）
const MIN_ANGLE = 14;
const MAX_ANGLE = 75;
const ANGLE_SPAN = MAX_ANGLE - MIN_ANGLE;
const MID_ANGLE = MIN_ANGLE + ANGLE_SPAN / 2;

function loadAllSettings() {
  let audio = { bgmVolume: 0.5, sfxVolume: 0.7 };
  let game = {
    narrationVolume: 0.8,
    bgmVolume: 0.5,
    narrationLang: "en",
    textLang: "en"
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

const btnBackHome = document.getElementById("btnBackHome");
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

/* ================= 3. 目前編輯狀態 ================= */
let activeCategory = "music";
let activeSubItem = "narration";
let currentAngle = MIN_ANGLE;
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

function getAngleFromCurrentSetting() {
  if (activeCategory === "music") {
    const vol = activeSubItem === "narration"
      ? currentSettings.narrationVolume
      : currentSettings.bgmVolume;
    return Math.round(MIN_ANGLE + vol * ANGLE_SPAN);
  } else {
    const lang = activeSubItem === "narration"
      ? currentSettings.narrationLang
      : currentSettings.textLang;
    return lang === "zh" ? MAX_ANGLE : MIN_ANGLE;
  }
}

function applyAngleToSetting(deg, shouldSnapLang = false) {
  let finalAngle = clampAngle(deg);

  if (activeCategory === "music") {
    const ratio = (finalAngle - MIN_ANGLE) / ANGLE_SPAN;
    if (activeSubItem === "narration") {
      currentSettings.narrationVolume = Number(ratio.toFixed(2));
    } else {
      currentSettings.bgmVolume = Number(ratio.toFixed(2));
      settingsBgm.volume = currentSettings.bgmVolume;
    }
  } else {
    if (shouldSnapLang) {
      finalAngle = finalAngle >= MID_ANGLE ? MAX_ANGLE : MIN_ANGLE;
    }
    const lang = finalAngle >= MID_ANGLE ? "zh" : "en";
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

function updateDialLabels() {
  dialLabelTop.classList.remove("is-highlighted");
  dialLabelBottom.classList.remove("is-highlighted");

  if (activeCategory === "music") {
    const percent = Math.round(((currentAngle - MIN_ANGLE) / ANGLE_SPAN) * 100);
    dialLabelTop.textContent = "0%";
    dialLabelBottom.textContent = `100% (${percent}%)`;
  } else {
    dialLabelTop.textContent = "English";
    dialLabelBottom.textContent = "中文";
    if (currentAngle >= MID_ANGLE) {
      dialLabelBottom.classList.add("is-highlighted");
    } else {
      dialLabelTop.classList.add("is-highlighted");
    }
  }
}

/* ================= 6. 返回鍵與類別／子選項切換 ================= */
btnBackHome.addEventListener("mouseenter", playHoverSound);
btnBackHome.addEventListener("click", () => {
  playClickSound();
  setTimeout(() => {
    if (window.ElfinTransition) {
      window.ElfinTransition.go("index.html");
    } else {
      window.location.href = "index.html";
    }
  }, 140);
});

function switchCategory(category) {
  if (activeCategory === category) return;
  activeCategory = category;

  btnCatMusic.classList.toggle("is-active", category === "music");
  btnCatMusic.setAttribute("aria-selected", String(category === "music"));

  btnCatGlobe.classList.toggle("is-active", category === "globe");
  btnCatGlobe.setAttribute("aria-selected", String(category === "globe"));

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

    selectSubItem("narration");
    subOptions.classList.remove("is-switching");
  }, 150);
}

function selectSubItem(subKey) {
  activeSubItem = subKey;
  subBtnFirst.classList.toggle("is-active", subBtnFirst.dataset.sub === subKey);
  subBtnSecond.classList.toggle("is-active", subBtnSecond.dataset.sub === subKey);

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

/* ================= 7. 月亮＋星星拖曳計算（14° ~ 75°） ================= */
function calculateAngleFromPointer(clientX, clientY) {
  const rect = moonDialZone.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  const rad = Math.atan2(clientY - centerY, clientX - centerX);
  let deg = (rad * 180) / Math.PI + 45;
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
