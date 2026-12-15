(() => {
  /* ================= 1. 常數與角色資料庫（日後新角色直接加在這裡） ================= */
  const STORAGE_KEYS = {
    social: "elfin_social_state_v1",
    audio: "elfin_audio_settings_v2",
    lang: "elfin_game_settings_v1"
  };

  const MAX_HEARTS = 8;
  const CARDS_PER_PAGE = 3;

  // 角色設定表：isFamily 為 true 時固定 8 心且關係為「家人」
  const CHARACTER_CATALOG = {
    father: {
      id: "father",
      portrait: "assets/images/ch1/dad-smile.png",
      isFamily: true,
      nameKey: "socialFatherName",
      descKey: "socialFatherDesc",
      favoritesKey: "socialFavNone"
    },
    mother: {
      id: "mother",
      portrait: "assets/images/ch1/mom-smile.png",
      isFamily: true,
      nameKey: "socialMotherName",
      descKey: "socialMotherDesc",
      favoritesKey: "socialFavNone"
    }
  };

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

  function tSocial(key) {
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

  /* ================= 3. 社交狀態讀寫與預留擴充接口 ================= */
  function loadSocialState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.social);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.unlocked)) {
          return {
            unlocked: parsed.unlocked,
            affinity: parsed.affinity || {}
          };
        }
      }
    } catch (err) {}

    // 初期只解鎖父親與母親，家人預設好感度滿格（8 心）
    const initial = {
      unlocked: ["father", "mother"],
      affinity: {
        father: MAX_HEARTS,
        mother: MAX_HEARTS
      }
    };
    saveSocialState(initial);
    return initial;
  }

  function saveSocialState(state) {
    try {
      localStorage.setItem(STORAGE_KEYS.social, JSON.stringify(state));
    } catch (err) {}
  }

  function getCharacterAffinity(charId, state = loadSocialState()) {
    const cfg = CHARACTER_CATALOG[charId];
    if (!cfg) return 0;
    if (cfg.isFamily) return MAX_HEARTS;
    const val = Number(state.affinity[charId] || 0);
    return Math.max(0, Math.min(MAX_HEARTS, val));
  }

  function getRelationshipLabel(charId, hearts) {
    const cfg = CHARACTER_CATALOG[charId];
    if (cfg?.isFamily) return tSocial("socialRelFamily");
    if (hearts >= 7) return tSocial("socialRelBestFriend"); // 7–8 心：摯友
    if (hearts >= 3) return tSocial("socialRelFamiliar");   // 3–6 心：熟悉
    return tSocial("socialRelAcquaintance");                // 0–2 心：初識
  }

  // 預留給未來劇情解鎖新角色與增加好感度使用
  window.ElfinSocial = {
    catalog: CHARACTER_CATALOG,
    getState: loadSocialState,
    unlockCharacter(charId) {
      if (!CHARACTER_CATALOG[charId]) return false;
      const state = loadSocialState();
      if (!state.unlocked.includes(charId)) {
        state.unlocked.push(charId);
        if (typeof state.affinity[charId] !== "number") {
          state.affinity[charId] = CHARACTER_CATALOG[charId].isFamily ? MAX_HEARTS : 0;
        }
        saveSocialState(state);
        renderOverview();
      }
      return true;
    },
    addAffinity(charId, delta) {
      const cfg = CHARACTER_CATALOG[charId];
      if (!cfg || cfg.isFamily) return false;
      const state = loadSocialState();
      const next = Math.max(0, Math.min(MAX_HEARTS, (state.affinity[charId] || 0) + delta));
      state.affinity[charId] = next;
      saveSocialState(state);
      return true;
    }
  };

  /* ================= 4. 畫面元素與視圖切換 ================= */
  const overviewView = document.getElementById("socialOverview");
  const detailView = document.getElementById("socialDetail");
  const portraitGrid = document.getElementById("socialPortraitGrid");
  const btnPrevPage = document.getElementById("btnPrevPage");
  const btnNextPage = document.getElementById("btnNextPage");
  const btnClose = document.getElementById("btnCloseSocial");
  const btnBack = document.getElementById("btnSocialBack");

  const detailPortraitImg = document.getElementById("detailPortraitImg");
  const detailName = document.getElementById("detailName");
  const detailDesc = document.getElementById("detailDesc");
  const detailHearts = document.getElementById("detailHearts");
  const detailRelationship = document.getElementById("detailRelationship");
  const detailFavorites = document.getElementById("detailFavorites");

  let currentPage = 0;

  function renderOverview() {
    const state = loadSocialState();
    const unlockedIds = state.unlocked.filter((id) => Boolean(CHARACTER_CATALOG[id]));
    const totalPages = Math.max(1, Math.ceil(unlockedIds.length / CARDS_PER_PAGE));
    currentPage = Math.max(0, Math.min(currentPage, totalPages - 1));

    overviewView.hidden = false;
    detailView.hidden = true;

    btnPrevPage.disabled = currentPage <= 0;
    btnNextPage.disabled = currentPage >= totalPages - 1;

    portraitGrid.innerHTML = "";
    const startIdx = currentPage * CARDS_PER_PAGE;

    for (let i = 0; i < CARDS_PER_PAGE; i++) {
      const charId = unlockedIds[startIdx + i];
      const cfg = charId ? CHARACTER_CATALOG[charId] : null;

      if (cfg) {
        const cardBtn = document.createElement("button");
        cardBtn.type = "button";
        cardBtn.className = "stamp-frame is-clickable";

        const inner = document.createElement("div");
        inner.className = "stamp-inner";

        const img = document.createElement("img");
        img.className = "stamp-portrait-img";
        img.src = cfg.portrait;
        img.alt = tSocial(cfg.nameKey);
        img.draggable = false;

        inner.appendChild(img);
        cardBtn.appendChild(inner);

        cardBtn.addEventListener("mouseenter", playHover);
        cardBtn.addEventListener("click", () => {
          playClick();
          openCharacterDetail(cfg.id);
        });

        portraitGrid.appendChild(cardBtn);
      } else {
        const emptyCard = document.createElement("div");
        emptyCard.className = "stamp-frame";

        const inner = document.createElement("div");
        inner.className = "stamp-inner";

        const label = document.createElement("span");
        label.className = "stamp-empty-text";
        label.textContent = tSocial("socialEmpty");

        inner.appendChild(label);
        emptyCard.appendChild(inner);
        portraitGrid.appendChild(emptyCard);
      }
    }
  }

  function openCharacterDetail(charId) {
    const cfg = CHARACTER_CATALOG[charId];
    if (!cfg) return;

    const hearts = getCharacterAffinity(charId);

    overviewView.hidden = true;
    detailView.hidden = false;

    detailPortraitImg.src = cfg.portrait;
    detailPortraitImg.alt = tSocial(cfg.nameKey);
    detailName.textContent = tSocial(cfg.nameKey);
    detailDesc.textContent = tSocial(cfg.descKey);
    detailRelationship.textContent = getRelationshipLabel(charId, hearts);
    detailFavorites.textContent = cfg.favoritesKey ? tSocial(cfg.favoritesKey) : tSocial("socialFavNone");

    // 繪製 8 顆愛心（實心紅＝已獲得，深棕＝未獲得）
    detailHearts.innerHTML = "";
    for (let i = 0; i < MAX_HEARTS; i++) {
      const span = document.createElement("span");
      span.className = `heart-icon ${i < hearts ? "is-filled" : "is-empty"}`;
      span.innerHTML = `
        <svg viewBox="0 0 28 26" aria-hidden="true">
          <path d="M14 24.2 C 13.4 24.2, 2.2 16.4, 2.2 8.4 C 2.2 4.3, 5.4 1.5, 9.1 1.5 C 11.4 1.5, 13.1 2.7, 14 4.3 C 14.9 2.7, 16.6 1.5, 18.9 1.5 C 22.6 1.5, 25.8 4.3, 25.8 8.4 C 25.8 16.4, 14.6 24.2, 14 24.2 Z" fill="currentColor" stroke="#4a3525" stroke-width="1.3" stroke-linejoin="round"/>
        </svg>
      `;
      detailHearts.appendChild(span);
    }
  }

  /* ================= 5. 事件綁定與關閉視窗 ================= */
  btnPrevPage.addEventListener("mouseenter", playHover);
  btnPrevPage.addEventListener("click", () => {
    if (currentPage <= 0) return;
    playClick();
    currentPage -= 1;
    renderOverview();
  });

  btnNextPage.addEventListener("mouseenter", playHover);
  btnNextPage.addEventListener("click", () => {
    playClick();
    currentPage += 1;
    renderOverview();
  });

  btnBack.addEventListener("mouseenter", playHover);
  btnBack.addEventListener("click", () => {
    playClick();
    renderOverview();
  });

  function requestCloseSocial() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = "room.html";
    }
  }

  btnClose.addEventListener("mouseenter", playHover);
  btnClose.addEventListener("click", () => {
    playClick();
    requestCloseSocial();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      playClick();
      requestCloseSocial();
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
    renderOverview();
  });
})();
