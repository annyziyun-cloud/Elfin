(() => {
  /* ================= 1. 設定常數與路徑 ================= */
  const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
  const CURRENT_SAVE_KEY = "elfin_current_save_data";
  const BGM_TIME_KEY = "bgmTime";
  const BGM_PAUSED_KEY = "bgmPaused";
  const ROOM_PAGE_URL = "room.html";

  /* ================= 2. 商店街 7 間店設定（左 4 右 3，預留統一驅動欄位） ================= */
  // target 預留給未來的統一商店彈窗：wardrobe（進衣櫥）| bag（進背包）| service（當場生效）
  const STREET_SHOPS = [
    // 左側 4 間
    {
      id: "dress",
      side: "left",
      i18nKey: "streetShopDress",
      icon: "assets/images/street/icon-dress.png",
      target: "wardrobe"
    },
    {
      id: "cake",
      side: "left",
      i18nKey: "streetShopCake",
      icon: "assets/images/street/icon-cake.png",
      target: "bag"
    },
    {
      id: "flower",
      side: "left",
      i18nKey: "streetShopFlower",
      icon: "assets/images/street/icon-flower.png",
      target: "bag"
    },
    {
      id: "drug",
      side: "left",
      i18nKey: "streetShopDrug",
      icon: "assets/images/street/icon-drug.png",
      target: "bag"
    },
    // 右側 3 間
    {
      id: "book",
      side: "right",
      i18nKey: "streetShopBook",
      icon: "assets/images/street/icon-book.png",
      target: "bag"
    },
    {
      id: "form",
      side: "right",
      i18nKey: "streetShopForm",
      icon: "assets/images/street/icon-form.png",
      target: "service"
    },
    {
      id: "ticket",
      side: "right",
      i18nKey: "streetShopTicket",
      icon: "assets/images/street/icon-ticket.png",
      target: "service"
    }
  ];

  /* ================= 3. 畫面元素與語系／音訊工具 ================= */
  const dom = {
    goldValue: document.getElementById("streetGoldValue"),
    btnBackRoom: document.getElementById("btnBackRoom"),
    navLeft: document.getElementById("streetNavLeft"),
    navRight: document.getElementById("streetNavRight"),
    toast: document.getElementById("streetToast"),
    bgm: document.getElementById("streetBgm"),
    sfxHover: document.getElementById("sfxHover"),
    sfxClick: document.getElementById("sfxClick")
  };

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
  if (dom.bgm) dom.bgm.volume = audioSettings.bgmVolume;
  if (dom.sfxHover) dom.sfxHover.volume = audioSettings.sfxVolume;
  if (dom.sfxClick) dom.sfxClick.volume = audioSettings.sfxVolume;

  function playSfx(audioEl) {
    if (!audioEl || audioSettings.sfxVolume <= 0) return;
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {});
  }

  const playHover = () => playSfx(dom.sfxHover);
  const playClick = () => playSfx(dom.sfxClick);

  /* ================= 4. 讀取金幣與 Toast 提示 ================= */
  let currentGold = 0;
  let toastTimer = null;

  function loadGold() {
    try {
      const saved = JSON.parse(localStorage.getItem(CURRENT_SAVE_KEY) || "null");
      if (saved && typeof saved.gold === "number") {
        currentGold = saved.gold;
      }
    } catch (err) {}
    renderGold();
  }

  function renderGold() {
    if (dom.goldValue) {
      dom.goldValue.textContent = String(currentGold);
    }
  }

  function showToast(message) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.hidden = true;
    }, 2000);
  }

  /* ================= 5. 渲染兩側商店按鈕與點擊預留入口 ================= */
  function openShop(shop) {
    const shopName = t(shop.i18nKey);
    const msg = t("streetShopComingSoon").replace("{name}", shopName);
    showToast(msg);
  }

  function renderShopButtons() {
    if (!dom.navLeft || !dom.navRight) return;
    dom.navLeft.innerHTML = "";
    dom.navRight.innerHTML = "";

    STREET_SHOPS.forEach((shop) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "shop-btn";
      btn.dataset.shopId = shop.id;
      btn.innerHTML = `
        <img class="shop-icon" src="${shop.icon}" alt="" draggable="false">
        <span class="shop-name" data-i18n="${shop.i18nKey}">${t(shop.i18nKey)}</span>
      `;

      btn.addEventListener("mouseenter", playHover);
      btn.addEventListener("click", () => {
        playClick();
        openShop(shop);
      });

      if (shop.side === "left") {
        dom.navLeft.appendChild(btn);
      } else {
        dom.navRight.appendChild(btn);
      }
    });
  }

  /* ================= 6. BGM 接續與返回房間 ================= */
  function initBgm() {
    if (!dom.bgm) return;
    const isManuallyPaused = sessionStorage.getItem(BGM_PAUSED_KEY) === "true";
    const savedTime = Number(sessionStorage.getItem(BGM_TIME_KEY) || 0);

    const applyTimeAndPlay = () => {
      if (Number.isFinite(savedTime) && savedTime > 0) {
        try {
          dom.bgm.currentTime = savedTime;
        } catch (err) {}
      }
      if (!isManuallyPaused && audioSettings.bgmVolume > 0) {
        dom.bgm.play().catch(() => {
          const unlock = () => {
            if (!isManuallyPaused && dom.bgm.paused) dom.bgm.play().catch(() => {});
            document.removeEventListener("pointerdown", unlock);
          };
          document.addEventListener("pointerdown", unlock, { once: true });
        });
      }
    };

    if (dom.bgm.readyState >= 1) {
      applyTimeAndPlay();
    } else {
      dom.bgm.addEventListener("loadedmetadata", applyTimeAndPlay, { once: true });
    }
  }

  function goBackToRoom() {
    if (dom.bgm) {
      try {
        sessionStorage.setItem(BGM_TIME_KEY, String(dom.bgm.currentTime || 0));
      } catch (err) {}
    }
    if (window.ElfinTransition && typeof window.ElfinTransition.go === "function") {
      window.ElfinTransition.go(ROOM_PAGE_URL);
    } else {
      window.location.href = ROOM_PAGE_URL;
    }
  }

  if (dom.btnBackRoom) {
    dom.btnBackRoom.addEventListener("mouseenter", playHover);
    dom.btnBackRoom.addEventListener("click", () => {
      playClick();
      setTimeout(goBackToRoom, 120);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      playClick();
      goBackToRoom();
    }
  });

  /* ================= 7. 對外預留 API 與初始化 ================= */
  window.ElfinStreet = {
    SHOPS: STREET_SHOPS,
    setGold(amount) {
      currentGold = Math.max(0, Number(amount) || 0);
      renderGold();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    loadGold();
    renderShopButtons();
    initBgm();
  });
})();
