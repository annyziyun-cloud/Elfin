(() => {
  /* ================= 1. 常數、物品對照與 2 封測試信 ================= */
  const STORAGE_KEYS = {
    mails: "elfin_mailbox_data_v1",
    bag: "elfin_bag_items_v1",
    audio: "elfin_audio_settings_v2",
    lang: "elfin_game_settings_v1"
  };

  const BAG_MAX_SLOTS = 18;
  const MIN_VISIBLE_ROWS = 6;

  // 隨附物品圖示對照（與 js/bag.js 保持一致）
  const ITEM_ICON_MAP = {
    "chocolate-cake": "assets/images/bag/chocolate-cake.png"
  };

  // 預設 2 封測試信件（第 1 封附巧克力蛋糕、第 2 封純文字通知）
  const DEFAULT_TEST_MAILS = [
    {
      id: "mail-dad-cake",
      title: {
        en: "A Sweet Treat for You",
        zh: "爸爸寄來的點心"
      },
      sender: {
        en: "Dad",
        zh: "爸爸"
      },
      body: {
        en: "I passed by the bakery on my way back and bought your favorite chocolate cake.\n\nRemember to take a break and enjoy it whenever you feel tired!",
        zh: "回程路上經過點心店，順手買了你最喜歡的巧克力蛋糕。\n\n練習累了的時候記得休息一下，好好享用喔！"
      },
      attachments: ["chocolate-cake"],
      read: false,
      claimed: false
    },
    {
      id: "mail-academy-notice",
      title: {
        en: "Welcome to Your New Room",
        zh: "純文字通知信"
      },
      sender: {
        en: "Aurelia Office",
        zh: "奧蕾莉亞管理處"
      },
      body: {
        en: "Welcome! Your room has been prepared.\n\nDon't forget to check your mailbox regularly for letters, academy notices, and special gifts.",
        zh: "歡迎入住！你的房間已經整理完畢。\n\n別忘了常來查看信箱，未來會有來自家人、朋友與學院的重要信件寄到這裡喔。"
      },
      attachments: [],
      read: false,
      claimed: true
    }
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

  function tMail(key) {
    const lang = getLang();
    if (window.ElfinLang && typeof window.ElfinLang.t === "function") {
      return window.ElfinLang.t(key, lang);
    }
    return key;
  }

  function pickText(obj) {
    if (typeof obj === "string") return obj;
    const lang = getLang();
    return obj?.[lang] || obj?.en || obj?.zh || "";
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

  /* ================= 3. 信箱與背包 localStorage 讀寫 ================= */
  function loadMails() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.mails);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {}

    const initial = JSON.parse(JSON.stringify(DEFAULT_TEST_MAILS));
    saveMails(initial);
    return initial;
  }

  function saveMails(mails) {
    try {
      localStorage.setItem(STORAGE_KEYS.mails, JSON.stringify(mails));
    } catch (err) {}
    syncUnreadDotToRoom(mails);
  }

  function hasUnclaimedItems(mail) {
    return Array.isArray(mail.attachments) && mail.attachments.length > 0 && !mail.claimed;
  }

  function syncUnreadDotToRoom(mails) {
    const hasUnread = mails.some((m) => !m.read);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "MAILBOX_UPDATE_UNREAD", hasUnread }, "*");
    }
  }

  // 直接將領取的物品寫入背包 localStorage（elfin_bag_items_v1）
  function pushItemsToBag(itemIds) {
    if (!Array.isArray(itemIds) || itemIds.length === 0) return { ok: true };
    let bagItems = [];
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.bag) || "[]");
      if (Array.isArray(parsed)) bagItems = parsed;
    } catch (err) {}

    // 相同物品可堆疊，只需檢查「不同種類物品總數」是否超過 18 格
    const uniqueTypes = new Set([...bagItems, ...itemIds]);
    if (uniqueTypes.size > BAG_MAX_SLOTS) {
      return { ok: false, reason: "full" };
    }

    bagItems.push(...itemIds);
    try {
      localStorage.setItem(STORAGE_KEYS.bag, JSON.stringify(bagItems));
    } catch (err) {}
    return { ok: true };
  }

  // 預留未來劇情／事件寄新信件的接口
  window.ElfinMailbox = {
    getMails: loadMails,
    addMail(mailObj) {
      const mails = loadMails();
      mails.unshift(mailObj);
      saveMails(mails);
      renderCurrentView();
    }
  };

  /* ================= 4. 取得畫面元素與狀態 ================= */
  const listView = document.getElementById("mailListView");
  const listScroll = document.getElementById("mailListScroll");
  const detailView = document.getElementById("mailDetailView");
  const detailTitle = document.getElementById("detailTitle");
  const detailSender = document.getElementById("detailSender");
  const detailBody = document.getElementById("detailBody");
  const detailAttachments = document.getElementById("detailAttachments");

  const btnClose = document.getElementById("btnCloseMail");
  const btnBack = document.getElementById("btnMailBack");
  const btnPrimary = document.getElementById("btnMailPrimary");
  const btnTrash = document.getElementById("btnMailTrash");
  const toastEl = document.getElementById("mailToast");

  let activeMailId = null; // null 表示在列表頁；有值表示在內文頁
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2000);
  }

  /* ================= 5. 渲染列表頁與內文頁 ================= */
  function renderListView() {
    const mails = loadMails();
    activeMailId = null;

    listView.hidden = false;
    detailView.hidden = true;
    btnBack.hidden = true;

    btnPrimary.textContent = tMail("mailBtnReadClaimAll");
    btnPrimary.disabled = mails.length === 0;

    listScroll.innerHTML = "";

    mails.forEach((mail) => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "mail-row is-filled";

      if (!mail.read) {
        const dot = document.createElement("span");
        dot.className = "mail-unread-dot";
        dot.setAttribute("aria-hidden", "true");
        row.appendChild(dot);
      }

      const titleSpan = document.createElement("span");
      titleSpan.className = "mail-row-title";
      titleSpan.textContent = pickText(mail.title);

      const senderSpan = document.createElement("span");
      senderSpan.className = "mail-row-sender";
      senderSpan.textContent = `${tMail("mailFromPrefix")}${pickText(mail.sender)}`;

      row.appendChild(titleSpan);
      row.appendChild(senderSpan);

      row.addEventListener("mouseenter", playHover);
      row.addEventListener("click", () => {
        playClick();
        openMailDetail(mail.id);
      });

      listScroll.appendChild(row);
    });

    // 若信件數少於 6 封，補上淺色空白列維持畫面美觀
    const emptyCount = Math.max(0, MIN_VISIBLE_ROWS - mails.length);
    for (let i = 0; i < emptyCount; i++) {
      const emptyRow = document.createElement("div");
      emptyRow.className = "mail-row is-empty";
      emptyRow.setAttribute("aria-hidden", "true");
      listScroll.appendChild(emptyRow);
    }
  }

  function openMailDetail(mailId) {
    const mails = loadMails();
    const target = mails.find((m) => m.id === mailId);
    if (!target) {
      renderListView();
      return;
    }

    // 開啟信件即標記為已讀，紅點消失
    if (!target.read) {
      target.read = true;
      saveMails(mails);
    }

    activeMailId = mailId;
    listView.hidden = true;
    detailView.hidden = false;
    btnBack.hidden = false;

    detailTitle.textContent = pickText(target.title);
    detailSender.textContent = `${tMail("mailFromPrefix")}${pickText(target.sender)}`;
    detailBody.textContent = pickText(target.body);

    const items = Array.isArray(target.attachments) ? target.attachments : [];
    detailAttachments.innerHTML = "";

    if (items.length > 0) {
      detailAttachments.hidden = false;
      items.forEach((itemId) => {
        const slot = document.createElement("div");
        slot.className = `attachment-slot${target.claimed ? " is-claimed" : ""}`;

        const img = document.createElement("img");
        img.src = ITEM_ICON_MAP[itemId] || "";
        img.alt = itemId;
        img.draggable = false;
        slot.appendChild(img);

        if (target.claimed) {
          const tag = document.createElement("span");
          tag.className = "attachment-claimed-tag";
          tag.textContent = tMail("mailBtnClaimed");
          slot.appendChild(tag);
        }

        detailAttachments.appendChild(slot);
      });

      btnPrimary.textContent = target.claimed ? tMail("mailBtnClaimed") : tMail("mailBtnClaimAll");
      btnPrimary.disabled = Boolean(target.claimed);
    } else {
      // 沒有隨附物品時不顯示框格
      detailAttachments.hidden = true;
      btnPrimary.textContent = tMail("mailBtnClaimAll");
      btnPrimary.disabled = true;
    }
  }

  function renderCurrentView() {
    if (activeMailId) {
      openMailDetail(activeMailId);
    } else {
      renderListView();
    }
  }

  /* ================= 6. 領取與刪除防呆邏輯 ================= */
  btnPrimary.addEventListener("mouseenter", playHover);
  btnPrimary.addEventListener("click", () => {
    playClick();
    const mails = loadMails();

    // 內文頁：領取目前這封信的物品
    if (activeMailId) {
      const target = mails.find((m) => m.id === activeMailId);
      if (!target || !hasUnclaimedItems(target)) {
        showToast(tMail("mailNothingToClaim"));
        return;
      }

      const res = pushItemsToBag(target.attachments);
      if (!res.ok) {
        showToast(tMail("mailBagFullToast"));
        return;
      }

      target.claimed = true;
      saveMails(mails);
      openMailDetail(activeMailId);
      showToast(tMail("mailClaimedToast"));
      return;
    }

    // 列表頁：一鍵已讀並領取所有隨附物品
    const pendingItems = [];
    let anyChanged = false;

    mails.forEach((m) => {
      if (!m.read) {
        m.read = true;
        anyChanged = true;
      }
      if (hasUnclaimedItems(m)) {
        pendingItems.push(...m.attachments);
      }
    });

    if (pendingItems.length > 0) {
      const res = pushItemsToBag(pendingItems);
      if (!res.ok) {
        saveMails(mails);
        renderListView();
        showToast(tMail("mailBagFullToast"));
        return;
      }

      mails.forEach((m) => {
        if (hasUnclaimedItems(m)) m.claimed = true;
      });
      saveMails(mails);
      renderListView();
      showToast(tMail("mailClaimedToast"));
    } else {
      if (anyChanged) {
        saveMails(mails);
        renderListView();
      }
      showToast(tMail("mailNothingToClaim"));
    }
  });

  btnTrash.addEventListener("mouseenter", playHover);
  btnTrash.addEventListener("click", () => {
    playClick();
    const mails = loadMails();

    // 內文頁：刪除目前打開的這封信（防呆：未領取物品不可刪）
    if (activeMailId) {
      const target = mails.find((m) => m.id === activeMailId);
      if (!target) return;

      if (hasUnclaimedItems(target)) {
        showToast(tMail("mailUnclaimedWarn"));
        return;
      }

      const remaining = mails.filter((m) => m.id !== activeMailId);
      saveMails(remaining);
      renderListView();
      showToast(tMail("mailDeletedToast"));
      return;
    }

    // 列表頁：若有未領取物品先做防呆保護，只刪除「已讀且已領取」的信件
    const hasAnyUnclaimed = mails.some((m) => hasUnclaimedItems(m));
    const deletableCount = mails.filter((m) => m.read && !hasUnclaimedItems(m)).length;

    if (deletableCount === 0) {
      showToast(hasAnyUnclaimed ? tMail("mailUnclaimedWarn") : tMail("mailNoDeletableToast"));
      return;
    }

    const remaining = mails.filter((m) => !(m.read && !hasUnclaimedItems(m)));
    saveMails(remaining);
    renderListView();
    showToast(hasAnyUnclaimed ? tMail("mailUnclaimedWarn") : tMail("mailBatchDeletedToast"));
  });

  /* ================= 7. 返回列表與關閉信箱 ================= */
  btnBack.addEventListener("mouseenter", playHover);
  btnBack.addEventListener("click", () => {
    playClick();
    renderListView();
  });

  function requestCloseMailbox() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = "room.html";
    }
  }

  btnClose.addEventListener("mouseenter", playHover);
  btnClose.addEventListener("click", () => {
    playClick();
    requestCloseMailbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      playClick();
      requestCloseMailbox();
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
    syncUnreadDotToRoom(loadMails());
    renderListView();
  });
})();
