(() => {
/* ================= 1. 語言與音訊設定讀取 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const BGM_PAUSED_KEY = "bgmPaused";
const MAX_SAVE_SLOTS = 4;

function getRoomLang() {
  if (window.ElfinLang && typeof window.ElfinLang.get === "function") {
    return window.ElfinLang.get();
  }
  try {
    const saved = localStorage.getItem("elfin_game_settings_v1");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.textLang === "zh" || parsed.textLang === "en") {
        return parsed.textLang;
      }
    }
  } catch (err) {}
  return "en";
}

function tRoom(key) {
  const lang = getRoomLang();
  if (window.ElfinLang && typeof window.ElfinLang.t === "function") {
    return window.ElfinLang.t(key, lang);
  }
  return key;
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

/* ================= 2. 取得畫面元素 ================= */
const roomCharaImg = document.getElementById("roomCharaImg");
const roomDateText = document.getElementById("roomDateText");
const roomGoldText = document.getElementById("roomGoldText");
const roomStaminaText = document.getElementById("roomStaminaText");
const roomPlayerName = document.getElementById("roomPlayerName");
const roomPlayerAgeWeek = document.getElementById("roomPlayerAgeWeek");

const leftPanelWrap = document.getElementById("leftPanelWrap");
const btnToggleLeftPanel = document.getElementById("btnToggleLeftPanel");
const rightDrawerNav = document.getElementById("rightDrawerNav");
const rightDrawerBtns = Array.from(document.querySelectorAll(".right-drawer-btn"));
const mailUnreadDot = document.getElementById("mailUnreadDot");

const btnRoomSettings = document.getElementById("btnRoomSettings");
const btnRoomSaves = document.getElementById("btnRoomSaves");

const roomToast = document.getElementById("roomToast");
const roomSaveModal = document.getElementById("roomSaveModal");
const saveModalTitle = document.getElementById("saveModalTitle");
const saveModalDesc = document.getElementById("saveModalDesc");
const overwriteSlotsList = document.getElementById("overwriteSlotsList");
const saveModalActions = document.getElementById("saveModalActions");
const btnSaveModalBack = document.getElementById("btnSaveModalBack");
const btnSaveModalConfirm = document.getElementById("btnSaveModalConfirm");

const roomLoadingOverlay = document.getElementById("roomLoadingOverlay");
const loadingBarFill = document.getElementById("loadingBarFill");
const loadingPercent = document.getElementById("loadingPercent");

const roomBgm = document.getElementById("roomBgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

/* ================= 3. 預設大廳狀態（排版確認階段：數值皆先預設 0） ================= */
const roomState = {
  name: "",
  age: 5,
  week: 1,
  dateText: "1/4",
  gold: 0,
  stamina: 0,
  chapter: 2,
  targetPage: "room.html",
  outfitPath: "assets/images/room/5y/outfit1.png",
  hasUnreadMail: true
};

// 可用造型路徑清單（預留給未來衣櫃切換）
const OUTFITS_5Y = {
  outfit1: "assets/images/room/5y/outfit1.png",
  outfit2: "assets/images/room/5y/outfit2.png"
};

function hydrateInitialState() {
  // 若已有進行中紀錄，帶入角色名字（數值於目前排版階段維持預設 0）
  try {
    const activeData = JSON.parse(localStorage.getItem("elfin_current_save_data") || "null");
    if (activeData && activeData.name) {
      roomState.name = activeData.name;
    }
  } catch (err) {}

  if (!roomState.name) {
    roomState.name = tRoom("roomDefaultName");
  }
}

function renderRoomHUD() {
  roomDateText.textContent = roomState.dateText;
  roomGoldText.textContent = String(roomState.gold);
  roomStaminaText.textContent = String(roomState.stamina);
  roomPlayerName.textContent = roomState.name;

  const ageWeekText = tRoom("roomAgeWeekFormat")
    .replace("{age}", String(roomState.age))
    .replace("{week}", String(roomState.week));
  roomPlayerAgeWeek.textContent = `(${ageWeekText})`;

  if (roomCharaImg.getAttribute("src") !== roomState.outfitPath) {
    roomCharaImg.src = roomState.outfitPath;
  }

  mailUnreadDot.hidden = !roomState.hasUnreadMail;
}

/* ================= 4. 音效與背景音樂（依 Settings 設定自動套用） ================= */
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

function initRoomBgm() {
  if (!roomBgm) return;
  const isBgmOn = sessionStorage.getItem(BGM_PAUSED_KEY) !== "true";
  roomBgm.volume = audioSettings.bgmVolume;
  roomBgm.muted = !isBgmOn;

  if (!isBgmOn || audioSettings.bgmVolume <= 0) return;

  const playPromise = roomBgm.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      // 若瀏覽器阻擋自動播放，於玩家首次點擊頁面時恢復播放
      const unlockBgm = () => {
        if (sessionStorage.getItem(BGM_PAUSED_KEY) !== "true" && roomBgm.paused) {
          roomBgm.play().catch(() => {});
        }
        document.removeEventListener("pointerdown", unlockBgm);
      };
      document.addEventListener("pointerdown", unlockBgm, { once: true });
    });
  }
}

