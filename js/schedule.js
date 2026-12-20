(() => {
  /* ================= 1. 常數與環境設定 ================= */
  const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
  const SCHEDULE_STATE_KEY = "elfin_schedule_state_v1";
  const CURRENT_SAVE_KEY = "elfin_current_save_data";
  const ROOM_PAGE_URL = "room.html";

  const IS_IN_ROOM_IFRAME = window.parent && window.parent !== window;

  const STRESS_INITIAL = 50;
  const STRESS_MAX = 100;
  const STAT_KEYS_BASIC = ["knowledge", "craft", "charm", "physique", "perception"];

  const STAT_LABELS = {
    knowledge: "學識",
    craft: "技藝",
    charm: "魅力",
    physique: "體魄",
    perception: "感知",
    element: "元素",
    barrier: "結界",
    healing: "治癒(?)"
  };

  const STAT_ICONS = {
    knowledge: "assets/images/talents/icon-knowledge.png",
    craft: "assets/images/talents/icon-craft.png",
    charm: "assets/images/talents/icon-charm.png",
    physique: "assets/images/talents/icon-physique.png",
    perception: "assets/images/talents/icon-perception.png",
    element: "assets/images/talents/icon-element.png",
    barrier: "assets/images/talents/icon-barrier.png"
  };

  // 取得課程加最多的主要數值（藝術概論、進階美學指定顯示感知）
  function getPrimaryStatKey(course) {
    if (!course) return null;
    if (course.id === "bc_art0" || course.id === "ac_aes") return "perception";
    if (!course.stats) return null;

    let bestKey = null;
    let bestVal = 0;
    Object.entries(course.stats).forEach(([k, val]) => {
      if (val > bestVal && STAT_ICONS[k]) {
        bestVal = val;
        bestKey = k;
      }
    });
    return bestKey;
  }

  const ACADEMY_BONUS_STATS = {
    element: ["element", "craft", "perception"],
    barrier: ["barrier", "knowledge", "perception"],
    military: ["physique", "element", "barrier"]
  };

  const ACADEMY_NAMES = {
    none: "未入學",
    element: "元素學院",
    barrier: "結界學院",
    military: "邊境軍校"
  };

  /* ================= 2. 完整課程、實習、日常資料庫 ================= */
  const COURSES = [
    // --- 第一階段（5-8歲）基礎魔法 ---
    { id: "bm_el_1", tab: "magic", tier: "basic", name: "基礎元素 (一)", target: 20, nextId: "bm_el_2", stress: 5, stats: { knowledge: -2, craft: 3, charm: 2, physique: -2, perception: 2, element: 5 } },
    { id: "bm_el_2", tab: "magic", tier: "basic", name: "基礎元素 (二)", target: 20, nextId: "bm_el_3", prevId: "bm_el_1", stress: 5, stats: { knowledge: -2, craft: 3, charm: 2, physique: -2, perception: 2, element: 8 } },
    { id: "bm_el_3", tab: "magic", tier: "basic", name: "基礎元素 (三)", target: 10, prevId: "bm_el_2", stress: 5, stats: { knowledge: -3, craft: 5, charm: 3, physique: -2, perception: 3, element: 10 } },

    { id: "bm_ba_1", tab: "magic", tier: "basic", name: "基礎結界 (一)", target: 20, nextId: "bm_ba_2", stress: 5, stats: { knowledge: 3, craft: -2, charm: 2, physique: -2, perception: 2, barrier: 5 } },
    { id: "bm_ba_2", tab: "magic", tier: "basic", name: "基礎結界 (二)", target: 20, nextId: "bm_ba_3", prevId: "bm_ba_1", stress: 5, stats: { knowledge: 3, craft: -2, charm: 2, physique: -2, perception: 2, barrier: 8 } },
    { id: "bm_ba_3", tab: "magic", tier: "basic", name: "基礎結界 (三)", target: 10, prevId: "bm_ba_2", stress: 5, stats: { knowledge: 5, craft: -3, charm: 3, physique: -2, perception: 3, barrier: 10 } },

    // --- 第二階段（9-12歲起）進階魔法 ---
    { id: "am_el_1", tab: "magic", tier: "adv_magic", minAge: 9, reqCert: "cert_basic_el", name: "高級元素 (一)", target: 15, nextId: "am_el_2", stress: 8, stats: { knowledge: -4, craft: 6, charm: 4, physique: -4, perception: 4, element: 14 } },
    { id: "am_el_2", tab: "magic", tier: "adv_magic", minAge: 9, prevId: "am_el_1", name: "高級元素 (二)", target: 15, stress: 8, stats: { knowledge: -5, craft: 8, charm: 5, physique: -5, perception: 5, element: 18 } },

    { id: "am_ba_1", tab: "magic", tier: "adv_magic", minAge: 9, reqCert: "cert_basic_ba", name: "高級結界 (一)", target: 15, nextId: "am_ba_2", stress: 8, stats: { knowledge: 6, craft: -4, charm: 4, physique: -4, perception: 4, barrier: 14 } },
    { id: "am_ba_2", tab: "magic", tier: "adv_magic", minAge: 9, prevId: "am_ba_1", name: "高級結界 (二)", target: 15, stress: 8, stats: { knowledge: 8, craft: -5, charm: 5, physique: -5, perception: 5, barrier: 18 } },

    // --- 第一階段（5-8歲）基礎課程 ---
    { id: "bc_phy_1", tab: "course", tier: "basic", name: "體能訓練 (一)", target: 12, nextId: "bc_phy_2", stress: 5, stats: { charm: 1, physique: 2 } },
    { id: "bc_phy_2", tab: "course", tier: "basic", name: "體能訓練 (二)", prevId: "bc_phy_1", stress: 5, stats: { knowledge: -1, charm: 1, physique: 5 } },
    { id: "bc_mil", tab: "course", tier: "basic", academies: ["military"], name: "軍訓", stress: 5, stats: { knowledge: -5, charm: 2, physique: 12 } },
    { id: "bc_art0", tab: "course", tier: "basic", name: "藝術概論", stress: 5, stats: { craft: 2, perception: 2 } },
    { id: "bc_art_1", tab: "course", tier: "basic", name: "美術 (一)", target: 12, nextId: "bc_art_2", stress: 5, stats: { craft: 2, perception: 4 } },
    { id: "bc_art_2", tab: "course", tier: "basic", name: "美術 (二)", prevId: "bc_art_1", stress: 5, stats: { craft: 2, charm: -2, physique: -2, perception: 8 } },
    { id: "bc_mus_1", tab: "course", tier: "basic", name: "音樂 (一)", target: 12, nextId: "bc_mus_2", stress: 5, stats: { craft: 4, charm: 2 } },
    { id: "bc_mus_2", tab: "course", tier: "basic", name: "音樂 (二)", prevId: "bc_mus_1", stress: 5, stats: { craft: 8, charm: 2, physique: -2, perception: -2 } },
    { id: "bc_hum_1", tab: "course", tier: "basic", name: "人文 (一)", target: 12, nextId: "bc_hum_2", stress: 5, stats: { knowledge: 5, charm: 3, physique: -1 } },
    { id: "bc_hum_2", tab: "course", tier: "basic", name: "人文 (二)", prevId: "bc_hum_1", stress: 5, stats: { knowledge: 8, craft: -2, charm: 5, physique: -2, perception: -2 } },
    { id: "bc_pot_1", tab: "course", tier: "basic", name: "基礎魔藥學 (一)", target: 12, nextId: "bc_pot_2", stress: 5, stats: { knowledge: 1, craft: 5, charm: -3, perception: 5 } },
    { id: "bc_pot_2", tab: "course", tier: "basic", name: "基礎魔藥學 (二)", prevId: "bc_pot_1", stress: 5, stats: { knowledge: 1, craft: 8, charm: -6, perception: 8 } },

    // --- 第二階段（9歲後自動開啟，13歲後保留續修）進階課程 ---
    { id: "ac_phy_1", tab: "course", tier: "advanced", minAge: 9, name: "進階體能 (一)", target: 12, nextId: "ac_phy_2", stress: 8, stats: { knowledge: -2, charm: 2, physique: 8 } },
    { id: "ac_phy_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_phy_1", name: "進階體能 (二)", stress: 8, stats: { knowledge: -3, charm: 3, physique: 12, perception: -2 } },
    { id: "ac_mil", tab: "course", tier: "advanced", minAge: 9, academies: ["military"], name: "實戰軍訓", stress: 8, stats: { knowledge: -8, charm: 3, physique: 18, perception: -2 } },
    { id: "ac_aes", tab: "course", tier: "advanced", minAge: 9, name: "進階美學", stress: 8, stats: { craft: 6, physique: -2, perception: 6 } },
    { id: "ac_art_1", tab: "course", tier: "advanced", minAge: 9, name: "進階美術 (一)", target: 12, nextId: "ac_art_2", stress: 8, stats: { craft: 5, charm: -3, physique: -3, perception: 12 } },
    { id: "ac_art_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_art_1", name: "進階美術 (二)", stress: 8, stats: { craft: 7, charm: -5, physique: -4, perception: 16 } },
    { id: "ac_mus_1", tab: "course", tier: "advanced", minAge: 9, name: "進階音樂 (一)", target: 12, nextId: "ac_mus_2", stress: 8, stats: { craft: 12, charm: 5, physique: -3, perception: -3 } },
    { id: "ac_mus_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_mus_1", name: "進階音樂 (二)", stress: 8, stats: { craft: 16, charm: 7, physique: -4, perception: -5 } },
    { id: "ac_hum_1", tab: "course", tier: "advanced", minAge: 9, name: "進階人文 (一)", target: 12, nextId: "ac_hum_2", stress: 8, stats: { knowledge: 12, craft: -3, charm: 7, physique: -3, perception: -3 } },
    { id: "ac_hum_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_hum_1", name: "進階人文 (二)", stress: 8, stats: { knowledge: 16, craft: -4, charm: 10, physique: -5, perception: -4 } },
    { id: "ac_pot_1", tab: "course", tier: "advanced", minAge: 9, name: "進階魔藥學 (一)", target: 12, nextId: "ac_pot_2", stress: 8, stats: { knowledge: 3, craft: 12, charm: -8, physique: -2, perception: 12 } },
    { id: "ac_pot_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_pot_1", name: "進階魔藥學 (二)", stress: 8, stats: { knowledge: 5, craft: 16, charm: -12, physique: -3, perception: 16 } },

    // --- 第三階段（13歲後開啟）專精課程 ---
    { id: "sp_bake", tab: "course", tier: "spec", minAge: 13, academies: ["element"], reqStats: { craft: 450 }, name: "烘焙專精", target: 15, stress: 10, stats: { knowledge: -12, craft: 25, charm: 5, physique: -10, element: 10 } },
    { id: "sp_pot", tab: "course", tier: "spec", minAge: 13, academies: ["element", "barrier"], reqStats: { perception: 450, craft: 450 }, name: "魔藥學專精", target: 20, stress: 10, stats: { knowledge: 8, craft: 22, charm: -18, physique: -10, perception: 22 } },
    { id: "sp_weap", tab: "course", tier: "spec", minAge: 13, academies: ["military"], reqStats: { craft: 450, physique: 450 }, name: "武器專精", target: 15, stress: 10, stats: { knowledge: -15, craft: 24, charm: -15, physique: 24, perception: -8 } },
    { id: "sp_hist", tab: "course", tier: "spec", minAge: 13, academies: ["barrier", "military"], reqStats: { knowledge: 600 }, name: "歷史專精", target: 12, stress: 10, stats: { knowledge: 26, craft: -15, charm: 12, physique: -15 } },
    { id: "sp_art", tab: "course", tier: "spec", minAge: 13, academies: ["element", "barrier"], reqStats: { perception: 450, craft: 300 }, name: "藝術專精", target: 20, stress: 10, stats: { knowledge: -12, craft: 16, charm: 10, physique: -15, perception: 24 } },

    // --- 實習（9歲後開啟） ---
    { id: "in_pot", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "魔藥店實習", target: 15, gold: 25, stress: 6, stats: { craft: 4, charm: -5, physique: -3, perception: 3 } },
    { id: "in_thea", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_mus_1", name: "劇團演出", target: 30, gold: 24, stress: 6, stats: { knowledge: -5, charm: 4, physique: -4, perception: 3 } },
    { id: "in_clin", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "診所實習", target: 15, gold: 22, stress: 6, stats: { knowledge: 4, charm: -3, physique: -4, healing: 3 } },
    { id: "in_cake", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bm_el_1", name: "甜點店實習", target: 15, gold: 18, stress: 6, stats: { knowledge: -2, craft: 4, charm: 2, physique: -3 } },
    { id: "in_flow", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "花店實習", target: 15, gold: 16, stress: 6, stats: { knowledge: -3, charm: -1, physique: 3, perception: 4 } },
    { id: "in_ta", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_hum_1", name: "學院助教", target: 15, gold: 12, stress: 6, stats: { knowledge: 4, craft: -2, charm: 3, physique: -2 } },
    { id: "in_lib", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_hum_1", name: "圖書館實習", target: 15, gold: 10, stress: 6, stats: { knowledge: 4, physique: -2, perception: 2 } },

    // --- 日常（常態開啟） ---
    { id: "dy_out", tab: "daily", tier: "daily", name: "出遊", cost: 30, stress: -5, randomBasicBonus: 3, desc: "五大基礎數值隨機 +3" },
    { id: "dy_rest", tab: "daily", tier: "daily", name: "休息", stress: -3, randomBasicBonus: 1, desc: "五大基礎數值隨機 +1" }
  ];

  const COURSE_MAP = Object.fromEntries(COURSES.map((c) => [c.id, c]));

  /* ================= 3. 初始狀態與存檔同步 ================= */
  function createInitialState() {
    return {
      age: 5,
      weekInYear: 1,
      totalWeeksDone: 0,
      academyId: "element",
      gold: 0,
      stress: STRESS_INITIAL,
      isSick: false,
      stage1BonusApplied: false,
      stats: {
        knowledge: 80,
        craft: 80,
        charm: 80,
        physique: 80,
        perception: 80,
        element: 20,
        barrier: 20,
        healing: 0
      },
      courseCounts: {},
      certs: []
    };
  }

  let state = loadState();
  let activeTab = "magic";
  let weekPlan = Array(7).fill(null);
  let isDetailMode = false;

  function loadState() {
    try {
      const raw = localStorage.getItem(SCHEDULE_STATE_KEY);
      if (raw) return { ...createInitialState(), ...JSON.parse(raw) };
    } catch (err) {}
    return createInitialState();
  }

  function saveState() {
    try {
      localStorage.setItem(SCHEDULE_STATE_KEY, JSON.stringify(state));
      const prev = JSON.parse(localStorage.getItem(CURRENT_SAVE_KEY) || "{}");
      const stage = state.age <= 8 ? 1 : state.age <= 12 ? 2 : 3;
      const weekInStage = state.totalWeeksDone % 12;
      localStorage.setItem(
        CURRENT_SAVE_KEY,
        JSON.stringify({
          ...prev,
          age: state.age,
          stage,
          academyId: state.academyId,
          weekInStage,
          gold: state.gold,
          stress: state.stress,
          isSick: state.isSick,
          talents: {
            base: { ...state.stats },
            bonus: prev.talents?.bonus || {},
            healingStage: state.age >= 6 ? 1 : 0
          }
        })
      );
    } catch (err) {}
  }

  /* ================= 4. 畫面元素與音效 ================= */
  const dom = {
    stage: document.getElementById("scheduleStage"),
    btnBack: document.getElementById("btnBack"),
    btnClose: document.getElementById("btnClose"),
    hudGold: document.getElementById("hudGold"),
    hudStress: document.getElementById("hudStress"),
    hudSickBadge: document.getElementById("hudSickBadge"),
    hudAgeAcademy: document.getElementById("hudAgeAcademy"),
    btnDetailMode: document.getElementById("btnDetailMode"),
    detailModeBanner: document.getElementById("detailModeBanner"),
    weekSlots: document.getElementById("weekSlots"),
    btnClearSlots: document.getElementById("btnClearSlots"),
    btnRunWeek: document.getElementById("btnRunWeek"),
    tabBar: document.getElementById("tabBar"),
    courseList: document.getElementById("courseList"),
    detailModal: document.getElementById("detailModal"),
    detailModalTitle: document.getElementById("detailModalTitle"),
    detailModalProgress: document.getElementById("detailModalProgress"),
    detailModalBody: document.getElementById("detailModalBody"),
    btnDetailClose: document.getElementById("btnDetailClose"),
    resultModal: document.getElementById("resultModal"),
    resultBody: document.getElementById("resultBody"),
    btnResultOk: document.getElementById("btnResultOk"),
    btnTestGold: document.getElementById("btnTestGold"),
    btnTestClinic: document.getElementById("btnTestClinic"),
    btnResetAll: document.getElementById("btnResetAll"),
    sfxHover: document.getElementById("sfxHover"),
    sfxClick: document.getElementById("sfxClick")
  };

  const audioSettings = (() => {
    try {
      return { bgmVolume: 0.5, sfxVolume: 0.7, ...JSON.parse(localStorage.getItem(AUDIO_SETTINGS_KEY) || "{}") };
    } catch (err) {
      return { bgmVolume: 0.5, sfxVolume: 0.7 };
    }
  })();

  if (dom.sfxHover) dom.sfxHover.volume = audioSettings.sfxVolume;
  if (dom.sfxClick) dom.sfxClick.volume = audioSettings.sfxVolume;

  function playSfx(el) {
    if (!el || audioSettings.sfxVolume <= 0) return;
    el.currentTime = 0;
    el.play().catch(() => {});
  }

  /* ================= 5. 課程顯示與鎖定判定 ================= */
  function getPlannedCost() {
    return weekPlan.reduce((sum, id) => sum + (id ? (COURSE_MAP[id]?.cost || 0) : 0), 0);
  }

  function isCourseCompleted(courseId) {
    const c = COURSE_MAP[courseId];
    if (!c || !c.target) return false;
    return (state.courseCounts[courseId] || 0) >= c.target;
  }

  function evaluateCourseStatus(c) {
    if (c.tab === "daily") {
      if (c.cost && state.gold - getPlannedCost() < c.cost) {
        return { visible: true, locked: true, reason: `金幣不足（需 ${c.cost} G）` };
      }
      return { visible: true, locked: false, reason: "" };
    }

    if (state.academyId === "none" && (c.tab === "magic" || c.tab === "course")) {
      return { visible: false, locked: true, reason: "請先完成入學" };
    }
    if (state.age >= 13 && c.tier === "basic") return { visible: false, locked: true, reason: "" };
    if (c.minAge && state.age < c.minAge) return { visible: false, locked: true, reason: "" };
    if (c.academies && !c.academies.includes(state.academyId)) return { visible: false, locked: true, reason: "" };
    if (c.nextId && isCourseCompleted(c.id)) return { visible: false, locked: true, reason: "" };
    if (c.prevId && !isCourseCompleted(c.prevId)) return { visible: false, locked: true, reason: "" };

    if (c.reqCert && !state.certs.includes(c.reqCert)) {
      return { visible: true, locked: true, reason: "需先取得對應基礎魔法證書" };
    }
    if (c.reqCourse && !isCourseCompleted(c.reqCourse)) {
      return { visible: true, locked: true, reason: `需先修滿：${COURSE_MAP[c.reqCourse]?.name || ""}` };
    }
    if (c.reqStats) {
      const lacks = [];
      Object.entries(c.reqStats).forEach(([k, minVal]) => {
        if ((state.stats[k] || 0) < minVal) lacks.push(`${STAT_LABELS[k]} ≥ ${minVal}`);
      });
      if (lacks.length > 0) return { visible: true, locked: true, reason: `前置條件：${lacks.join("、")}` };
    }
    if (c.cost && state.gold - getPlannedCost() < c.cost) {
      return { visible: true, locked: true, reason: `金幣不足（需 ${c.cost} G）` };
    }
    return { visible: true, locked: false, reason: "" };
  }

  /* ================= 6. DETAIL 詳情小卡彈窗 ================= */
  function openCourseDetail(courseId) {
    const c = COURSE_MAP[courseId];
    if (!c) return;
    const status = evaluateCourseStatus(c);
    const count = state.courseCounts[c.id] || 0;

    dom.detailModalTitle.textContent = c.name;
    dom.detailModalProgress.textContent = c.target
      ? `進度：${count} / ${c.target} 堂`
      : (c.tab === "daily" ? "常態活動" : `累計 ${count} 堂（可續修）`);

    const chips = [];
    if (c.desc) chips.push(`<span class="detail-chip chip-pos">${c.desc}</span>`);
    if (c.stats) {
      Object.entries(c.stats).forEach(([k, val]) => {
        const cls = val > 0 ? "chip-pos" : "chip-neg";
        const valText = val > 0 ? `+${val}` : `${val}`;
        if (STAT_ICONS[k]) {
          chips.push(
            `<span class="detail-chip ${cls}" title="${STAT_LABELS[k]}">` +
              `<img class="detail-stat-icon" src="${STAT_ICONS[k]}" alt="${STAT_LABELS[k]}" draggable="false">` +
              `<span>${valText}</span>` +
            `</span>`
          );
        } else {
          chips.push(`<span class="detail-chip ${cls}">${STAT_LABELS[k]} ${valText}</span>`);
        }
      });
    }
    if (c.gold) chips.push(`<span class="detail-chip chip-gold">薪資 +${c.gold} G</span>`);
    if (c.cost) chips.push(`<span class="detail-chip chip-neg">花費 -${c.cost} G</span>`);
    chips.push(`<span class="detail-chip">壓力 ${c.stress > 0 ? `+${c.stress}` : c.stress}</span>`);

    dom.detailModalBody.innerHTML = `
      <div class="detail-tags">${chips.join("")}</div>
      ${status.locked ? `<div class="detail-lock-box">🔒 ${status.reason}</div>` : ""}
    `;
    dom.detailModal.hidden = false;
  }

  function setDetailMode(active) {
    isDetailMode = Boolean(active);
    dom.stage.classList.toggle("is-detail-mode", isDetailMode);
    dom.btnDetailMode.classList.toggle("is-active", isDetailMode);
    dom.btnDetailMode.setAttribute("aria-pressed", String(isDetailMode));
    dom.detailModeBanner.hidden = !isDetailMode;
    renderCourseList();
  }

  /* ================= 7. 畫面渲染 ================= */
  function renderHUD() {
    dom.hudGold.textContent = `${state.gold} G`;
    dom.hudStress.textContent = `${state.stress} / ${STRESS_MAX}`;
    dom.hudStress.classList.toggle("is-high", state.stress >= 80);
    dom.hudSickBadge.hidden = !state.isSick;
    if (dom.hudAgeAcademy) {
      dom.hudAgeAcademy.textContent = `${state.age}歲 W${state.weekInYear} · ${ACADEMY_NAMES[state.academyId] || "未入學"}`;
    }
  }

  function renderWeekSlots() {
    const dayNames = ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
    const filledCount = weekPlan.filter(Boolean).length;
    dom.btnRunWeek.disabled = filledCount < 7;

    dom.weekSlots.innerHTML = "";
    weekPlan.forEach((courseId, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day-slot${courseId ? " is-filled" : ""}`;
      btn.innerHTML = `
        <span class="day-label">${dayNames[idx]}</span>
        <span class="day-pill">${courseId ? COURSE_MAP[courseId].name : ""}</span>
      `;
      if (courseId) {
        btn.addEventListener("click", () => {
          playSfx(dom.sfxClick);
          if (isDetailMode) {
            openCourseDetail(courseId);
          } else {
            weekPlan[idx] = null;
            renderWeekSlots();
            renderCourseList();
          }
        });
      }
      dom.weekSlots.appendChild(btn);
    });
  }

  function renderCourseList() {
    dom.courseList.innerHTML = "";
    const filtered = COURSES.filter((c) => c.tab === activeTab);
    let renderedCount = 0;

    filtered.forEach((c) => {
      const status = evaluateCourseStatus(c);
      if (!status.visible) return;
      renderedCount++;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `course-card${status.locked ? " is-locked" : ""}${isDetailMode ? " is-detail-clickable" : ""}`;
      const primaryKey = getPrimaryStatKey(c);
      const iconHtml = primaryKey
        ? `<img class="course-stat-icon" src="${STAT_ICONS[primaryKey]}" alt="${STAT_LABELS[primaryKey]}" draggable="false">`
        : "";
      btn.innerHTML = `${iconHtml}<span class="course-btn-name">${status.locked ? "🔒 " : ""}${c.name}</span>`;

      btn.addEventListener("mouseenter", () => {
        if (!status.locked || isDetailMode) playSfx(dom.sfxHover);
      });

      btn.addEventListener("click", () => {
        if (isDetailMode) {
          playSfx(dom.sfxClick);
          openCourseDetail(c.id);
          return;
        }
        if (status.locked) return;
        const emptyIdx = weekPlan.findIndex((item) => item === null);
        if (emptyIdx === -1) return;
        playSfx(dom.sfxClick);
        weekPlan[emptyIdx] = c.id;
        renderWeekSlots();
        renderCourseList();
      });

      dom.courseList.appendChild(btn);
    });

    if (renderedCount === 0) {
      const hint = document.createElement("p");
      hint.className = "empty-hint";
      hint.textContent = state.academyId === "none"
        ? "尚未入學，請先回覆入學信件（目前可先安排「日常」）。"
        : "目前年齡階段尚未開放此分類項目。";
      dom.courseList.appendChild(hint);
    }
  }

  function renderAll() {
    renderHUD();
    renderWeekSlots();
    renderCourseList();
  }

  /* ================= 8. 執行本週 7 格結算 ================= */
  function runWeekSchedule() {
    if (weekPlan.some((item) => !item)) return;

    const deltaStats = {};
    let deltaGold = 0;
    const prevStress = state.stress;
    const notes = [];

    weekPlan.forEach((courseId) => {
      const c = COURSE_MAP[courseId];
      if (!c) return;

      state.stress = Math.max(0, Math.min(STRESS_MAX, state.stress + (c.stress || 0)));
      if (state.stress >= STRESS_MAX && !state.isSick) {
        state.isSick = true;
        notes.push("⚠ 壓力達到上限，進入「生病」狀態！生病期間無法獲得正向數值，請前往診所治療。");
      }

      if (c.stats) {
        Object.entries(c.stats).forEach(([k, val]) => {
          const applied = state.isSick && val > 0 ? 0 : val;
          state.stats[k] = Math.max(0, (state.stats[k] || 0) + applied);
          deltaStats[k] = (deltaStats[k] || 0) + applied;
        });
      }

      if (c.randomBasicBonus) {
        const pick = STAT_KEYS_BASIC[Math.floor(Math.random() * STAT_KEYS_BASIC.length)];
        const applied = state.isSick ? 0 : c.randomBasicBonus;
        state.stats[pick] = Math.max(0, (state.stats[pick] || 0) + applied);
        deltaStats[pick] = (deltaStats[pick] || 0) + applied;
      }

      if (c.gold) {
        state.gold += c.gold;
        deltaGold += c.gold;
      }
      if (c.cost) {
        state.gold = Math.max(0, state.gold - c.cost);
        deltaGold -= c.cost;
      }

      if (c.tab !== "daily") {
        const before = state.courseCounts[c.id] || 0;
        const after = before + 1;
        state.courseCounts[c.id] = after;
        if (c.target && before < c.target && after >= c.target) {
          if (c.nextId && COURSE_MAP[c.nextId]) {
            notes.push(`✨ 「${c.name}」修滿！已解鎖「${COURSE_MAP[c.nextId].name}」。`);
          } else {
            notes.push(`✨ 「${c.name}」已達目標堂數（${c.target} 堂）！`);
          }
        }
      }
    });

    state.totalWeeksDone += 1;
    if (state.weekInYear < 3) {
      state.weekInYear += 1;
    } else {
      if (state.age === 8 && !state.stage1BonusApplied && ACADEMY_BONUS_STATS[state.academyId]) {
        state.stage1BonusApplied = true;
        ACADEMY_BONUS_STATS[state.academyId].forEach((k) => {
          const gain = Math.round(state.stats[k] * 0.25);
          state.stats[k] += gain;
          deltaStats[k] = (deltaStats[k] || 0) + gain;
        });
        notes.push(`🎓 第一階段（8歲）結算：${ACADEMY_NAMES[state.academyId]}專屬加成（×1.25）已套用！`);
      }
      state.age += 1;
      state.weekInYear = 1;
    }

    weekPlan = Array(7).fill(null);
    saveState();
    renderAll();

    const statSummary = Object.entries(deltaStats)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `${STAT_LABELS[k]} ${v > 0 ? `+${v}` : v}`)
      .join(" ");
    const goldSummary = deltaGold > 0 ? `+${deltaGold} G` : `${deltaGold} G`;

    dom.resultBody.innerHTML = `
      <p><strong>數值變化：</strong>${statSummary || "無變化"}</p>
      <p><strong>金幣變化：</strong>${goldSummary}（目前 ${state.gold} G）</p>
      <p><strong>壓力變化：</strong>${prevStress} → ${state.stress} / ${STRESS_MAX}</p>
      ${notes.map((n) => `<p>${n}</p>`).join("")}
    `;
    dom.resultModal.hidden = false;
  }

  /* ================= 9. 測試與還原功能 ================= */
  function resetAllToDefault() {
    state = createInitialState();
    weekPlan = Array(7).fill(null);
    setDetailMode(false);
    localStorage.removeItem(SCHEDULE_STATE_KEY);
    saveState();
    renderAll();
  }

  function applyTestPreset(preset) {
    state = createInitialState();
    weekPlan = Array(7).fill(null);
    if (preset === "age5_none") {
      state.academyId = "none";
    } else if (preset === "age9_el") {
      state.age = 9;
      state.totalWeeksDone = 12;
      state.gold = 100;
      state.certs = ["cert_basic_el"];
      state.courseCounts = { bm_el_1: 20, bc_pot_1: 12, bc_mus_1: 12, bc_hum_1: 12 };
    } else if (preset === "age13_el") {
      state.age = 13;
      state.totalWeeksDone = 24;
      state.gold = 200;
      state.certs = ["cert_basic_el", "cert_basic_ba"];
      state.stats = { knowledge: 620, craft: 500, charm: 350, physique: 460, perception: 480, element: 400, barrier: 350, healing: 50 };
      state.courseCounts = { bm_el_1: 20, bc_pot_1: 12, bc_mus_1: 12, bc_hum_1: 12 };
    }
    saveState();
    renderAll();
  }

  /* ================= 10. 事件綁定 ================= */
  function closeSchedule() {
    if (IS_IN_ROOM_IFRAME) {
      window.parent.postMessage({ type: "CLOSE_ROOM_MODULE" }, "*");
    } else {
      window.location.href = ROOM_PAGE_URL;
    }
  }

  [dom.btnBack, dom.btnClose].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("mouseenter", () => playSfx(dom.sfxHover));
    btn.addEventListener("click", () => {
      playSfx(dom.sfxClick);
      setTimeout(closeSchedule, 120);
    });
  });

  dom.btnDetailMode.addEventListener("mouseenter", () => playSfx(dom.sfxHover));
  dom.btnDetailMode.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    setDetailMode(!isDetailMode);
  });

  dom.btnDetailClose.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    dom.detailModal.hidden = true;
  });

  dom.detailModal.addEventListener("click", (e) => {
    if (e.target === dom.detailModal) {
      playSfx(dom.sfxClick);
      dom.detailModal.hidden = true;
    }
  });

  dom.tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSfx(dom.sfxClick);
      activeTab = btn.dataset.tab;
      dom.tabBar.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      renderCourseList();
    });
  });

  dom.btnClearSlots.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    weekPlan = Array(7).fill(null);
    renderWeekSlots();
    renderCourseList();
  });

  dom.btnRunWeek.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    runWeekSchedule();
  });

  dom.btnResultOk.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    dom.resultModal.hidden = true;
  });

  document.querySelectorAll(".dev-btn[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSfx(dom.sfxClick);
      applyTestPreset(btn.dataset.preset);
    });
  });

  dom.btnTestGold.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    state.gold += 100;
    saveState();
    renderAll();
  });

  dom.btnTestClinic.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    state.isSick = false;
    state.stress = STRESS_INITIAL;
    saveState();
    renderHUD();
  });

  dom.btnResetAll.addEventListener("click", () => {
    playSfx(dom.sfxClick);
    resetAllToDefault();
  });

  window.ElfinSchedule = {
    reset: resetAllToDefault,
    getState: () => ({ ...state })
  };

  document.addEventListener("DOMContentLoaded", () => {
    if (window.ElfinLang && typeof window.ElfinLang.apply === "function") {
      window.ElfinLang.apply();
    }
    saveState();
    renderAll();
  });
})();
