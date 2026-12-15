(() => {
  /* ================= 1. 常數與物品資料庫（日後新物品直接加在這裡） ================= */
  const BAG_STORAGE_KEY = "elfin_bag_items_v1";
  const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
  const TOTAL_SLOTS = 18; // 橫 6 × 直 3

  const ITEM_CATALOG = {
    "chocolate-cake": {
      id: "chocolate-cake",
      icon: "assets/images/bag/chocolate-cake.png",
      name: {
        en: "chocolate cake",
        zh: "巧克力蛋糕"
      },
      desc: {
        en: "Dad bought you a chocolate cake.",
        zh: "爸爸買給你的巧克力蛋糕。"
      }
    }
  };

  /* ================= 2. 語言與音效工具 ================= */
  function getLang() {
    if (window.ElfinLang && typeof window.ElfinLang.get === "function") {
      return window.ElfinLang.get();
    }
    try {
      const saved = JSON.parse(localStorage.getItem("elfin_game_settings_v1") || "{}");
      if (saved.textLang === "zh" || saved.textLang === "en") return saved.textLang;
    } catch (err) {}
    return "en";
  }

  function tBag(key) {
    const lang = getLang();
    if (window.ElfinLang && typeof window.ElfinLang.t === "function") {
      return window.ElfinLang.t(key, lang);
    }
    return key;
  }

  function loadAudioVolume() {
    try {
      const saved = JSON.parse(localStorage.getItem(AUDIO_SETTINGS_KEY) || "{}");
      return typeof saved.sfxVolume === "number" ? saved.sfxVolume : 0.7;
    } catch (err) {
      return 0.7;
    }
  }

  const sfxHover = document.getElementById("sfxHover");
  const sfxClick = document.getElementById("sfxClick");
  const sfxVol = loadAudioVolume();
  if (sfxHover) sfxHover.volume = sfxVol;
  if (sfxClick) sfxClick.volume = sfxVol;

  function playSfx(el) {
    if (!el || sfxVol <= 0) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  const playHover = () => playSfx(sfxHover);
  const playClick = () => playSfx(sfxClick);

  /* ================= 3. 背包資料讀取、堆疊整理與預留接收接口 ================= */
  function loadBagItems() {
    try {
      const raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {}

    // 預設先放 1 筆測試用物品，方便排版與對話框測試
    const initial = ["chocolate-cake"];
    saveBagItems(initial);
    return initial;
  }

  function saveBagItems(items) {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {}
  }

  // 將相同 itemId 合併堆疊，回傳 [{ id, count }, ...]
  function getStackedItems(rawItems = loadBagItems()) {
    const map = new Map();
    rawItems.forEach((id) => {
      if (!ITEM_CATALOG[id]) return;
      map.set(id, (map.get(id) || 0) + 1);
    });
    return Array.from(map.entries())
      .slice(0, TOTAL_SLOTS)
      .map(([id, count]) => ({ id, count }));
  }

  // 預留給未來信箱領禮物、商店買東西使用的接收器
  function addItemToBag(itemId) {
    if (!ITEM_CATALOG[itemId]) return false;
    const current = loadBagItems();
    const stacked = getStackedItems(current);
    const alreadyExists = stacked.some((entry) => entry.id === itemId);

    // 若背包沒有同款物品且 18 格已滿，才無法放入
    if (!alreadyExists && stacked.length >= TOTAL_SLOTS) return false;

    current.push(itemId);
    saveBagItems(current);
    renderGrid();
    return true;
  }

  window.ElfinBag = {
    catalog: ITEM_CATALOG,
    getItems: loadBagItems,
    getStackedItems,
    addItem: addItemToBag
  };

  /* ================= 4. 取得畫面元素 ================= */
  const bagCard = document.getElementById("bagCard");
  const bagGrid = document.getElementById("bagGrid");
  const btnCloseBag = document.getElementById("btnCloseBag");
  const itemBubble = document.getElementById("itemBubble");
  const bubbleDesc = document.getElementById("bubbleDesc");
  const btnBubbleYes = document.getElementById("btnBubbleYes");
  const btnBubbleLater = document.getElementById("btnBubbleLater");
  const bagToast = document.getElementById("bagToast");

  let selectedIndex = null;
  let toastTimer = null;

  function showToast(msg) {
    bagToast.textContent = msg;
    bagToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      bagToast.hidden = true;
    }, 1800);
  }

  /* ================= 5. 渲染 18 個圓形格子（相同物品自動堆疊） ================= */
  function renderGrid() {
    const lang = getLang();
    const stackedItems = getStackedItems();
    bagGrid.innerHTML = "";

    for (let i = 0; i < TOTAL_SLOTS; i++) {
      const entry = stackedItems[i] || null;
      const itemData = entry ? ITEM_CATALOG[entry.id] : null;

      const cell = document.createElement("div");
      cell.className = "bag-slot-cell";

      const slotBtn = document.createElement("button");
      slotBtn.type = "button";
      slotBtn.className = "bag-slot-btn";
      slotBtn.dataset.index = String(i);

      const nameEl = document.createElement("span");
      nameEl.className = "bag-slot-name";

      if (itemData) {
        slotBtn.classList.add("has-item");
        if (selectedIndex === i) slotBtn.classList.add("is-selected");

        const img = document.createElement("img");
        img.className = "bag-slot-img";
        img.src = itemData.icon;
        img.alt = itemData.name[lang] || itemData.name.en;
        img.draggable = false;
        slotBtn.appendChild(img);

        // 數量 2（含）以上才在右下角標註數字；1 個不標註
        if (entry.count >= 2) {
          const countBadge = document.createElement("span");
          countBadge.className = "bag-slot-count";
          countBadge.textContent = String(entry.count);
          slotBtn.appendChild(countBadge);
        }

        nameEl.textContent = itemData.name[lang] || itemData.name.en;

        slotBtn.addEventListener("mouseenter", playHover);
        slotBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          playClick();
          openItemBubble(i, itemData, slotBtn);
        });
      } else {
        slotBtn.disabled = true;
        nameEl.textContent = "";
      }

      cell.appendChild(slotBtn);
      cell.appendChild(nameEl);
      bagGrid.appendChild(cell);
    }
  }

  /* ================= 6. 點擊物品對話氣泡定位與互動 ================= */
  function closeItemBubble() {
    selectedIndex = null;
    itemBubble.hidden = true;
    bagGrid.querySelectorAll(".bag-slot-btn.is-selected").forEach((el) => {
      el.classList.remove("is-selected");
    });
  }

  function openItemBubble(index, itemData, slotBtn) {
    if (selectedIndex === index && !itemBubble.hidden) {
      closeItemBubble();
      return;
    }

    closeItemBubble();
    selectedIndex = index;
    slotBtn.classList.add("is-selected");

    const lang = getLang();
    bubbleDesc.textContent = itemData.desc[lang] || itemData.desc.en;

    const col = index % 6; // 0~5
    const isRightHalf = col >= 3;
    itemBubble.classList.toggle("align-left", isRightHalf);

    // 先顯示再依格子位置精準對位
    itemBubble.hidden = false;

    const cardRect = bagCard.getBoundingClientRect();
    const slotRect = slotBtn.getBoundingClientRect();
    const bubbleRect = itemBubble.getBoundingClientRect();

    let leftPx = isRightHalf
      ? slotRect.left - cardRect.left - bubbleRect.width - cardRect.width * 0.022
      : slotRect.right - cardRect.left + cardRect.width * 0.022;

    let topPx = slotRect.top - cardRect.top - bubbleRect.height * 0.25;

    // 邊界保護：避免超出米色卡片外
    const margin = cardRect.width * 0.02;
    leftPx = Math.max(margin, Math.min(leftPx, cardRect.width - bubbleRect.width - margin));
    topPx = Math.max(margin, Math.min(topPx, cardRect.height - bubbleRect.height - margin));

    itemBubble.style.left = `${(leftPx / cardRect.width) * 100}%`;
    itemBubble.style.top = `${(topPx / cardRect.height) * 100}%`;
  }

  btnBubbleYes.addEventListener("mouseenter", playHover);
  btnBubbleYes.addEventListener("click", (e) => {
    e.stopPropagation();
    playClick();

    const stackedItems = getStackedItems();
    const entry = selectedIndex !== null ? stackedItems[selectedIndex] : null;
    const itemData = entry ? ITEM_CATALOG[entry.id] : null;
    if (itemData) {
      const lang = getLang();
      const itemName = itemData.name[lang] || itemData.name.en;
      // 測試階段：先保留物品不移除，方便反覆測試點選
      showToast(tBag("bagUsedTestHint").replace("{name}", itemName));
    }
    closeItemBubble();
  });

  btnBubbleLater.addEventListener("mouseenter", playHover);
  btnBubbleLater.addEventListener("click", (e) => {
    e.stopPropagation();
    playClick();
    closeItemBubble();
  });

  /* ================= 7. 關閉背包（通知 room.html 控制器） ================= */
  function requestCloseBag() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = "room.html";
    }
  }

  btnCloseBag.addEventListener("mouseenter", playHover);
  btnCloseBag.addEventListener("click", () => {
    playClick();
    requestCloseBag();
  });

  document.addEventListener("click", (e) => {
    if (!itemBubble.hidden && !itemBubble.contains(e.target)) {
      closeItemBubble();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!itemBubble.hidden) {
        closeItemBubble();
      } else {
        requestCloseBag();
      }
    }
  });

  // 監聽來自 room.html 透過 postMessage 傳來的物品接收指令
  window.addEventListener("message", (event) => {
    if (event.data && event.data.type === "BAG_ADD_ITEM" && event.data.itemId) {
      addItemToBag(event.data.itemId);
    }
  });

  /* ================= 8. 啟動初始化 ================= */
  document.addEventListener("DOMContentLoaded", () => {
    if (window.self === window.top) {
      document.body.classList.add("is-standalone");
    }
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    renderGrid();
  });
})();