/* ================= 5. 純代碼文字 Loading 過場 ================= */
function runLoadingTransition() {
  let progress = 0;
  const timer = setInterval(() => {
    progress = Math.min(100, progress + Math.floor(14 + Math.random() * 18));
    loadingBarFill.style.width = `${progress}%`;
    loadingPercent.textContent = `${progress}%`;

    if (progress >= 100) {
      clearInterval(timer);
      setTimeout(() => {
        roomLoadingOverlay.classList.add("is-fading-out");
        setTimeout(() => {
          roomLoadingOverlay.hidden = true;
        }, 600);
      }, 220);
    }
  }, 110);
}

/* ================= 6. Toast 提示工具 ================= */
let toastTimer = null;
function showToast(message) {
  roomToast.textContent = message;
  roomToast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    roomToast.hidden = true;
  }, 2000);
}

function navigateToPage(url) {
  if (typeof goToPage === "function") {
    goToPage(url);
  } else {
    window.location.href = url;
  }
}

/* ================= 7. 左右選單收合與互動 ================= */
// 左側面板收合／展開
btnToggleLeftPanel.addEventListener("mouseenter", playHoverSound);
btnToggleLeftPanel.addEventListener("click", () => {
  playClickSound();
  const collapsed = leftPanelWrap.classList.toggle("is-collapsed");
  btnToggleLeftPanel.setAttribute("aria-expanded", String(!collapsed));

  const titleKey = collapsed ? "roomToggleLeftExpand" : "roomToggleLeftCollapse";
  const label = tRoom(titleKey);
  btnToggleLeftPanel.setAttribute("title", label);
  btnToggleLeftPanel.setAttribute("aria-label", label);
});

// 右側抽屜：預設收起，點擊第一次拉出標籤，再點一次觸發預留功能
function collapseAllRightDrawers(exceptBtn = null) {
  rightDrawerBtns.forEach((btn) => {
    if (btn !== exceptBtn) {
      btn.classList.remove("is-expanded");
      btn.setAttribute("aria-expanded", "false");
    }
  });
}

rightDrawerBtns.forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    playClickSound();

    const isAlreadyOpen = btn.classList.contains("is-expanded");
    if (!isAlreadyOpen) {
      collapseAllRightDrawers(btn);
      btn.classList.add("is-expanded");
      btn.setAttribute("aria-expanded", "true");
      return;
    }

    const action = btn.dataset.action;
    if (action && typeof RoomActions[action] === "function") {
      RoomActions[action]();
    }
  });
});

// 點擊畫面空白處時，將右側抽屜收合回預設狀態
document.addEventListener("click", (e) => {
  if (!rightDrawerNav.contains(e.target)) {
    collapseAllRightDrawers();
  }
});

/* ================= 8. 各按鈕音效與預留跳轉接口（未來模組直接掛載這裡） ================= */
const RoomActions = {
  status() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnStatus")));
  },
  talents() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnTalents")));
  },
  friends() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnFriends")));
  },
  bag() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomIconBag")));
  },
  allowance() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomIconPiggy")));
  },
  wardrobe() {
    // 預留衣櫃接口：未來可開啟換裝視窗切換 OUTFITS_5Y.outfit1 / outfit2
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomIconWardrobe")));
  },
  schedule() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnSchedule")));
  },
  diary() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnDiary")));
  },
  mailbox() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnMailbox")));
  },
  outing() {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom("roomBtnOuting")));
  },
  settings() {
    try {
      sessionStorage.setItem("elfin_settings_return", "room.html");
    } catch (err) {}
    navigateToPage("settings.html");
  },
  // 供未來模組直接呼叫的工具函式
  setOutfit(outfitKey) {
    if (OUTFITS_5Y[outfitKey]) {
      roomState.outfitPath = OUTFITS_5Y[outfitKey];
      renderRoomHUD();
    }
  },
  setUnreadMail(hasUnread) {
    roomState.hasUnreadMail = Boolean(hasUnread);
    renderRoomHUD();
  }
};

window.RoomActions = RoomActions;

// 綁定左側文字與圖示按鈕
document.querySelectorAll(".left-menu-btn, .left-icon-btn").forEach((btn) => {
  btn.addEventListener("mouseenter", playHoverSound);
  btn.addEventListener("click", () => {
    playClickSound();
    const action = btn.dataset.action;
    if (action && typeof RoomActions[action] === "function") {
      RoomActions[action]();
    }
  });
});

// 綁定右下角設定齒輪
btnRoomSettings.addEventListener("mouseenter", playHoverSound);
btnRoomSettings.addEventListener("click", () => {
  playClickSound();
  RoomActions.settings();
});

/* ================= 9. 右下角 Saves：確認存檔 → 檢查空格 → 滿格覆蓋選擇 ================= */
const FALLBACK_SLOTS_KEY = "elfin_save_slots_v1";
let saveModalStep = "confirm"; // confirm | full | select

