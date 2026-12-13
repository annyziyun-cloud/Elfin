/* ================= 1. 獨立音量設定與跨頁 BGM 狀態 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const BGM_TIME_KEY = "bgmTime";
const BGM_PAUSED_KEY = "bgmPaused";

function loadAudioSettings() {
  const defaults = { bgmVolume: 0.5, sfxVolume: 0.7 };
  try {
    const saved = localStorage.getItem(AUDIO_SETTINGS_KEY);
    return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
  } catch (err) {
    console.warn("讀取音量設定失敗，使用預設值");
    return defaults;
  }
}

const audioSettings = loadAudioSettings();

/* ================= 2. 取得畫面元素 ================= */
const titleBgm = document.getElementById("titleBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");

const menuButtons = document.querySelectorAll(".menu-btn");
const iconButtons = document.querySelectorAll(".icon-btn");

const startModal = document.getElementById("startModal");
const btnConfirmStart = document.getElementById("btnConfirmStart");
const btnCancelStart = document.getElementById("btnCancelStart");

const savesModal = document.getElementById("savesModal");
const btnCloseSaves = document.getElementById("btnCloseSaves");
const savesList = document.getElementById("savesList");
const savesFullNotice = document.getElementById("savesFullNotice");

if (titleBgm) titleBgm.volume = audioSettings.bgmVolume;
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

/* ================= 3. 共用音效與跳轉工具 ================= */
function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function saveBgmState() {
  if (!titleBgm) return;
  try {
    sessionStorage.setItem(BGM_TIME_KEY, String(titleBgm.currentTime || 0));
  } catch (err) {}
}

function goToPage(url) {
  saveBgmState();
  if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
    window.ElfinTransition.go(url);
  } else {
    window.location.href = url;
  }
}

function t(key) {
  return window.ElfinLang ? window.ElfinLang.t(key) : key;
}

/* ================= 4. BGM 開關同步與接續播放 ================= */
function syncBgmUI() {
  if (!titleBgm || !bgmToggleBtn || !bgmIcon || !bgmLabel) return;
  const isPlaying = !titleBgm.paused && !titleBgm.ended;
  bgmIcon.textContent = isPlaying ? "♪" : "✕";
  bgmLabel.textContent = isPlaying ? "BGM: ON" : "BGM: OFF";
  bgmToggleBtn.setAttribute("aria-pressed", String(isPlaying));
  bgmToggleBtn.classList.toggle("is-muted", !isPlaying);
}

if (titleBgm) {
  titleBgm.addEventListener("play", syncBgmUI);
  titleBgm.addEventListener("pause", syncBgmUI);
}

if (bgmToggleBtn && titleBgm) {
  bgmToggleBtn.addEventListener("click", () => {
    playClickSound();
    if (titleBgm.paused) {
      sessionStorage.setItem(BGM_PAUSED_KEY, "false");
      titleBgm.play().catch(() => syncBgmUI());
    } else {
      sessionStorage.setItem(BGM_PAUSED_KEY, "true");
      titleBgm.pause();
    }
  });
}

function initBgm() {
  syncBgmUI();
  if (!titleBgm) return;

  const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
  const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

  const applyTimeAndPlay = () => {
    if (Number.isFinite(savedTime) && savedTime > 0) {
      try {
        titleBgm.currentTime = savedTime;
      } catch (err) {}
    }
    if (!isManuallyPaused) {
      titleBgm.play().catch(() => syncBgmUI());
    }
  };

  if (titleBgm.readyState >= 1) {
    applyTimeAndPlay();
  } else {
    titleBgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
  }
}

/* ================= 5. 開始新遊戲確認視窗 ================= */
function openStartModal() {
  if (!startModal) return;
  startModal.classList.add("is-open");
  startModal.setAttribute("aria-hidden", "false");
}

function closeStartModal() {
  if (!startModal) return;
  startModal.classList.remove("is-open");
  startModal.setAttribute("aria-hidden", "true");
}

[btnCancelStart, btnConfirmStart].forEach((btn) => {
  if (btn) btn.addEventListener("mouseenter", playHoverSound);
});

if (btnCancelStart) {
  btnCancelStart.addEventListener("click", () => {
    playClickSound();
    closeStartModal();
  });
}

if (startModal) {
  startModal.addEventListener("click", (e) => {
    if (e.target === startModal) closeStartModal();
  });
}

if (btnConfirmStart) {
  btnConfirmStart.addEventListener("click", () => {
    playClickSound();
    closeStartModal();

    if (window.ElfinSaves && window.ElfinSaves.isFull()) {
      openSavesModal({ showFullNotice: true });
      return;
    }

    if (window.ElfinSaves) {
      const emptyIndex = window.ElfinSaves.getFirstEmpty();
      window.ElfinSaves.setActiveSlot(emptyIndex);
    }

    // 標記為新遊戲，進入 game.html 時自動播放序章影片
    try {
      sessionStorage.setItem("elfin_play_prologue", "true");
    } catch (err) {}

    goToPage("game.html");
  });
}

