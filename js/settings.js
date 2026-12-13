/* ================= 1. 設定資料結構與常數 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const GAME_SETTINGS_KEY = "elfin_game_settings_v1";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";

// 角度範圍設定：起始 14°（對齊 0% / English） ~ 終點 75°（對齊 100% / 中文）
const MIN_ANGLE = 14;
const MAX_ANGLE = 75;
const ANGLE_SPAN = MAX_ANGLE - MIN_ANGLE;
const MID_ANGLE = MIN_ANGLE + ANGLE_SPAN / 2;

const SUB_ITEMS_MAP = {
  music: [
    { key: "narration", label: "narration" },
    { key: "bgm", label: "bgm" }
  ],
  globe: [
    { key: "narration", label: "narration" },
    { key: "text", label: "text" }
  ]
};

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

if (settingsBgm) settingsBgm.volume = currentSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. 目前編輯狀態 ================= */
let activeCategory = "music";
let activeSubItem = "narration";
let currentAngle = MIN_ANGLE;
let isDragging = false;
let toastTimer = null;

/* ================= 4. 共用音效與跨頁 BGM 工具 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function initBgm() {
  if (!settingsBgm) return;
  const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
  const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

  const resumeOnFirstTouch = () => {
    if (sessionStorage.getItem(BGM_PAUSED_KEY) === "true") return;
    if (Number.isFinite(savedTime) && savedTime > 0 && settingsBgm.currentTime === 0) {
      try {
        settingsBgm.currentTime = savedTime;
      } catch (err) {}
    }
    settingsBgm.play().catch(() => {});
  };

  const applyTimeAndPlay = () => {
    if (Number.isFinite(savedTime) && savedTime > 0) {
      try {
        settingsBgm.currentTime = savedTime;
      } catch (err) {}
    }
    if (!isManuallyPaused) {
      settingsBgm.play().catch(() => {
        window.addEventListener("pointerdown", resumeOnFirstTouch, { once: true });
        window.addEventListener("touchstart", resumeOnFirstTouch, { once: true });
      });
    }
  };

  if (settingsBgm.readyState >= 1) {
    applyTimeAndPlay();
  } else {
    settingsBgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
  }
}

/* ================= 5. 角度與數值換算 ================= */
const clampAngle = (deg) => Math.max(MIN_ANGLE, Math.min(MAX_ANGLE, deg));

function getAngleFromCurrentSetting() {
  if (activeCategory === "music") {
    const vol = activeSubItem === "narration"
      ? currentSettings.narrationVolume
      : currentSettings.bgmVolume;
    return Math.round(MIN_ANGLE + vol * ANGLE_SPAN);
  }
  const lang = activeSubItem === "narration"
    ? currentSettings.narrationLang
    : currentSettings.textLang;
  return lang === "zh" ? MAX_ANGLE : MIN_ANGLE;
}

function updateDialLabels() {
  if (!dialLabelTop || !dialLabelBottom) return;
  dialLabelTop.classList.remove("is-highlighted");
  dialLabelBottom.classList.remove("is-highlighted");

  if (activeCategory === "music") {
    const percent = Math.round(((currentAngle - MIN_ANGLE) / ANGLE_SPAN) * 100);
    dialLabelTop.textContent = "0%";
    dialLabelBottom.textContent = `100% (${percent}%)`;
  } else {
    dialLabelTop.textContent = "English";
    dialLabelBottom.textContent = "中文";
    const activeLabel = currentAngle >= MID_ANGLE ? dialLabelBottom : dialLabelTop;
    activeLabel.classList.add("is-highlighted");
  }
}

function applyAngleToSetting(deg, shouldSnapLang = false) {
  let finalAngle = clampAngle(deg);

  if (activeCategory === "music") {
    const ratio = Number(((finalAngle - MIN_ANGLE) / ANGLE_SPAN).toFixed(2));
    if (activeSubItem === "narration") {
      currentSettings.narrationVolume = ratio;
    } else {
      currentSettings.bgmVolume = ratio;
      if (settingsBgm) settingsBgm.volume = ratio;
    }
  } else {
    if (shouldSnapLang) {
      finalAngle = finalAngle >= MID_ANGLE ? MAX_ANGLE : MIN_ANGLE;
    }
    const lang = finalAngle >= MID_ANGLE ? "zh" : "en";
    if (activeSubItem === "narration") {
      currentSettings.narrationLang = lang;
    } else if (currentSettings.textLang !== lang) {
      currentSettings.textLang = lang;
      if (window.ElfinLang) {
        window.ElfinLang.apply(lang);
        updateSubButtonLabels(lang);
      }
    }
  }

  currentAngle = finalAngle;
  if (moonStarLayer) {
    moonStarLayer.style.transform = `rotate(${currentAngle}deg)`;
  }
  updateDialLabels();
}