function detectSaveStorageKey() {
  const candidates = ["elfin_saves_v1", "elfin_save_slots_v1", "elfin_saves", "elfinSaves"];
  for (const key of candidates) {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return key;
      } catch (err) {}
    }
  }
  return FALLBACK_SLOTS_KEY;
}

function readSaveSlots() {
  if (window.ElfinSaves) {
    if (typeof window.ElfinSaves.getSlots === "function") return window.ElfinSaves.getSlots();
    if (typeof window.ElfinSaves.getAll === "function") return window.ElfinSaves.getAll();
    if (typeof window.ElfinSaves.loadAll === "function") return window.ElfinSaves.loadAll();
  }

  const key = detectSaveStorageKey();
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || "null");
    if (Array.isArray(parsed)) {
      const normalized = Array.from({ length: MAX_SAVE_SLOTS }, (_, i) => parsed[i] || null);
      return normalized;
    }
  } catch (err) {}

  return Array(MAX_SAVE_SLOTS).fill(null);
}

function writeSaveToSlot(slotIndex) {
  const payload = {
    ...roomState,
    updatedAt: Date.now()
  };

  localStorage.setItem("elfin_current_save_data", JSON.stringify(payload));

  if (window.ElfinSaves) {
    if (typeof window.ElfinSaves.saveToSlot === "function") {
      window.ElfinSaves.saveToSlot(slotIndex, payload);
      return;
    }
    if (typeof window.ElfinSaves.saveSlot === "function") {
      window.ElfinSaves.saveSlot(slotIndex, payload);
      return;
    }
  }

  const key = detectSaveStorageKey();
  const slots = readSaveSlots();
  slots[slotIndex] = payload;
  localStorage.setItem(key, JSON.stringify(slots));
}

function openSaveModalStep(step) {
  saveModalStep = step;
  overwriteSlotsList.innerHTML = "";
  overwriteSlotsList.hidden = true;
  btnSaveModalConfirm.hidden = false;

  if (step === "confirm") {
    saveModalTitle.textContent = tRoom("roomSaveConfirmTitle");
    saveModalDesc.textContent = tRoom("roomSaveConfirmDesc");
  } else if (step === "full") {
    saveModalTitle.textContent = tRoom("roomSaveFullTitle");
    saveModalDesc.textContent = tRoom("roomSaveFullDesc");
  } else if (step === "select") {
    saveModalTitle.textContent = tRoom("roomSaveSelectTitle");
    saveModalDesc.textContent = "";
    btnSaveModalConfirm.hidden = true;
    overwriteSlotsList.hidden = false;

    const slots = readSaveSlots();
    slots.forEach((slotData, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "overwrite-slot-btn";

      const slotTitle = `${tRoom("roomSaveSlotPrefix")}${idx + 1}`;
      const slotName = slotData?.name || tRoom("savesEmpty");
      const slotTime = slotData?.updatedAt
        ? new Date(slotData.updatedAt).toLocaleString(getRoomLang() === "zh" ? "zh-TW" : "en-US", {
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
          })
        : "";

      btn.innerHTML = `
        <span>${slotTitle} · ${slotName}</span>
        <span class="overwrite-slot-meta">${slotTime}</span>
      `;

      btn.addEventListener("mouseenter", playHoverSound);
      btn.addEventListener("click", () => {
        playClickSound();
        writeSaveToSlot(idx);
        closeSaveModal();
        showToast(tRoom("roomSaveSuccess"));
      });

      overwriteSlotsList.appendChild(btn);
    });
  }

  roomSaveModal.hidden = false;
}

function closeSaveModal() {
  roomSaveModal.hidden = true;
}

btnRoomSaves.addEventListener("mouseenter", playHoverSound);
btnRoomSaves.addEventListener("click", () => {
  playClickSound();
  openSaveModalStep("confirm");
});

btnSaveModalBack.addEventListener("mouseenter", playHoverSound);
btnSaveModalBack.addEventListener("click", () => {
  playClickSound();
  if (saveModalStep === "select") {
    openSaveModalStep("full");
  } else {
    closeSaveModal();
  }
});

btnSaveModalConfirm.addEventListener("mouseenter", playHoverSound);
btnSaveModalConfirm.addEventListener("click", () => {
  playClickSound();

  if (saveModalStep === "confirm") {
    const slots = readSaveSlots();
    const emptyIdx = slots.findIndex((item) => !item);

    if (emptyIdx !== -1) {
      writeSaveToSlot(emptyIdx);
      closeSaveModal();
      showToast(tRoom("roomSaveSuccess"));
    } else {
      openSaveModalStep("full");
    }
  } else if (saveModalStep === "full") {
    openSaveModalStep("select");
  }
});

/* ================= 10. 啟動初始化 ================= */
document.addEventListener("DOMContentLoaded", () => {
  if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
    window.ElfinLang.apply();
  }
  hydrateInitialState();
  renderRoomHUD();
  initRoomBgm();
  runLoadingTransition();
});
})();
