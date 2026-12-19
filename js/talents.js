/* ================= 1. 設定常數與環境偵測 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const CURRENT_SAVE_KEY = "elfin_current_save_data";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";
const ROOM_PAGE_URL = "room.html";
const STAT_DISPLAY_CAP = 999;

const IS_IN_ROOM_IFRAME = window.parent && window.parent !== window;

/* ================= 2. 屬性欄位定義 ================= */
const BASIC_STAT_DEFS = [
  { key: "knowledge", i18nKey: "statKnowledge", theme: "basic" },
  { key: "craft", i18nKey: "statCraft", theme: "basic" },
  { key: "charm", i18nKey: "statCharm", theme: "basic" },
  { key: "physique", i18nKey: "statPhysique", theme: "basic" },
  { key: "perception", i18nKey: "statPerception", theme: "basic" }
];

const MAGIC_STAT_DEFS = [
  { key: "element", i18nKey: "statElement", theme: "element" },
  { key: "barrier", i18nKey: "statBarrier", theme: "barrier" }
];

/* ================= 3. 初始模擬資料（未來由存檔／大廳狀態驅動） ================= */
// healingStage: 0 = 未解鎖（不顯示）, 1 = 6歲解鎖（顯示 "?"）, 2 = 後期真結局前解鎖（顯示 "治癒"）
const DEFAULT_MOCK_TALENTS = {
  base: {
    knowledge: 0,
    craft: 0,
    charm: 0,
    physique: 0,
    perception: 0,
    element: 0,
    barrier: 0,
    healing: 0
  },
  bonus: {
    knowledge: 0,
    craft: 0,
    charm: 0,
    physique: 0,
    perception: 0,
    element: 0,
    barrier: 0,
    healing: 0
  },
  healingStage: 0
};

/* ================= 4. 語系與音訊工具 ================= */
function getLang() {
  return window.ElfinLang && typeof window.ElfinLang.get === "function"
    ? window.ElfinLang.get()
    : "zh";
}

function t(key, lang = getLang()) {
  return window.ElfinLang && typeof window.ElfinLang.t === "function"
    ? window.ElfinLang.t(key, lang)
    : key;
}