/* ================= 6. 存檔管理懸浮視窗（Saves Modal） ================= */
const TRASH_ICON_SVG = `
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
    <path d="M10 11v6"></path>
    <path d="M14 11v6"></path>
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
  </svg>
`;

let confirmingDeleteIndex = null;

function renderSaveSlots() {
  if (!savesList || !window.ElfinSaves) return;
  const slots = window.ElfinSaves.getAll();
  savesList.innerHTML = "";

  slots.forEach((slot, index) => {
    const card = document.createElement("div");

    if (!slot) {
      card.className = "save-slot is-empty";
      card.innerHTML = `<span class="save-empty-text">${t("savesEmpty")}</span>`;
      savesList.appendChild(card);
      return;
    }

    card.className = "save-slot";
    const ageDisplay = `${t("savesAgePrefix")}${slot.age}${t("savesAgeSuffix")}`;

    const infoHtml = `
      <div class="save-info">
        <div class="save-main-text">${ageDisplay}・${slot.name}</div>
        <div class="save-time-text">${slot.savedAt}</div>
      </div>
    `;

    const isConfirming = confirmingDeleteIndex === index;
    const actionsHtml = isConfirming
      ? `
        <div class="save-actions">
          <span class="save-confirm-label">${t("savesDeleteConfirm")}</span>
          <button type="button" class="save-btn-confirm-del" data-action="confirm-delete" data-index="${index}">${t("savesYes")}</button>
          <button type="button" class="save-btn-cancel-del" data-action="cancel-delete" data-index="${index}">${t("savesCancel")}</button>
        </div>
      `
      : `
        <div class="save-actions">
          <button type="button" class="save-btn-load" data-action="load" data-index="${index}">${t("savesLoad")}</button>
          <button type="button" class="save-btn-trash" data-action="ask-delete" data-index="${index}" aria-label="Delete">
            ${TRASH_ICON_SVG}
          </button>
        </div>
      `;

    card.innerHTML = infoHtml + actionsHtml;
    savesList.appendChild(card);
  });
}

function openSavesModal({ showFullNotice = false } = {}) {
  if (!savesModal) return;
  confirmingDeleteIndex = null;
  if (savesFullNotice) {
    savesFullNotice.hidden = !showFullNotice;
  }
  renderSaveSlots();
  savesModal.classList.add("is-open");
  savesModal.setAttribute("aria-hidden", "false");
}

function closeSavesModal() {
  if (!savesModal) return;
  confirmingDeleteIndex = null;
  savesModal.classList.remove("is-open");
  savesModal.setAttribute("aria-hidden", "true");
}

if (btnCloseSaves) {
  btnCloseSaves.addEventListener("mouseenter", playHoverSound);
  btnCloseSaves.addEventListener("click", () => {
    playClickSound();
    closeSavesModal();
  });
}

if (savesModal) {
  savesModal.addEventListener("click", (e) => {
    if (e.target === savesModal) closeSavesModal();
  });
}

if (savesList) {
  savesList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn || !window.ElfinSaves) return;

    const action = btn.dataset.action;
    const index = Number(btn.dataset.index);
    playClickSound();

    if (action === "load") {
      const slots = window.ElfinSaves.getAll();
      const target = slots[index];
      if (!target) return;
      window.ElfinSaves.setActiveSlot(index);
      closeSavesModal();
      // 之後接上 game.html 時打開下面這行即可跳轉：
      // goToPage(target.targetPage || "game.html");
      console.log("準備讀取存檔：", index, target);
    } else if (action === "ask-delete") {
      confirmingDeleteIndex = index;
      renderSaveSlots();
    } else if (action === "cancel-delete") {
      confirmingDeleteIndex = null;
      renderSaveSlots();
    } else if (action === "confirm-delete") {
      window.ElfinSaves.remove(index);
      confirmingDeleteIndex = null;
      if (savesFullNotice && !window.ElfinSaves.isFull()) {
        savesFullNotice.hidden = true;
      }
      renderSaveSlots();
    }
  });
}

/* ================= 7. 主選單與右下角圖標互動 ================= */
menuButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);

  btn.addEventListener("click", () => {
    playClickSound();
    btn.classList.add("is-unlocking");

    setTimeout(() => {
      btn.classList.remove("is-unlocking");

      if (btn.id === "btnStart") {
        openStartModal();
      } else if (btn.id === "btnSettings") {
        goToPage("settings.html");
      } else if (btn.id === "btnSaves") {
        openSavesModal();
      }
    }, 220);
  });
});

iconButtons.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", playClickSound);
});

/* ================= 8. 初始化 ================= */
initBgm();
