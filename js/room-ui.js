(() => {
  /* ================= 1. 語言與音訊設定讀取 ================= */
  const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
  const LANG_SETTINGS_KEY = "elfin_game_settings_v1";
  const BGM_PAUSED_KEY = "bgmPaused";
  const MAX_SAVE_SLOTS = 4;

  function getRoomLang() {
    if (window.ElfinLang && typeof window.ElfinLang.get === "function") {
      return window.ElfinLang.get();
    }
    try {
      const saved = localStorage.getItem(LANG_SETTINGS_KEY);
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
  const btnSaveModalBack = document.getElementById("btnSaveModalBack");
  const btnSaveModalConfirm = document.getElementById("btnSaveModalConfirm");

  const roomSettingsModal = document.getElementById("roomSettingsModal");
  const btnCloseSettingsModal = document.getElementById("btnCloseSettingsModal");
  const btnToggleRoomBgm = document.getElementById("btnToggleRoomBgm");
  const roomBgmStatusText = document.getElementById("roomBgmStatusText");
  const langOptionBtns = Array.from(document.querySelectorAll(".lang-option-btn"));

  const roomLoadingOverlay = document.getElementById("roomLoadingOverlay");
  const loadingBounceWord = document.getElementById("loadingBounceWord");
  const loadingBarFill = document.getElementById("loadingBarFill");
  const loadingPercent = document.getElementById("loadingPercent");
  const loadingBottomTip = document.getElementById("loadingBottomTip");

  const roomBgm = document.getElementById("roomBgm");
  const sfxHover = document.getElementById("sfxHover");
  const sfxClick = document.getElementById("sfxClick");

  /* ================= 3. 預設大廳狀態（優先帶入第一章玩家名稱，數值預設 0） ================= */
  const roomState = {
    name: "",
    hasCustomName: false,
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

  const OUTFITS_5Y = {
    outfit1: "assets/images/room/5y/outfit1.png",
    outfit2: "assets/images/room/5y/outfit2.png"
  };

  function resolveSavedPlayerName() {
    // 1. 優先讀取第一章寫入的進行中存檔資料
    try {
      const activeData = JSON.parse(localStorage.getItem("elfin_current_save_data") || "null");
      if (activeData && typeof activeData.name === "string" && activeData.name.trim()) {
        return activeData.name.trim();
      }
    } catch (err) {}

    // 2. 其次檢查 ElfinSaves 目前啟用的存檔槽
    try {
      if (window.ElfinSaves && typeof window.ElfinSaves.getActiveSlot === "function") {
        const activeIdx = window.ElfinSaves.getActiveSlot();
        const slots = readSaveSlots();
        const slotName = slots[activeIdx]?.name;
        if (typeof slotName === "string" && slotName.trim()) {
          return slotName.trim();
        }
      }
    } catch (err) {}

    return "";
  }

  function hydrateInitialState() {
    const savedName = resolveSavedPlayerName();
    if (savedName) {
      roomState.name = savedName;
      roomState.hasCustomName = true;
    } else {
      roomState.name = tRoom("roomDefaultName");
      roomState.hasCustomName = false;
    }
  }

  function renderRoomHUD() {
    roomDateText.textContent = roomState.dateText;
    roomGoldText.textContent = String(roomState.gold);
    roomStaminaText.textContent = String(roomState.stamina);
    roomPlayerName.textContent = roomState.hasCustomName ? roomState.name : tRoom("roomDefaultName");

    const ageWeekText = tRoom("roomAgeWeekFormat")
      .replace("{age}", String(roomState.age))
      .replace("{week}", String(roomState.week));
    roomPlayerAgeWeek.textContent = `(${ageWeekText})`;

    if (roomCharaImg.getAttribute("src") !== roomState.outfitPath) {
      roomCharaImg.src = roomState.outfitPath;
    }

    mailUnreadDot.hidden = !roomState.hasUnreadMail;

    // 同步左側收合拉柄提示語系
    const collapsed = leftPanelWrap.classList.contains("is-collapsed");
    const toggleLabel = tRoom(collapsed ? "roomToggleLeftExpand" : "roomToggleLeftCollapse");
    btnToggleLeftPanel.setAttribute("title", toggleLabel);
    btnToggleLeftPanel.setAttribute("aria-label", toggleLabel);
  }

  /* ================= 4. 音效與背景音樂 ================= */
  if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
  if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

  function playSfx(audioEl) {
    if (!audioEl || audioSettings.sfxVolume <= 0) return;
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {});
  }

  const playHoverSound = () => playSfx(sfxHover);
  const playClickSound = () => playSfx(sfxClick);

  let isBgmOn = sessionStorage.getItem(BGM_PAUSED_KEY) !== "true";

  function syncRoomBgm() {
    if (roomBgm) {
      roomBgm.volume = audioSettings.bgmVolume;
      roomBgm.muted = !isBgmOn;
      if (isBgmOn && audioSettings.bgmVolume > 0 && roomBgm.paused) {
        roomBgm.play().catch(() => {
          const unlockBgm = () => {
            if (isBgmOn && roomBgm.paused) {
              roomBgm.play().catch(() => {});
            }
            document.removeEventListener("pointerdown", unlockBgm);
          };
          document.addEventListener("pointerdown", unlockBgm, { once: true });
        });
      } else if (!isBgmOn && !roomBgm.paused) {
        roomBgm.pause();
      }
    }

    // 同步設定小視窗裡的 BGM 按鈕顯示
    roomBgmStatusText.textContent = isBgmOn ? tRoom("roomBgmOn") : tRoom("roomBgmOff");
    btnToggleRoomBgm.classList.toggle("is-off", !isBgmOn);
    btnToggleRoomBgm.setAttribute("aria-pressed", String(isBgmOn));
  }

  /* ================= 5. 手寫跳動文字 ＋ 隨機提示 Loading 過場 ================= */
  function renderBouncingLoadingText() {
    if (!loadingBounceWord) return;
    const text = tRoom("roomLoadingBounce") || "Loading...";
    loadingBounceWord.innerHTML = "";
    loadingBounceWord.setAttribute("aria-label", text);

    Array.from(text).forEach((ch, idx) => {
      const span = document.createElement("span");
      span.className = ch === " " ? "bounce-char is-space" : "bounce-char";
      span.style.setProperty("--char-index", String(idx));
      span.textContent = ch === " " ? "" : ch;
      loadingBounceWord.appendChild(span);
    });
  }

  function renderRandomLoadingTip() {
    if (!loadingBottomTip) return;
    const lang = getRoomLang();
    const dict = typeof ELFIN_DICT !== "undefined" ? (ELFIN_DICT[lang] || ELFIN_DICT.en) : null;
    const pool = Array.isArray(dict?.roomLoadingHints) && dict.roomLoadingHints.length > 0
      ? dict.roomLoadingHints
      : ["Tidying up the room..."];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    loadingBottomTip.textContent = picked;
  }

  function runLoadingTransition() {
    renderBouncingLoadingText();
    renderRandomLoadingTip();

    const durationMs = 2600; // 約 2.6 秒跑完（落在 2.2～3 秒區間）
    const startTime = performance.now();
    let finished = false;

    function tick(now) {
      if (finished) return;
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / durationMs);
      // 略帶柔和緩動的進度曲線
      const eased = 1 - Math.pow(1 - ratio, 1.25);
      const progress = Math.min(100, Math.round(eased * 100));

      loadingBarFill.style.width = `${progress}%`;
      loadingPercent.textContent = `${progress}%`;

      if (ratio < 1) {
        requestAnimationFrame(tick);
      } else {
        finished = true;
        loadingBarFill.style.width = "100%";
        loadingPercent.textContent = "100%";

        // 100% 稍微停頓約 0.55 秒後再淡出
        setTimeout(() => {
          roomLoadingOverlay.classList.add("is-fading-out");
          setTimeout(() => {
            roomLoadingOverlay.hidden = true;
          }, 650);
        }, 550);
      }
    }

    requestAnimationFrame(tick);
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

  /* ================= 7. 左右選單收合與互動 ================= */
  btnToggleLeftPanel.addEventListener("mouseenter", playHoverSound);
  btnToggleLeftPanel.addEventListener("click", () => {
    playClickSound();
    const collapsed = leftPanelWrap.classList.toggle("is-collapsed");
    btnToggleLeftPanel.setAttribute("aria-expanded", String(!collapsed));
    renderRoomHUD();
  });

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

  document.addEventListener("click", (e) => {
    if (!rightDrawerNav.contains(e.target)) {
      collapseAllRightDrawers();
    }
  });

  /* ================= 8. 大廳內建設定小視窗（BGM 開關 ＋ 文字語言） ================= */
  function syncSettingsModalUI() {
    const activeLang = getRoomLang();
    langOptionBtns.forEach((btn) => {
      const isMatch = btn.dataset.lang === activeLang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    syncRoomBgm();
  }

  function openSettingsModal() {
    syncSettingsModalUI();
    roomSettingsModal.hidden = false;
  }

  function closeSettingsModal() {
    roomSettingsModal.hidden = true;
  }

  function setRoomTextLanguage(newLang) {
    const safeLang = newLang === "zh" ? "zh" : "en";
    try {
      const prev = JSON.parse(localStorage.getItem(LANG_SETTINGS_KEY) || "{}");
      prev.textLang = safeLang;
      localStorage.setItem(LANG_SETTINGS_KEY, JSON.stringify(prev));
    } catch (err) {}

    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply(safeLang);
    }
    renderRoomHUD();
    syncSettingsModalUI();
  }

  btnCloseSettingsModal.addEventListener("mouseenter", playHoverSound);
  btnCloseSettingsModal.addEventListener("click", () => {
    playClickSound();
    closeSettingsModal();
  });

  roomSettingsModal.addEventListener("click", (e) => {
    if (e.target === roomSettingsModal) {
      playClickSound();
      closeSettingsModal();
    }
  });

  btnToggleRoomBgm.addEventListener("mouseenter", playHoverSound);
  btnToggleRoomBgm.addEventListener("click", () => {
    playClickSound();
    isBgmOn = !isBgmOn;
    try {
      sessionStorage.setItem(BGM_PAUSED_KEY, String(!isBgmOn));
    } catch (err) {}
    syncRoomBgm();
  });

  langOptionBtns.forEach((btn) => {
    btn.addEventListener("mouseenter", playHoverSound);
    btn.addEventListener("click", () => {
      playClickSound();
      setRoomTextLanguage(btn.dataset.lang);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !roomSettingsModal.hidden) {
      playClickSound();
      closeSettingsModal();
    }
  });

  /* ================= 9. 各按鈕預留跳轉接口 ================= */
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
      openSettingsModal();
    },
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

  btnRoomSettings.addEventListener("mouseenter", playHoverSound);
  btnRoomSettings.addEventListener("click", () => {
    playClickSound();
    RoomActions.settings();
  });

  /* ================= 10. 右下角 Saves：確認存檔 → 檢查空格 → 滿格覆蓋選擇 ================= */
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
        return Array.from({ length: MAX_SAVE_SLOTS }, (_, i) => parsed[i] || null);
      }
    } catch (err) {}

    return Array(MAX_SAVE_SLOTS).fill(null);
  }

  function writeSaveToSlot(slotIndex) {
    const payload = {
      name: roomState.hasCustomName ? roomState.name : tRoom("roomDefaultName"),
      age: roomState.age,
      week: roomState.week,
      dateText: roomState.dateText,
      gold: roomState.gold,
      stamina: roomState.stamina,
      chapter: roomState.chapter,
      targetPage: "room.html",
      outfitPath: roomState.outfitPath,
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

  /* ================= 11. 啟動初始化 ================= */
  document.addEventListener("DOMContentLoaded", () => {
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    hydrateInitialState();
    renderRoomHUD();
    syncRoomBgm();
    runLoadingTransition();
  });
})();
