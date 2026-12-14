(() => {
  /* ================= 1. 常數與三階段 12 套造型設定 ================= */
  const STORAGE_KEYS = {
    unlocked: "elfin_wardrobe_unlocked_v1",
    currentSave: "elfin_current_save_data",
    audio: "elfin_audio_settings_v2",
    lang: "elfin_game_settings_v1"
  };

  // 角色每 4 年更新造型，舊造型不沿用
  const WARDROBE_STAGES = {
    stage1: {
      minAge: 5,
      maxAge: 8,
      outfits: [
        { id: "outfit1", path: "assets/images/room/5y/outfit1.png" },
        { id: "outfit2", path: "assets/images/room/5y/outfit2.png" },
        { id: "outfit3", path: "assets/images/room/5y/outfit3.png" },
        { id: "outfit4", path: "assets/images/room/5y/outfit4.png" }
      ]
    },
    stage2: {
      minAge: 9,
      maxAge: 12,
      outfits: [
        { id: "outfit5", path: "assets/images/room/9y/outfit5.png" },
        { id: "outfit6", path: "assets/images/room/9y/outfit6.png" },
        { id: "outfit7", path: "assets/images/room/9y/outfit7.png" },
        { id: "outfit8", path: "assets/images/room/9y/outfit8.png" }
      ]
    },
    stage3: {
      minAge: 13,
      maxAge: 16,
      outfits: [
        { id: "outfit9", path: "assets/images/room/13/outfit9.png" },
        { id: "outfit10", path: "assets/images/room/13/outfit10.png" },
        { id: "outfit11", path: "assets/images/room/13/outfit11.png" },
        { id: "outfit12", path: "assets/images/room/13/outfit12.png" }
      ]
    }
  };

  // 測試階段預設：outfit1、outfit3 已解鎖；outfit2、outfit4 待解鎖（黑色霧面）
  const DEFAULT_UNLOCKED = ["outfit1", "outfit3"];

  /* ================= 2. 語言與音效工具 ================= */
  function getLang() {
    if (window.ElfinLang && typeof window.ElfinLang.get === "function") {
      return window.ElfinLang.get();
    }
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.lang) || "{}");
      if (saved.textLang === "zh" || saved.textLang === "en") return saved.textLang;
    } catch (err) {}
    return "en";
  }

  function tWardrobe(key) {
    const lang = getLang();
    if (window.ElfinLang && typeof window.ElfinLang.t === "function") {
      return window.ElfinLang.t(key, lang);
    }
    return key;
  }

  function loadSfxVolume() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.audio) || "{}");
      return typeof saved.sfxVolume === "number" ? saved.sfxVolume : 0.7;
    } catch (err) {
      return 0.7;
    }
  }

  const sfxHover = document.getElementById("sfxHover");
  const sfxClick = document.getElementById("sfxClick");
  const sfxVol = loadSfxVolume();
  if (sfxHover) sfxHover.volume = sfxVol;
  if (sfxClick) sfxClick.volume = sfxVol;

  function playSfx(el) {
    if (!el || sfxVol <= 0) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  const playHover = () => playSfx(sfxHover);
  const playClick = () => playSfx(sfxClick);

  /* ================= 3. 讀取當前年齡、穿著與解鎖狀態 ================= */
  function readCurrentSave() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.currentSave) || "{}") || {};
    } catch (err) {
      return {};
    }
  }

  function getStageByAge(age) {
    const safeAge = Number(age) || 5;
    if (safeAge >= 13) return WARDROBE_STAGES.stage3;
    if (safeAge >= 9) return WARDROBE_STAGES.stage2;
    return WARDROBE_STAGES.stage1;
  }

  function loadUnlockedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.unlocked);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (err) {}
    localStorage.setItem(STORAGE_KEYS.unlocked, JSON.stringify(DEFAULT_UNLOCKED));
    return [...DEFAULT_UNLOCKED];
  }

  function saveUnlockedIds(list) {
    try {
      localStorage.setItem(STORAGE_KEYS.unlocked, JSON.stringify(Array.from(new Set(list))));
    } catch (err) {}
  }

  // 預留給未來商店買衣服或劇情解鎖使用的接收器
  function unlockOutfit(outfitId) {
    const current = loadUnlockedIds();
    if (!current.includes(outfitId)) {
      current.push(outfitId);
      saveUnlockedIds(current);
      renderArchCards();
    }
  }

  window.ElfinWardrobe = {
    getUnlocked: loadUnlockedIds,
    unlockOutfit
  };

  /* ================= 4. 畫面元素與互動狀態 ================= */
  const archRow = document.getElementById("wardrobeArchRow");
  const btnClose = document.getElementById("btnCloseWardrobe");
  const btnChange = document.getElementById("btnChangeOutfit");
  const toastEl = document.getElementById("wardrobeToast");

  let currentEquippedPath = "";
  let selectedOutfitPath = "";
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 1800);
  }

  function renderArchCards() {
    const saveData = readCurrentSave();
    const stage = getStageByAge(saveData.age);
    const unlockedIds = loadUnlockedIds();

    currentEquippedPath = saveData.outfitPath || stage.outfits[0].path;
    if (!selectedOutfitPath || !stage.outfits.some((o) => o.path === selectedOutfitPath)) {
      selectedOutfitPath = currentEquippedPath;
    }

    archRow.innerHTML = "";

    stage.outfits.forEach((outfit) => {
      const isUnlocked = unlockedIds.includes(outfit.id);
      const isSelected = isUnlocked && selectedOutfitPath === outfit.path;

      const cardBtn = document.createElement("button");
      cardBtn.type = "button";
      cardBtn.className = `arch-card ${isUnlocked ? "is-unlocked" : "is-locked"}`;
      if (isSelected) cardBtn.classList.add("is-selected");
      cardBtn.dataset.outfitId = outfit.id;

      const img = document.createElement("img");
      img.className = "arch-chara-img";
      img.src = outfit.path;
      img.alt = outfit.id;
      img.draggable = false;
      cardBtn.appendChild(img);

      cardBtn.addEventListener("mouseenter", playHover);
      cardBtn.addEventListener("click", () => {
        playClick();
        if (!isUnlocked) {
          showToast(tWardrobe("wardrobeLockedHint"));
          return;
        }
        selectedOutfitPath = outfit.path;
        renderArchCards();
      });

      archRow.appendChild(cardBtn);
    });
  }

  /* ================= 5. 更換造型與關閉視窗 ================= */
  btnChange.addEventListener("mouseenter", playHover);
  btnChange.addEventListener("click", () => {
    playClick();
    if (!selectedOutfitPath) return;

    if (selectedOutfitPath === currentEquippedPath) {
      showToast(tWardrobe("wardrobeSameHint"));
      return;
    }

    currentEquippedPath = selectedOutfitPath;

    // 同步寫入本地存檔
    const saveData = readCurrentSave();
    saveData.outfitPath = selectedOutfitPath;
    try {
      localStorage.setItem(STORAGE_KEYS.currentSave, JSON.stringify(saveData));
    } catch (err) {}

    // 通知 room.html 即時換裝
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "WARDROBE_CHANGE_OUTFIT", outfitPath: selectedOutfitPath },
        "*"
      );
    }

    showToast(tWardrobe("wardrobeChangedHint"));
  });

  function requestCloseWardrobe() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = "room.html";
    }
  }

  btnClose.addEventListener("mouseenter", playHover);
  btnClose.addEventListener("click", () => {
    playClick();
    requestCloseWardrobe();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      playClick();
      requestCloseWardrobe();
    }
  });

  // 監聽來自 room.html 的解鎖指令
  window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "WARDROBE_UNLOCK_OUTFIT" && event.data.outfitId) {
      unlockOutfit(event.data.outfitId);
    }
  });

  /* ================= 6. 啟動初始化 ================= */
  document.addEventListener("DOMContentLoaded", () => {
    if (window.self === window.top) {
      document.body.classList.add("is-standalone");
    }
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    renderArchCards();
  });
})();