/* ================= 6. 返回鍵與類別／子選項切換 ================= */
function updateSubButtonLabels(lang = currentSettings.textLang) {
  if (!window.ElfinLang) return;
  const keyMap = {
    narration: "subNarration",
    bgm: "subBgm",
    text: "subText"
  };
  [subBtnFirst, subBtnSecond].forEach((btn) => {
    if (btn && keyMap[btn.dataset.sub]) {
      btn.textContent = window.ElfinLang.t(keyMap[btn.dataset.sub], lang);
    }
  });
}

if (btnBackHome) {
  btnBackHome.addEventListener("mouseenter", playHoverSound);
  btnBackHome.addEventListener("click", () => {
    playClickSound();
    if (settingsBgm) {
      try {
        sessionStorage.setItem(BGM_TIME_KEY, String(settingsBgm.currentTime || 0));
      } catch (err) {}
    }

    setTimeout(() => {
      if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
        window.ElfinTransition.go("index.html");
      } else {
        window.location.href = "index.html";
      }
    }, 140);
  });
}

function selectSubItem(subKey) {
  activeSubItem = subKey;
  if (subBtnFirst) subBtnFirst.classList.toggle("is-active", subBtnFirst.dataset.sub === subKey);
  if (subBtnSecond) subBtnSecond.classList.toggle("is-active", subBtnSecond.dataset.sub === subKey);

  currentAngle = getAngleFromCurrentSetting();
  if (moonStarLayer) {
    moonStarLayer.style.transform = `rotate(${currentAngle}deg)`;
  }
  updateDialLabels();
}

function switchCategory(category) {
  if (activeCategory === category || !SUB_ITEMS_MAP[category]) return;
  activeCategory = category;

  if (btnCatMusic) {
    btnCatMusic.classList.toggle("is-active", category === "music");
    btnCatMusic.setAttribute("aria-selected", String(category === "music"));
  }
  if (btnCatGlobe) {
    btnCatGlobe.classList.toggle("is-active", category === "globe");
    btnCatGlobe.setAttribute("aria-selected", String(category === "globe"));
  }

  if (subOptions) subOptions.classList.add("is-switching");
  setTimeout(() => {
    const [firstItem, secondItem] = SUB_ITEMS_MAP[category];
    if (subBtnFirst) {
      subBtnFirst.textContent = firstItem.label;
      subBtnFirst.dataset.sub = firstItem.key;
    }
    if (subBtnSecond) {
      subBtnSecond.textContent = secondItem.label;
      subBtnSecond.dataset.sub = secondItem.key;
    }

    updateSubButtonLabels();
    selectSubItem(firstItem.key);
    if (subOptions) subOptions.classList.remove("is-switching");
  }, 150);
}

[
  { el: btnCatMusic, cat: "music" },
  { el: btnCatGlobe, cat: "globe" }
].forEach(({ el, cat }) => {
  if (!el) return;
  el.addEventListener("mouseenter", playHoverSound);
  el.addEventListener("click", () => {
    playClickSound();
    switchCategory(cat);
  });
});

[subBtnFirst, subBtnSecond].forEach((btn) => {
  if (!btn) return;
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

if (moonDialZone) {
  moonDialZone.addEventListener("pointerdown", (e) => {
    isDragging = true;
    moonDialZone.classList.add("is-dragging");
    moonDialZone.setPointerCapture(e.pointerId);
    applyAngleToSetting(calculateAngleFromPointer(e.clientX, e.clientY), false);
  });

  moonDialZone.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    applyAngleToSetting(calculateAngleFromPointer(e.clientX, e.clientY), false);
  });

  const endDialDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    moonDialZone.classList.remove("is-dragging");
    if (e && moonDialZone.hasPointerCapture(e.pointerId)) {
      moonDialZone.releasePointerCapture(e.pointerId);
    }
    applyAngleToSetting(currentAngle, true);
    playClickSound();
  };

  moonDialZone.addEventListener("pointerup", endDialDrag);
  moonDialZone.addEventListener("pointercancel", endDialDrag);
}

/* ================= 8. 儲存設定（Save Settings） ================= */
if (btnSaveSettings) {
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

      if (saveToast) {
        saveToast.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
          saveToast.classList.remove("is-visible");
        }, 1800);
      }
    } catch (err) {
      console.warn("儲存設定失敗");
    }
  });
}

/* ================= 9. 初始化畫面 ================= */
updateSubButtonLabels();
selectSubItem("narration");
initBgm();
