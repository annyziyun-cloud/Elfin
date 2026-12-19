/* ================= 1. 設定資料結構與常數 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const GAME_SETTINGS_KEY = "elfin_game_settings_v1";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";

const UI_TEXT = {
  en: {
    heading: "Settings",
    lang: "Language",
    bgm: "BGM Volume"
  },
  zh: {
    heading: "遊戲設定",
    lang: "文字語言",
    bgm: "背景音樂音量"
  }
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

const btnBackHome = document.getElementById("btnBackHome");
const settingsHeading = document.getElementById("settingsHeading");
const labelLang = document.getElementById("labelLang");
const labelBgm = document.getElementById("labelBgm");
const saveToast = document.getElementById("saveToast");

const btnLangZh = document.getElementById("btnLangZh");
const btnLangEn = document.getElementById("btnLangEn");
const bgmSlider = document.getElementById("bgmSlider");
const bgmValue = document.getElementById("bgmValue");

if (settingsBgm) settingsBgm.volume = currentSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

let toastTimer = null;

/* ================= 3. 共用音效與自動儲存 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function saveSettings() {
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
      }, 1400);
    }
  } catch (err) {
    console.warn("儲存設定失敗");
  }
}

/* ================= 4. 跨頁 BGM 接續播放 ================= */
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

/* ================= 5. 語言切換 ================= */
function syncLangUI(lang) {
  const dict = UI_TEXT[lang] || UI_TEXT.en;
  if (settingsHeading) settingsHeading.textContent = dict.heading;
  if (labelLang) labelLang.textContent = dict.lang;
  if (labelBgm) labelBgm.textContent = dict.bgm;

  [btnLangZh, btnLangEn].forEach((btn) => {
    if (!btn) return;
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle("is-active", isActive);
    btn.setAttribute("aria-checked", String(isActive));
  });
}

[btnLangZh, btnLangEn].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", () => {
    const lang = btn.dataset.lang;
    playClickSound();
    if (currentSettings.textLang === lang) return;

    currentSettings.textLang = lang;
    if (window.ElfinLang) {
      window.ElfinLang.apply(lang);
    }
    syncLangUI(lang);
    saveSettings();
  });
});

/* ================= 6. BGM 音量滑桿 ================= */
function syncBgmSliderUI(volume) {
  const percent = Math.round(Math.max(0, Math.min(1, volume)) * 100);
  if (bgmSlider) {
    bgmSlider.value = String(percent);
    bgmSlider.style.setProperty("--val", `${percent}%`);
  }
  if (bgmValue) {
    bgmValue.textContent = `${percent}%`;
  }
}

if (bgmSlider) {
  bgmSlider.addEventListener("input", () => {
    const percent = Number(bgmSlider.value);
    const ratio = Number((percent / 100).toFixed(2));
    currentSettings.bgmVolume = ratio;
    if (settingsBgm) settingsBgm.volume = ratio;
    syncBgmSliderUI(ratio);
  });

  bgmSlider.addEventListener("change", () => {
    playClickSound();
    saveSettings();
  });
}

/* ================= 7. 右上角返回主畫面 ================= */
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

/* ================= 8. 初始化 ================= */
syncLangUI(currentSettings.textLang);
syncBgmSliderUI(currentSettings.bgmVolume);
initBgm();