function loadAudioSettings() {
  const defaults = { bgmVolume: 0.5, sfxVolume: 0.7 };
  try {
    const saved = localStorage.getItem(AUDIO_SETTINGS_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch (err) {
    return defaults;
  }
}

const audioSettings = loadAudioSettings();

/* ================= 5. 取得畫面元素 ================= */
const talentsBgm = document.getElementById("talentsBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

const roomBgBlur = document.getElementById("roomBgBlur");
const btnBack = document.getElementById("btnBack");
const btnClose = document.getElementById("btnClose");

const basicStatList = document.getElementById("basicStatList");
const magicStatList = document.getElementById("magicStatList");

if (talentsBgm) talentsBgm.volume = audioSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

if (roomBgBlur) {
  roomBgBlur.addEventListener("error", () => {
    roomBgBlur.style.display = "none";
  });
}

/* ================= 6. 數值格式化與渲染（核心驅動函式） ================= */
function createStatRow({ label, baseVal, bonusVal, theme }) {
  const safeBase = Math.max(0, Number(baseVal) || 0);
  const safeBonus = Math.max(0, Number(bonusVal) || 0);
  const total = safeBase + safeBonus;

  const isMaxed = total > STAT_DISPLAY_CAP;
  const displayTotal = isMaxed ? `${STAT_DISPLAY_CAP}+` : String(total);
  const percent = Math.min(100, (total / STAT_DISPLAY_CAP) * 100);

  const bonusHtml = safeBonus > 0
    ? `<span class="stat-bonus">+${safeBonus}</span>`
    : "";

  const li = document.createElement("li");
  li.className = `stat-row theme-${theme}`;
  li.innerHTML = `
    <div class="stat-top">
      <span class="stat-name">${label}</span>
      <div class="stat-numbers">
        <span class="stat-total${isMaxed ? " is-maxed" : ""}">${displayTotal}</span>
        ${bonusHtml}
      </div>
    </div>
    <div class="stat-track" role="progressbar" aria-valuemin="0" aria-valuemax="${STAT_DISPLAY_CAP}" aria-valuenow="${Math.min(total, STAT_DISPLAY_CAP)}">
      <div class="stat-fill" style="width: ${percent}%"></div>
    </div>
  `;
  return li;
}

function renderTalents(talentData = DEFAULT_MOCK_TALENTS, lang = getLang()) {
  const base = { ...DEFAULT_MOCK_TALENTS.base, ...(talentData.base || {}) };
  const bonus = { ...DEFAULT_MOCK_TALENTS.bonus, ...(talentData.bonus || {}) };
  const healingStage = Number(talentData.healingStage ?? DEFAULT_MOCK_TALENTS.healingStage) || 0;

  // 1. 基礎屬性（5 項）
  if (basicStatList) {
    basicStatList.innerHTML = "";
    BASIC_STAT_DEFS.forEach((def) => {
      basicStatList.appendChild(
        createStatRow({
          label: t(def.i18nKey, lang),
          baseVal: base[def.key],
          bonusVal: bonus[def.key],
          theme: def.theme
        })
      );
    });
  }

  // 2. 魔法天賦（元素、結界 ＋ 依解鎖階段決定是否顯示特殊天賦）
  if (magicStatList) {
    magicStatList.innerHTML = "";
    MAGIC_STAT_DEFS.forEach((def) => {
      magicStatList.appendChild(
        createStatRow({
          label: t(def.i18nKey, lang),
          baseVal: base[def.key],
          bonusVal: bonus[def.key],
          theme: def.theme
        })
      );
    });

    // healingStage === 0 時完全不顯示；1 顯示 "?"；2 顯示 "治癒"
    if (healingStage >= 1) {
      const specialLabel = healingStage >= 2
        ? t("statHealing", lang)
        : t("statSpecialUnknown", lang);

      magicStatList.appendChild(
        createStatRow({
          label: specialLabel,
          baseVal: base.healing,
          bonusVal: bonus.healing,
          theme: "special"
        })
      );
    }
  }
}

/* ================= 7. 讀取大廳即時狀態或存檔 ================= */
function loadTalentsData() {
  if (IS_IN_ROOM_IFRAME) {
    try {
      const parentActions = window.parent.RoomActions;
      if (parentActions && typeof parentActions.getState === "function") {
        const rs = parentActions.getState();
        if (rs && rs.talents) {
          return rs.talents;
        }
      }
    } catch (err) {}
  }

  try {
    const saved = JSON.parse(localStorage.getItem(CURRENT_SAVE_KEY) || "null");
    if (saved && saved.talents) {
      return saved.talents;
    }
  } catch (err) {}

  return DEFAULT_MOCK_TALENTS;
}

/* ================= 8. 音效、BGM 與關閉視窗 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function closeTalents() {
  if (IS_IN_ROOM_IFRAME) {
    window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    return;
  }

  if (talentsBgm) {
    try {
      sessionStorage.setItem(BGM_TIME_KEY, String(talentsBgm.currentTime || 0));
    } catch (err) {}
  }
  if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
    window.ElfinTransition.go(ROOM_PAGE_URL);
  } else {
    window.location.href = ROOM_PAGE_URL;
  }
}

function initBgm() {
  if (IS_IN_ROOM_IFRAME || !talentsBgm) return;

  const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
  const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

  const applyTimeAndPlay = () => {
    if (Number.isFinite(savedTime) && savedTime > 0) {
      try {
        talentsBgm.currentTime = savedTime;
      } catch (err) {}
    }
    if (!isManuallyPaused) {
      talentsBgm.play().catch(() => {});
    }
  };

  if (talentsBgm.readyState >= 1) {
    applyTimeAndPlay();
  } else {
    talentsBgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
  }
}

[btnBack, btnClose].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", () => {
    playClickSound();
    setTimeout(closeTalents, 120);
  });
});

/* ================= 9. 對外預留 API（方便測試與未來系統驅動） ================= */
window.ElfinTalents = {
  render: renderTalents
};

/* ================= 10. 初始化 ================= */
document.addEventListener("DOMContentLoaded", () => {
  renderTalents(loadTalentsData());
  initBgm();
});
