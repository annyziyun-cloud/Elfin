(() => {
  /* ================= 1. 設定常數與狀態 ================= */
  const STORAGE_KEYS = {
    audio: "elfin_audio_settings_v2",
    lang: "elfin_game_settings_v1",
    currentSave: "elfin_current_save_data",
    fallbackSlots: "elfin_save_slots_v1",
    bgmPaused: "bgmPaused"
  };

  const MAX_SAVE_SLOTS = 4;

  const OUTFITS_5Y = {
    outfit1: "assets/images/room/5y/outfit1.png",
    outfit2: "assets/images/room/5y/outfit2.png",
    outfit3: "assets/images/room/5y/outfit3.png",
    outfit4: "assets/images/room/5y/outfit4.png"
  };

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
    outfitPath: OUTFITS_5Y.outfit1,
    hasUnreadMail: true
  };

  /* ================= 2. 集中取得畫面元素 ================= */
  const dom = {
    // 角色與 HUD
    charaImg: document.getElementById("roomCharaImg"),
    dateText: document.getElementById("roomDateText"),
    goldText: document.getElementById("roomGoldText"),
    staminaText: document.getElementById("roomStaminaText"),
    playerName: document.getElementById("roomPlayerName"),
    playerAgeWeek: document.getElementById("roomPlayerAgeWeek"),

    // 左右面板
    leftPanelWrap: document.getElementById("leftPanelWrap"),
    btnToggleLeftPanel: document.getElementById("btnToggleLeftPanel"),
    rightDrawerNav: document.getElementById("rightDrawerNav"),
    rightDrawerBtns: Array.from(document.querySelectorAll(".right-drawer-btn")),
    leftActionBtns: Array.from(document.querySelectorAll(".left-menu-btn, .left-icon-btn")),
    mailUnreadDot: document.getElementById("mailUnreadDot"),

    // 右下角系統按鈕與 Toast
    btnSettings: document.getElementById("btnRoomSettings"),
    btnSaves: document.getElementById("btnRoomSaves"),
    toast: document.getElementById("roomToast"),

    // 存檔彈窗
    saveModal: document.getElementById("roomSaveModal"),
    saveModalTitle: document.getElementById("saveModalTitle"),
    saveModalDesc: document.getElementById("saveModalDesc"),
    overwriteSlotsList: document.getElementById("overwriteSlotsList"),
    btnSaveBack: document.getElementById("btnSaveModalBack"),
    btnSaveConfirm: document.getElementById("btnSaveModalConfirm"),

    // 設定彈窗
    settingsModal: document.getElementById("roomSettingsModal"),
    btnCloseSettings: document.getElementById("btnCloseSettingsModal"),
    btnToggleBgm: document.getElementById("btnToggleRoomBgm"),
    bgmStatusText: document.getElementById("roomBgmStatusText"),
    langOptionBtns: Array.from(document.querySelectorAll(".lang-option-btn")),

    // 獨立子模組容器（bag.html / profile.html 等）
    moduleOverlay: document.getElementById("roomModuleOverlay"),
    moduleFrame: document.getElementById("roomModuleFrame"),

    // Loading 過場
    loadingOverlay: document.getElementById("roomLoadingOverlay"),
    loadingBounceWord: document.getElementById("loadingBounceWord"),
    loadingBarFill: document.getElementById("loadingBarFill"),
    loadingPercent: document.getElementById("loadingPercent"),
    loadingBottomTip: document.getElementById("loadingBottomTip"),

    // 音訊
    bgm: document.getElementById("roomBgm"),
    sfxHover: document.getElementById("sfxHover"),
    sfxClick: document.getElementById("sfxClick")
  };

  /* ================= 3. 語言與音訊工具 ================= */
  function getRoomLang() {
    if (window.ElfinLang && typeof window.ElfinLang.get === "function") {
      return window.ElfinLang.get();
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.lang) || "{}");
      if (saved.textLang === "zh" || saved.textLang === "en") return saved.textLang;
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
      const saved = localStorage.getItem(STORAGE_KEYS.audio);
      return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
    } catch (err) {
      return defaults;
    }
  }

  const audioSettings = loadAudioSettings();
  let isBgmOn = sessionStorage.getItem(STORAGE_KEYS.bgmPaused) !== "true";

  if (dom.sfxHover) dom.sfxHover.volume = audioSettings.sfxVolume;
  if (dom.sfxClick) dom.sfxClick.volume = audioSettings.sfxVolume;

  function playSfx(audioEl) {
    if (!audioEl || audioSettings.sfxVolume <= 0) return;
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {});
  }

  const playHover = () => playSfx(dom.sfxHover);
  const playClick = () => playSfx(dom.sfxClick);

  function bindSoundClick(el, handler) {
    if (!el) return;
    el.addEventListener("mouseenter", playHover);
    el.addEventListener("click", (e) => {
      playClick();
      handler(e);
    });
  }

  function syncRoomBgm() {
    if (dom.bgm) {
      dom.bgm.volume = audioSettings.bgmVolume;
      dom.bgm.muted = !isBgmOn;
      if (isBgmOn && audioSettings.bgmVolume > 0 && dom.bgm.paused) {
        dom.bgm.play().catch(() => {
          const unlockBgm = () => {
            if (isBgmOn && dom.bgm.paused) dom.bgm.play().catch(() => {});
            document.removeEventListener("pointerdown", unlockBgm);
          };
          document.addEventListener("pointerdown", unlockBgm, { once: true });
        });
      } else if (!isBgmOn && !dom.bgm.paused) {
        dom.bgm.pause();
      }
    }

    if (dom.bgmStatusText) {
      dom.bgmStatusText.textContent = isBgmOn ? tRoom("roomBgmOn") : tRoom("roomBgmOff");
    }
    if (dom.btnToggleBgm) {
      dom.btnToggleBgm.classList.toggle("is-off", !isBgmOn);
      dom.btnToggleBgm.setAttribute("aria-pressed", String(isBgmOn));
    }
  }

  /* ================= 4. Toast 與子模組視窗控制器 ================= */
  let toastTimer = null;
  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2000);
  }

  function openRoomModule(pageUrl) {
    if (!dom.moduleOverlay || !dom.moduleFrame) return;
    dom.moduleFrame.src = pageUrl;
    dom.moduleOverlay.hidden = false;
  }

  function closeRoomModule() {
    if (!dom.moduleOverlay || !dom.moduleFrame) return;
    dom.moduleOverlay.hidden = true;
    dom.moduleFrame.src = "about:blank";
  }

  window.addEventListener("message", (event) => {
    if (!event.data) return;
    if (event.data.type === "CLOSE_ROOM_MODULE") {
      closeRoomModule();
    } else if (event.data.type === "WARDROBE_CHANGE_OUTFIT" && event.data.outfitPath) {
      roomState.outfitPath = event.data.outfitPath;
      renderRoomHUD();
    } else if (event.data.type === "ALLOWANCE_ADD_GOLD" && typeof event.data.amount === "number") {
      roomState.gold += event.data.amount;
      renderRoomHUD();
    } else if (event.data.type === "MAILBOX_UPDATE_UNREAD") {
      roomState.hasUnreadMail = Boolean(event.data.hasUnread);
      renderRoomHUD();
    }
  });

  /* ================= 5. 大廳資料初始化與 HUD 渲染 ================= */
  function resolveSavedPlayerName() {
    try {
      const activeData = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentSave) || "null");
      if (activeData && typeof activeData.name === "string" && activeData.name.trim()) {
        return activeData.name.trim();
      }
    } catch (err) {}

    try {
      if (window.ElfinSaves && typeof window.ElfinSaves.getActiveSlot === "function") {
        const activeIdx = window.ElfinSaves.getActiveSlot();
        const slots = readSaveSlots();
        const slotName = slots[activeIdx]?.name;
        if (typeof slotName === "string" && slotName.trim()) return slotName.trim();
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
    if (dom.dateText) dom.dateText.textContent = roomState.dateText;
    if (dom.goldText) dom.goldText.textContent = String(roomState.gold);
    if (dom.staminaText) dom.staminaText.textContent = String(roomState.stamina);
    if (dom.playerName) {
      dom.playerName.textContent = roomState.hasCustomName ? roomState.name : tRoom("roomDefaultName");
    }

    if (dom.playerAgeWeek) {
      const ageWeekText = tRoom("roomAgeWeekFormat")
        .replace("{age}", String(roomState.age))
        .replace("{week}", String(roomState.week));
      dom.playerAgeWeek.textContent = `(${ageWeekText})`;
    }

    if (dom.charaImg && dom.charaImg.getAttribute("src") !== roomState.outfitPath) {
      dom.charaImg.src = roomState.outfitPath;
    }

    if (dom.mailUnreadDot) {
      dom.mailUnreadDot.hidden = !roomState.hasUnreadMail;
    }

    if (dom.leftPanelWrap && dom.btnToggleLeftPanel) {
      const collapsed = dom.leftPanelWrap.classList.contains("is-collapsed");
      const label = tRoom(collapsed ? "roomToggleLeftExpand" : "roomToggleLeftCollapse");
      dom.btnToggleLeftPanel.setAttribute("title", label);
      dom.btnToggleLeftPanel.setAttribute("aria-label", label);
    }
  }

  /* ================= 6. 手寫跳動文字 ＋ 隨機提示 Loading 過場 ================= */
  function renderBouncingLoadingText() {
    if (!dom.loadingBounceWord) return;
    const text = tRoom("roomLoadingBounce") || "Loading...";
    dom.loadingBounceWord.innerHTML = "";
    dom.loadingBounceWord.setAttribute("aria-label", text);

    Array.from(text).forEach((ch, idx) => {
      const span = document.createElement("span");
      span.className = ch === " " ? "bounce-char is-space" : "bounce-char";
      span.style.setProperty("--char-index", String(idx));
      span.textContent = ch === " " ? "" : ch;
      dom.loadingBounceWord.appendChild(span);
    });
  }

  function renderRandomLoadingTip() {
    if (!dom.loadingBottomTip) return;
    const lang = getRoomLang();
    const dict = typeof ELFIN_DICT !== "undefined" ? (ELFIN_DICT[lang] || ELFIN_DICT.en) : null;
    const pool = Array.isArray(dict?.roomLoadingHints) && dict.roomLoadingHints.length > 0
      ? dict.roomLoadingHints
      : ["Tidying up the room..."];
    dom.loadingBottomTip.textContent = pool[Math.floor(Math.random() * pool.length)];
  }

  function runLoadingTransition() {
    if (!dom.loadingOverlay || !dom.loadingBarFill || !dom.loadingPercent) return;
    renderBouncingLoadingText();
    renderRandomLoadingTip();

    const durationMs = 2600;
    const startTime = performance.now();
    let finished = false;

    function tick(now) {
      if (finished) return;
      const ratio = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 1.25);
      const progress = Math.min(100, Math.round(eased * 100));

      dom.loadingBarFill.style.width = `${progress}%`;
      dom.loadingPercent.textContent = `${progress}%`;

      if (ratio < 1) {
        requestAnimationFrame(tick);
      } else {
        finished = true;
        dom.loadingBarFill.style.width = "100%";
        dom.loadingPercent.textContent = "100%";

        setTimeout(() => {
          dom.loadingOverlay.classList.add("is-fading-out");
          setTimeout(() => {
            dom.loadingOverlay.hidden = true;
          }, 650);
        }, 550);
      }
    }

    requestAnimationFrame(tick);
  }

  /* ================= 7. 大廳內建設定小視窗 ================= */
  function syncSettingsModalUI() {
    const activeLang = getRoomLang();
    dom.langOptionBtns.forEach((btn) => {
      const isMatch = btn.dataset.lang === activeLang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    syncRoomBgm();
  }

  function openSettingsModal() {
    if (!dom.settingsModal) return;
    syncSettingsModalUI();
    dom.settingsModal.hidden = false;
  }

  function closeSettingsModal() {
    if (!dom.settingsModal) return;
    dom.settingsModal.hidden = true;
  }

  function setRoomTextLanguage(newLang) {
    const safeLang = newLang === "zh" ? "zh" : "en";
    try {
      const prev = JSON.parse(localStorage.getItem(STORAGE_KEYS.lang) || "{}");
      prev.textLang = safeLang;
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(prev));
    } catch (err) {}

    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply(safeLang);
    }
    renderRoomHUD();
    syncSettingsModalUI();
  }

  /* ================= 8. 存檔系統與彈窗 ================= */
  let saveModalStep = "confirm"; // confirm | full | select

  function detectSaveStorageKey() {
    const candidates = ["elfin_saves_v1", "elfin_save_slots_v1", "elfin_saves", "elfinSaves"];
    for (const key of candidates) {
      const raw = localStorage.getItem(key);
      if (raw) {
        try {
          if (Array.isArray(JSON.parse(raw))) return key;
        } catch (err) {}
      }
    }
    return STORAGE_KEYS.fallbackSlots;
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

    localStorage.setItem(STORAGE_KEYS.currentSave, JSON.stringify(payload));

    if (window.ElfinSaves) {
      if (typeof window.ElfinSaves.write === "function") {
        window.ElfinSaves.write(slotIndex, payload);
        return;
      }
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
    if (!dom.saveModal) return;
    saveModalStep = step;
    dom.overwriteSlotsList.innerHTML = "";
    dom.overwriteSlotsList.hidden = true;
    dom.btnSaveConfirm.hidden = false;

    if (step === "confirm") {
      dom.saveModalTitle.textContent = tRoom("roomSaveConfirmTitle");
      dom.saveModalDesc.textContent = tRoom("roomSaveConfirmDesc");
    } else if (step === "full") {
      dom.saveModalTitle.textContent = tRoom("roomSaveFullTitle");
      dom.saveModalDesc.textContent = tRoom("roomSaveFullDesc");
    } else if (step === "select") {
      dom.saveModalTitle.textContent = tRoom("roomSaveSelectTitle");
      dom.saveModalDesc.textContent = "";
      dom.btnSaveConfirm.hidden = true;
      dom.overwriteSlotsList.hidden = false;

      readSaveSlots().forEach((slotData, idx) => {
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
          : (slotData?.savedAt || "");

        btn.innerHTML = `
          <span>${slotTitle} · ${slotName}</span>
          <span class="overwrite-slot-meta">${slotTime}</span>
        `;

        bindSoundClick(btn, () => {
          writeSaveToSlot(idx);
          closeSaveModal();
          showToast(tRoom("roomSaveSuccess"));
        });

        dom.overwriteSlotsList.appendChild(btn);
      });
    }

    dom.saveModal.hidden = false;
  }

  function closeSaveModal() {
    if (!dom.saveModal) return;
    dom.saveModal.hidden = true;
  }

  /* ================= 9. 各功能按鍵入口（未來新模組直接改這裡） ================= */
  const placeholder = (key) => () => {
    showToast(tRoom("roomPlaceholderHint").replace("{name}", tRoom(key)));
  };

  const RoomActions = {
    status: () => openRoomModule("profile.html"),
    talents: () => openRoomModule("talents.html"),
    friends: () => openRoomModule("social.html"),
    bag: () => openRoomModule("bag.html"),
    allowance: () => openRoomModule("allowance.html"),
    wardrobe: () => openRoomModule("wardrobe.html"),
    schedule: () => openRoomModule("schedule.html"),
    diary: placeholder("roomBtnDiary"),
    mailbox: () => openRoomModule("mailbox.html"),
    outing: () => {
      if (dom.bgm) {
        try {
          sessionStorage.setItem("bgmTime", String(dom.bgm.currentTime || 0));
        } catch (err) {}
      }
      if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
        window.ElfinTransition.go("street.html");
      } else {
        window.location.href = "street.html";
      }
    },
    settings: openSettingsModal,
    openModule: openRoomModule,
    closeModule: closeRoomModule,
    getState: () => ({ ...roomState }),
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

  /* ================= 10. 統一事件綁定 ================= */
  function collapseAllRightDrawers(exceptBtn = null) {
    dom.rightDrawerBtns.forEach((btn) => {
      if (btn !== exceptBtn) {
        btn.classList.remove("is-expanded");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  function bindAllEvents() {
    // 左側收合拉柄
    bindSoundClick(dom.btnToggleLeftPanel, () => {
      const collapsed = dom.leftPanelWrap.classList.toggle("is-collapsed");
      dom.btnToggleLeftPanel.setAttribute("aria-expanded", String(!collapsed));
      renderRoomHUD();
    });

    // 左側文字與圖示按鈕
    dom.leftActionBtns.forEach((btn) => {
      bindSoundClick(btn, () => {
        const action = btn.dataset.action;
        if (action && typeof RoomActions[action] === "function") RoomActions[action]();
      });
    });

    // 右側抽屜按鈕（第一次展開、第二次執行）
    dom.rightDrawerBtns.forEach((btn) => {
      bindSoundClick(btn, (e) => {
        e.stopPropagation();
        const isAlreadyOpen = btn.classList.contains("is-expanded");
        if (!isAlreadyOpen) {
          collapseAllRightDrawers(btn);
          btn.classList.add("is-expanded");
          btn.setAttribute("aria-expanded", "true");
          return;
        }
        const action = btn.dataset.action;
        if (action && typeof RoomActions[action] === "function") RoomActions[action]();
      });
    });

    // 點擊空白處收合右側抽屜
    document.addEventListener("click", (e) => {
      if (dom.rightDrawerNav && !dom.rightDrawerNav.contains(e.target)) {
        collapseAllRightDrawers();
      }
    });

    // 右下角設定與存檔
    bindSoundClick(dom.btnSettings, RoomActions.settings);
    bindSoundClick(dom.btnSaves, () => openSaveModalStep("confirm"));

    // 設定彈窗控制
    bindSoundClick(dom.btnCloseSettings, closeSettingsModal);
    if (dom.settingsModal) {
      dom.settingsModal.addEventListener("click", (e) => {
        if (e.target === dom.settingsModal) {
          playClick();
          closeSettingsModal();
        }
      });
    }

    bindSoundClick(dom.btnToggleBgm, () => {
      isBgmOn = !isBgmOn;
      try {
        sessionStorage.setItem(STORAGE_KEYS.bgmPaused, String(!isBgmOn));
      } catch (err) {}
      syncRoomBgm();
    });

    dom.langOptionBtns.forEach((btn) => {
      bindSoundClick(btn, () => setRoomTextLanguage(btn.dataset.lang));
    });

    // 存檔彈窗控制
    bindSoundClick(dom.btnSaveBack, () => {
      if (saveModalStep === "select") {
        openSaveModalStep("full");
      } else {
        closeSaveModal();
      }
    });

    bindSoundClick(dom.btnSaveConfirm, () => {
      if (saveModalStep === "confirm") {
        const emptyIdx = readSaveSlots().findIndex((item) => !item);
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

    // 鍵盤 Esc 依序關閉視窗
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (dom.moduleOverlay && !dom.moduleOverlay.hidden) {
        playClick();
        closeRoomModule();
      } else if (dom.settingsModal && !dom.settingsModal.hidden) {
        playClick();
        closeSettingsModal();
      } else if (dom.saveModal && !dom.saveModal.hidden) {
        playClick();
        closeSaveModal();
      }
    });
  }

  /* ================= 11. 啟動初始化 ================= */
  document.addEventListener("DOMContentLoaded", () => {
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    bindAllEvents();
    hydrateInitialState();
    renderRoomHUD();
    syncRoomBgm();
    runLoadingTransition();
  });
})();
