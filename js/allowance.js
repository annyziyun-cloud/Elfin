(() => {
  /* ================= 1. 測試開關與轉盤 8 格設定 ================= */
  // 測試階段設為 true：可無限重複抽取，且不改動大廳右上角金幣
  // 正式串接時改為 false：每週限抽一次，並自動回傳金額更新大廳金幣
  const TEST_MODE = true;

  const STORAGE_KEYS = {
    claimedWeek: "elfin_allowance_claimed_week_v1",
    currentSave: "elfin_current_save_data",
    audio: "elfin_audio_settings_v2",
    lang: "elfin_game_settings_v1"
  };

  // 從 12 點鐘方向順時針排列，每格佔 45 度
  const SECTORS = [
    { amount: 30, centerAngle: 22.5 },
    { amount: 60, centerAngle: 67.5 },
    { amount: 25, centerAngle: 112.5 },
    { amount: 15, centerAngle: 157.5 },
    { amount: 50, centerAngle: 202.5 },
    { amount: 20, centerAngle: 247.5 },
    { amount: 40, centerAngle: 292.5 },
    { amount: 35, centerAngle: 337.5 }
  ];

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

  function tAllowance(key) {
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

  /* ================= 3. 每週限抽狀態檢查 ================= */
  function getCurrentWeekKey() {
    try {
      const saveData = JSON.parse(localStorage.getItem(STORAGE_KEYS.currentSave) || "{}");
      const age = saveData.age || 5;
      const week = saveData.week || 1;
      return `${age}y-W${week}`;
    } catch (err) {
      return "5y-W1";
    }
  }

  function hasClaimedThisWeek() {
    if (TEST_MODE) return false;
    return localStorage.getItem(STORAGE_KEYS.claimedWeek) === getCurrentWeekKey();
  }

  function markClaimedThisWeek() {
    if (TEST_MODE) return;
    try {
      localStorage.setItem(STORAGE_KEYS.claimedWeek, getCurrentWeekKey());
    } catch (err) {}
  }

  /* ================= 4. 畫面元素與旋轉控制 ================= */
  const btnClose = document.getElementById("btnCloseAllowance");
  const btnAsk = document.getElementById("btnAskAllowance");
  const wheelPointer = document.getElementById("wheelPointer");
  const resultModal = document.getElementById("allowanceResultModal");
  const resultModalDesc = document.getElementById("resultModalDesc");
  const btnResultOk = document.getElementById("btnResultOk");

  let isSpinning = false;
  let currentRotation = 0;

  function openResultModal(message) {
    resultModalDesc.textContent = message;
    resultModal.hidden = false;
  }

  function closeResultModal() {
    resultModal.hidden = true;
  }

  function spinPointer() {
    if (isSpinning) return;

    // 正式模式下檢查本週是否已領取
    if (hasClaimedThisWeek()) {
      openResultModal(tAllowance("allowanceAlreadyAsked"));
      return;
    }

    isSpinning = true;
    btnAsk.disabled = true;

    const pickedIndex = Math.floor(Math.random() * SECTORS.length);
    const picked = SECTORS[pickedIndex];

    // 在該格中央 ±12 度內微幅隨機偏移，看起來更自然
    const jitter = (Math.random() - 0.5) * 24;
    const targetMod = (picked.centerAngle + jitter + 360) % 360;

    // 至少多轉 5 圈再停到目標角度
    const extraSpins = 360 * (5 + Math.floor(Math.random() * 2));
    const currentMod = ((currentRotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    currentRotation += extraSpins + delta;

    wheelPointer.style.transition = "transform 3.4s cubic-bezier(0.16, 0.88, 0.22, 1)";
    wheelPointer.style.transform = `rotate(${currentRotation}deg)`;

    setTimeout(() => {
      isSpinning = false;
      btnAsk.disabled = false;
      markClaimedThisWeek();

      // 正式模式下回傳金額給 room.html 更新右上角金幣
      if (!TEST_MODE && picked.amount > 0 && window.parent && window.parent !== window) {
        window.parent.postMessage(
          { type: "ALLOWANCE_ADD_GOLD", amount: picked.amount },
          "*"
        );
      }

      const msg =
        picked.amount > 0
          ? tAllowance("allowanceResultGain").replace("{amount}", String(picked.amount))
          : tAllowance("allowanceResultNone");

      openResultModal(msg);
    }, 3550);
  }

  /* ================= 5. 事件綁定與關閉視窗 ================= */
  btnAsk.addEventListener("mouseenter", playHover);
  btnAsk.addEventListener("click", () => {
    playClick();
    spinPointer();
  });

  btnResultOk.addEventListener("mouseenter", playHover);
  btnResultOk.addEventListener("click", () => {
    playClick();
    closeResultModal();
  });

  resultModal.addEventListener("click", (e) => {
    if (e.target === resultModal) {
      playClick();
      closeResultModal();
    }
  });

  function requestCloseAllowance() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = "room.html";
    }
  }

  btnClose.addEventListener("mouseenter", playHover);
  btnClose.addEventListener("click", () => {
    playClick();
    requestCloseAllowance();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!resultModal.hidden) {
      playClick();
      closeResultModal();
    } else if (!isSpinning) {
      playClick();
      requestCloseAllowance();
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
  });
})();
