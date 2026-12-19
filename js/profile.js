/* ================= 1. 設定常數與環境偵測 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const CURRENT_SAVE_KEY = "elfin_current_save_data";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";
const ROOM_PAGE_URL = "room.html";

const IS_IN_ROOM_IFRAME = window.parent && window.parent !== window;

/* ================= 2. 預留資料對照表（學院、階段、4輪12項任務） ================= */
const ACADEMY_I18N_KEYS = {
  none: "profileAcademyNone",
  element: "profileAcademyElement",
  barrier: "profileAcademyBarrier",
  military: "profileAcademyMilitary"
};

const STAGE_I18N_KEYS = {
  1: "profileStage1",
  2: "profileStage2",
  3: "profileStage3"
};

// 全遊戲 4 輪・12 個基本任務（5–12 歲，每 2 年 / 6 週刷新一次；13–16 歲無強制任務）
const TASK_ROUNDS = {
  1: [
    { id: "r1_enroll", i18nKey: "task_r1_enroll" },
    { id: "r1_uniform", i18nKey: "task_r1_uniform" },
    { id: "r1_schedule", i18nKey: "task_r1_schedule" }
  ],
  2: [
    { id: "r2_allowance", i18nKey: "task_r2_allowance" },
    { id: "r2_use_item", i18nKey: "task_r2_use_item" },
    { id: "r2_exam", i18nKey: "task_r2_exam" }
  ],
  3: [
    { id: "r3_transfer", i18nKey: "task_r3_transfer" },
    { id: "r3_bakery", i18nKey: "task_r3_bakery" },
    { id: "r3_gifts", i18nKey: "task_r3_gifts" }
  ],
  4: [
    { id: "r4_bonds", i18nKey: "task_r4_bonds" },
    { id: "r4_shop10", i18nKey: "task_r4_shop10" },
    { id: "r4_cert", i18nKey: "task_r4_cert" }
  ]
};

/* ================= 3. 初始大廳模擬資料（未來可由存檔系統覆寫驅動） ================= */
const DEFAULT_MOCK_PROFILE = {
  playerName: "",                                 // 空白時顯示預設名稱
  age: 5,                                         // 5 歲
  stage: 1,                                       // 第一階段
  academyId: "none",                              // 未入學 ("none" | "element" | "barrier" | "military")
  weekInStage: 0,                                 // 第 0 / 12 週
  outfitPath: "assets/images/room/5y/outfit1.png",// 與大廳衣櫥同步的立繪路徑
  taskRound: 1,                                   // 1~4（13歲起為 null 或 age >= 13）
  completedTaskIds: []                            // 已完成的任務 id 陣列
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
const profileBgm = document.getElementById("profileBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

const roomBgBlur = document.getElementById("roomBgBlur");
const btnBack = document.getElementById("btnBack");
const btnClose = document.getElementById("btnClose");

const portraitImg = document.getElementById("portraitImg");
const portraitPlaceholder = document.getElementById("portraitPlaceholder");
const profileFullName = document.getElementById("profileFullName");

const ageBadge = document.getElementById("ageBadge");
const stageBadge = document.getElementById("stageBadge");
const academyLabel = document.getElementById("academyLabel");
const academyValue = document.getElementById("academyValue");
const weekText = document.getElementById("weekText");
const weekProgressBar = document.getElementById("weekProgressBar");
const weekProgressFill = document.getElementById("weekProgressFill");
const tasksLabel = document.getElementById("tasksLabel");
const taskList = document.getElementById("taskList");
const freeStageNote = document.getElementById("freeStageNote");

if (profileBgm) profileBgm.volume = audioSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

/* ================= 6. 圖片防破圖保護 ================= */
if (roomBgBlur) {
  roomBgBlur.addEventListener("error", () => {
    roomBgBlur.style.display = "none";
  });
}

if (portraitImg) {
  portraitImg.addEventListener("error", () => {
    portraitImg.hidden = true;
    if (portraitPlaceholder) portraitPlaceholder.hidden = false;
  });
  portraitImg.addEventListener("load", () => {
    portraitImg.hidden = false;
    if (portraitPlaceholder) portraitPlaceholder.hidden = true;
  });
}

/* ================= 7. 渲染玩家資料（核心驅動函式） ================= */
function formatFullName(rawName, lang) {
  const cleanName = (rawName || "").trim();
  const displayName = cleanName || t("profileDefaultName", lang);
  const surname = t("profileSurname", lang);
  return lang === "zh" ? `${displayName} · ${surname}` : `${displayName} ${surname}`;
}

function resolveTaskRound(profile) {
  if (profile.age >= 13 || profile.stage >= 3) return null;
  if (profile.taskRound && TASK_ROUNDS[profile.taskRound]) return profile.taskRound;
  if (profile.age <= 6) return 1;
  if (profile.age <= 8) return 2;
  if (profile.age <= 10) return 3;
  return 4;
}

function renderProfile(profileData = DEFAULT_MOCK_PROFILE, lang = getLang()) {
  const data = { ...DEFAULT_MOCK_PROFILE, ...profileData };

  // 1. 立繪（與大廳衣櫥同步）
  if (portraitImg && data.outfitPath) {
    portraitImg.src = data.outfitPath;
  }

  // 2. 玩家全名（自動附加 羅溫 / Rowan）
  if (profileFullName) {
    profileFullName.textContent = formatFullName(data.playerName, lang);
  }

  // 3. 年齡與階段
  if (ageBadge) {
    ageBadge.textContent = t("profileAgeFormat", lang).replace("{age}", String(data.age));
  }
  if (stageBadge) {
    const stageKey = STAGE_I18N_KEYS[data.stage] || STAGE_I18N_KEYS[1];
    stageBadge.textContent = t(stageKey, lang);
  }

  // 4. 學院狀態（未入學 / 三校全名）
  if (academyLabel) academyLabel.textContent = t("profileAcademyLabel", lang);
  if (academyValue) {
    const acadKey = ACADEMY_I18N_KEYS[data.academyId] || ACADEMY_I18N_KEYS.none;
    academyValue.textContent = t(acadKey, lang);
    academyValue.classList.toggle("is-unenrolled", data.academyId === "none");
  }

  // 5. 階段 12 週進度條
  const clampedWeek = Math.max(0, Math.min(12, Number(data.weekInStage) || 0));
  const percent = (clampedWeek / 12) * 100;
  if (weekText) {
    weekText.textContent = t("profileWeekFormat", lang).replace("{week}", String(clampedWeek));
  }
  if (weekProgressBar) weekProgressBar.setAttribute("aria-valuenow", String(clampedWeek));
  if (weekProgressFill) weekProgressFill.style.width = `${percent}%`;

  // 6. 當輪基本任務（5–12 歲顯示 3 項；13 歲起顯示自由培育期）
  if (tasksLabel) tasksLabel.textContent = t("profileTasksLabel", lang);
  const roundNum = resolveTaskRound(data);
  const doneSet = new Set(data.completedTaskIds || []);

  if (taskList && freeStageNote) {
    taskList.innerHTML = "";

    if (!roundNum) {
      taskList.hidden = true;
      freeStageNote.hidden = false;
      freeStageNote.textContent = t("profileFreeStageNote", lang);
    } else {
      taskList.hidden = false;
      freeStageNote.hidden = true;
      const tasks = TASK_ROUNDS[roundNum] || [];

      tasks.forEach((task) => {
        const isDone = doneSet.has(task.id);
        const li = document.createElement("li");
        li.className = `task-item${isDone ? " is-done" : ""}`;
        li.dataset.taskId = task.id;
        li.innerHTML = `
          <span class="task-box" aria-hidden="true"></span>
          <span class="task-text">${t(task.i18nKey, lang)}</span>
        `;
        taskList.appendChild(li);
      });
    }
  }
}

/* ================= 8. 讀取大廳即時狀態或存檔 ================= */
function loadProfileData() {
  const merged = { ...DEFAULT_MOCK_PROFILE };

  // 優先讀取大廳（父視窗）即時狀態，確保衣櫥剛換裝也能立刻同步
  if (IS_IN_ROOM_IFRAME) {
    try {
      const parentActions = window.parent.RoomActions;
      if (parentActions && typeof parentActions.getState === "function") {
        const rs = parentActions.getState();
        if (rs) {
          if (rs.hasCustomName && rs.name) merged.playerName = rs.name;
          if (rs.outfitPath) merged.outfitPath = rs.outfitPath;
          if (typeof rs.age === "number") merged.age = rs.age;
          if (typeof rs.stage === "number") merged.stage = rs.stage;
          if (rs.academyId) merged.academyId = rs.academyId;
          if (typeof rs.weekInStage === "number") merged.weekInStage = rs.weekInStage;
          if (Array.isArray(rs.completedTaskIds)) merged.completedTaskIds = rs.completedTaskIds;
          return merged;
        }
      }
    } catch (err) {}
  }

  // 次之讀取 currentSave
  try {
    const saved = JSON.parse(localStorage.getItem(CURRENT_SAVE_KEY) || "null");
    if (saved) {
      if (saved.name) merged.playerName = saved.name;
      if (saved.outfitPath) merged.outfitPath = saved.outfitPath;
      if (typeof saved.age === "number") merged.age = saved.age;
      if (typeof saved.stage === "number") merged.stage = saved.stage;
      if (saved.academyId) merged.academyId = saved.academyId;
      if (typeof saved.weekInStage === "number") merged.weekInStage = saved.weekInStage;
      if (Array.isArray(saved.completedTaskIds)) merged.completedTaskIds = saved.completedTaskIds;
    }
  } catch (err) {}

  return merged;
}

/* ================= 9. 音效、BGM 接續與關閉視窗 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function closeProfile() {
  if (IS_IN_ROOM_IFRAME) {
    window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    return;
  }

  if (profileBgm) {
    try {
      sessionStorage.setItem(BGM_TIME_KEY, String(profileBgm.currentTime || 0));
    } catch (err) {}
  }
  if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
    window.ElfinTransition.go(ROOM_PAGE_URL);
  } else {
    window.location.href = ROOM_PAGE_URL;
  }
}

function initBgm() {
  // 在 room.html 的 iframe 中開啟時，由大廳負責播放 BGM，避免雙重疊音
  if (IS_IN_ROOM_IFRAME || !profileBgm) return;

  const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
  const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

  const applyTimeAndPlay = () => {
    if (Number.isFinite(savedTime) && savedTime > 0) {
      try {
        profileBgm.currentTime = savedTime;
      } catch (err) {}
    }
    if (!isManuallyPaused) {
      profileBgm.play().catch(() => {});
    }
  };

  if (profileBgm.readyState >= 1) {
    applyTimeAndPlay();
  } else {
    profileBgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
  }
}

[btnBack, btnClose].forEach((btn) => {
  if (!btn) return;
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", () => {
    playClickSound();
    setTimeout(closeProfile, 120);
  });
});

/* ================= 10. 對外預留 API ================= */
window.ElfinProfile = {
  render: renderProfile,
  TASK_ROUNDS
};

/* ================= 11. 初始化 ================= */
document.addEventListener("DOMContentLoaded", () => {
  renderProfile(loadProfileData());
  initBgm();
});
