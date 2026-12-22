(() => {
  /* ================= 1. 常數與語系工具 ================= */
  const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
  const SCHEDULE_STATE_KEY = "elfin_schedule_state_v1";
  const CURRENT_SAVE_KEY = "elfin_current_save_data";
  const ROOM_PAGE_URL = "room.html";

  const IS_IN_ROOM_IFRAME = window.parent && window.parent !== window;

  const STRESS_INITIAL = 50;
  const STRESS_MAX = 100;
  const STAT_KEYS_BASIC = ["knowledge", "craft", "charm", "physique", "perception"];

  function getLang() {
    return window.ElfinLang && typeof window.ElfinLang.get === "function"
      ? window.ElfinLang.get()
      : "zh";
  }

  function isEn() {
    return getLang() === "en";
  }

  const STAT_LABELS = {
    zh: {
      knowledge: "學識",
      craft: "技藝",
      charm: "魅力",
      physique: "體魄",
      perception: "感知",
      element: "元素",
      barrier: "結界",
      healing: "治癒(?)"
    },
    en: {
      knowledge: "Intellect",
      craft: "Craft",
      charm: "Charm",
      physique: "Vitality",
      perception: "Perception",
      element: "Elemental",
      barrier: "Barrier",
      healing: "Healing(?)"
    }
  };

  function getStatLabel(key) {
    const lang = isEn() ? "en" : "zh";
    return STAT_LABELS[lang][key] || key;
  }

  const STAT_ICONS = {
    knowledge: "assets/images/talents/icon-knowledge.png",
    craft: "assets/images/talents/icon-craft.png",
    charm: "assets/images/talents/icon-charm.png",
    physique: "assets/images/talents/icon-physique.png",
    perception: "assets/images/talents/icon-perception.png",
    element: "assets/images/talents/icon-element.png",
    barrier: "assets/images/talents/icon-barrier.png"
  };

  const ANIME_SETS = {
    basicmagic: [
      "assets/images/schedule/anime-basicmagic.png",
      "assets/images/schedule/anime-basicmagic2.png"
    ],
    training: [
      "assets/images/schedule/anime-training.png",
      "assets/images/schedule/anime-training2.png"
    ],
    military: [
      "assets/images/schedule/anime-military.png",
      "assets/images/schedule/anime-military2.png"
    ],
    humanities: [
      "assets/images/schedule/anime-humanities.png",
      "assets/images/schedule/anime-humanities2.png"
    ],
    draw: [
      "assets/images/schedule/anime-draw.png",
      "assets/images/schedule/anime-draw2.png"
    ],
    music: [
      "assets/images/schedule/anime-music.png",
      "assets/images/schedule/anime-music2.png"
    ],
    potions: [
      "assets/images/schedule/anime-potions.png",
      "assets/images/schedule/anime-potions2.png"
    ]
  };

  const COURSE_ANIME_MAP = {
    // 基礎與進階魔法
    bm_el_1: "basicmagic", bm_el_2: "basicmagic", bm_el_3: "basicmagic",
    bm_ba_1: "basicmagic", bm_ba_2: "basicmagic", bm_ba_3: "basicmagic",
    am_el_1: "basicmagic", am_el_2: "basicmagic",
    am_ba_1: "basicmagic", am_ba_2: "basicmagic",

    // 體能訓練與進階體能
    bc_phy_1: "training", bc_phy_2: "training",
    ac_phy_1: "training", ac_phy_2: "training",

    // 軍訓與實戰軍訓
    bc_mil: "military", ac_mil: "military",

    // 藝術概論、人文、進階美學、進階人文
    bc_art0: "humanities", bc_hum_1: "humanities", bc_hum_2: "humanities",
    ac_aes: "humanities", ac_hum_1: "humanities", ac_hum_2: "humanities",

    // 美術與進階美術
    bc_art_1: "draw", bc_art_2: "draw",
    ac_art_1: "draw", ac_art_2: "draw",

    // 音樂與進階音樂
    bc_mus_1: "music", bc_mus_2: "music",
    ac_mus_1: "music", ac_mus_2: "music",

    // 基礎與進階魔藥學
    bc_pot_1: "potions", bc_pot_2: "potions",
    ac_pot_1: "potions", ac_pot_2: "potions"
  };

  function getAnimeFrames(courseId) {
    const key = COURSE_ANIME_MAP[courseId];
    return key ? ANIME_SETS[key] : null;
  }

  const CERT_NAMES = {
    cert_basic_el: { zh: "基礎元素證書", en: "Basic Elemental Certificate" },
    cert_basic_ba: { zh: "基礎結界證書", en: "Basic Barrier Certificate" }
  };

  const ACADEMY_BONUS_STATS = {
    element: ["element", "craft", "perception"],
    barrier: ["barrier", "knowledge", "perception"],
    military: ["physique", "element", "barrier"]
  };

  const ACADEMY_NAMES = {
    none: { zh: "未入學", en: "Unenrolled" },
    element: { zh: "元素學院", en: "Academy of Elements" },
    barrier: { zh: "結界學院", en: "Academy of Barriers" },
    military: { zh: "邊境軍校", en: "Frontier Military Academy" }
  };

  /* ================= 2. 完整中英文課程、實習、日常資料庫 ================= */
  const COURSES = [
    // --- 第一階段（5-8歲）基礎魔法 ---
    { id: "bm_el_1", tab: "magic", tier: "basic", name: "基礎元素 (一)", nameEn: "Basic Elemental I", target: 20, nextId: "bm_el_2", stress: 5, stats: { knowledge: -2, craft: 3, charm: 2, physique: -2, perception: 2, element: 5 } },
    { id: "bm_el_2", tab: "magic", tier: "basic", name: "基礎元素 (二)", nameEn: "Basic Elemental II", target: 20, nextId: "bm_el_3", prevId: "bm_el_1", stress: 5, stats: { knowledge: -2, craft: 3, charm: 2, physique: -2, perception: 2, element: 8 } },
    { id: "bm_el_3", tab: "magic", tier: "basic", name: "基礎元素 (三)", nameEn: "Basic Elemental III", target: 10, prevId: "bm_el_2", stress: 5, stats: { knowledge: -3, craft: 5, charm: 3, physique: -2, perception: 3, element: 10 } },

    { id: "bm_ba_1", tab: "magic", tier: "basic", name: "基礎結界 (一)", nameEn: "Basic Barrier I", target: 20, nextId: "bm_ba_2", stress: 5, stats: { knowledge: 3, craft: -2, charm: 2, physique: -2, perception: 2, barrier: 5 } },
    { id: "bm_ba_2", tab: "magic", tier: "basic", name: "基礎結界 (二)", nameEn: "Basic Barrier II", target: 20, nextId: "bm_ba_3", prevId: "bm_ba_1", stress: 5, stats: { knowledge: 3, craft: -2, charm: 2, physique: -2, perception: 2, barrier: 8 } },
    { id: "bm_ba_3", tab: "magic", tier: "basic", name: "基礎結界 (三)", nameEn: "Basic Barrier III", target: 10, prevId: "bm_ba_2", stress: 5, stats: { knowledge: 5, craft: -3, charm: 3, physique: -2, perception: 3, barrier: 10 } },

    // --- 第二階段（9-12歲起）進階魔法 ---
    { id: "am_el_1", tab: "magic", tier: "adv_magic", minAge: 9, reqCert: "cert_basic_el", name: "高級元素 (一)", nameEn: "Advanced Elemental I", target: 15, nextId: "am_el_2", stress: 8, stats: { knowledge: -4, craft: 6, charm: 4, physique: -4, perception: 4, element: 14 } },
    { id: "am_el_2", tab: "magic", tier: "adv_magic", minAge: 9, prevId: "am_el_1", name: "高級元素 (二)", nameEn: "Advanced Elemental II", target: 15, stress: 8, stats: { knowledge: -5, craft: 8, charm: 5, physique: -5, perception: 5, element: 18 } },

    { id: "am_ba_1", tab: "magic", tier: "adv_magic", minAge: 9, reqCert: "cert_basic_ba", name: "高級結界 (一)", nameEn: "Advanced Barrier I", target: 15, nextId: "am_ba_2", stress: 8, stats: { knowledge: 6, craft: -4, charm: 4, physique: -4, perception: 4, barrier: 14 } },
    { id: "am_ba_2", tab: "magic", tier: "adv_magic", minAge: 9, prevId: "am_ba_1", name: "高級結界 (二)", nameEn: "Advanced Barrier II", target: 15, stress: 8, stats: { knowledge: 8, craft: -5, charm: 5, physique: -5, perception: 5, barrier: 18 } },

    // --- 第一階段（5-8歲）基礎課程 ---
    { id: "bc_phy_1", tab: "course", tier: "basic", name: "體能訓練 (一)", nameEn: "Physical Training I", target: 12, nextId: "bc_phy_2", stress: 5, stats: { charm: 1, physique: 2 } },
    { id: "bc_phy_2", tab: "course", tier: "basic", name: "體能訓練 (二)", nameEn: "Physical Training II", prevId: "bc_phy_1", stress: 5, stats: { knowledge: -1, charm: 1, physique: 5 } },
    { id: "bc_mil", tab: "course", tier: "basic", academies: ["military"], name: "軍訓", nameEn: "Military Drill", stress: 5, stats: { knowledge: -5, charm: 2, physique: 12 } },
    { id: "bc_art0", tab: "course", tier: "basic", name: "藝術概論", nameEn: "Intro to Art", stress: 5, stats: { craft: 2, perception: 2 } },
    { id: "bc_art_1", tab: "course", tier: "basic", name: "美術 (一)", nameEn: "Fine Arts I", target: 12, nextId: "bc_art_2", stress: 5, stats: { craft: 2, perception: 4 } },
    { id: "bc_art_2", tab: "course", tier: "basic", name: "美術 (二)", nameEn: "Fine Arts II", prevId: "bc_art_1", stress: 5, stats: { craft: 2, charm: -2, physique: -2, perception: 8 } },
    { id: "bc_mus_1", tab: "course", tier: "basic", name: "音樂 (一)", nameEn: "Music I", target: 12, nextId: "bc_mus_2", stress: 5, stats: { craft: 4, charm: 2 } },
    { id: "bc_mus_2", tab: "course", tier: "basic", name: "音樂 (二)", nameEn: "Music II", prevId: "bc_mus_1", stress: 5, stats: { craft: 8, charm: 2, physique: -2, perception: -2 } },
    { id: "bc_hum_1", tab: "course", tier: "basic", name: "人文 (一)", nameEn: "Humanities I", target: 12, nextId: "bc_hum_2", stress: 5, stats: { knowledge: 5, charm: 3, physique: -1 } },
    { id: "bc_hum_2", tab: "course", tier: "basic", name: "人文 (二)", nameEn: "Humanities II", prevId: "bc_hum_1", stress: 5, stats: { knowledge: 8, craft: -2, charm: 5, physique: -2, perception: -2 } },
    { id: "bc_pot_1", tab: "course", tier: "basic", name: "基礎魔藥學 (一)", nameEn: "Basic Potions I", target: 12, nextId: "bc_pot_2", stress: 5, stats: { knowledge: 1, craft: 5, charm: -3, perception: 5 } },
    { id: "bc_pot_2", tab: "course", tier: "basic", name: "基礎魔藥學 (二)", nameEn: "Basic Potions II", prevId: "bc_pot_1", stress: 5, stats: { knowledge: 1, craft: 8, charm: -6, perception: 8 } },

    // --- 第二階段（9歲後自動開啟，13歲後保留續修）進階課程 ---
    { id: "ac_phy_1", tab: "course", tier: "advanced", minAge: 9, name: "進階體能 (一)", nameEn: "Advanced Fitness I", target: 12, nextId: "ac_phy_2", stress: 8, stats: { knowledge: -2, charm: 2, physique: 8 } },
    { id: "ac_phy_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_phy_1", name: "進階體能 (二)", nameEn: "Advanced Fitness II", stress: 8, stats: { knowledge: -3, charm: 3, physique: 12, perception: -2 } },
    { id: "ac_mil", tab: "course", tier: "advanced", minAge: 9, academies: ["military"], name: "實戰軍訓", nameEn: "Combat Drill", stress: 8, stats: { knowledge: -8, charm: 3, physique: 18, perception: -2 } },
    { id: "ac_aes", tab: "course", tier: "advanced", minAge: 9, name: "進階美學", nameEn: "Advanced Aesthetics", stress: 8, stats: { craft: 6, physique: -2, perception: 6 } },
    { id: "ac_art_1", tab: "course", tier: "advanced", minAge: 9, name: "進階美術 (一)", nameEn: "Advanced Arts I", target: 12, nextId: "ac_art_2", stress: 8, stats: { craft: 5, charm: -3, physique: -3, perception: 12 } },
    { id: "ac_art_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_art_1", name: "進階美術 (二)", nameEn: "Advanced Arts II", stress: 8, stats: { craft: 7, charm: -5, physique: -4, perception: 16 } },
    { id: "ac_mus_1", tab: "course", tier: "advanced", minAge: 9, name: "進階音樂 (一)", nameEn: "Advanced Music I", target: 12, nextId: "ac_mus_2", stress: 8, stats: { craft: 12, charm: 5, physique: -3, perception: -3 } },
    { id: "ac_mus_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_mus_1", name: "進階音樂 (二)", nameEn: "Advanced Music II", stress: 8, stats: { craft: 16, charm: 7, physique: -4, perception: -5 } },
    { id: "ac_hum_1", tab: "course", tier: "advanced", minAge: 9, name: "進階人文 (一)", nameEn: "Advanced Humanities I", target: 12, nextId: "ac_hum_2", stress: 8, stats: { knowledge: 12, craft: -3, charm: 7, physique: -3, perception: -3 } },
    { id: "ac_hum_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_hum_1", name: "進階人文 (二)", nameEn: "Advanced Humanities II", stress: 8, stats: { knowledge: 16, craft: -4, charm: 10, physique: -5, perception: -4 } },
    { id: "ac_pot_1", tab: "course", tier: "advanced", minAge: 9, name: "進階魔藥學 (一)", nameEn: "Advanced Potions I", target: 12, nextId: "ac_pot_2", stress: 8, stats: { knowledge: 3, craft: 12, charm: -8, physique: -2, perception: 12 } },
    { id: "ac_pot_2", tab: "course", tier: "advanced", minAge: 9, prevId: "ac_pot_1", name: "進階魔藥學 (二)", nameEn: "Advanced Potions II", stress: 8, stats: { knowledge: 5, craft: 16, charm: -12, physique: -3, perception: 16 } },

    // --- 第三階段（13歲後開啟）專精課程 ---
    { id: "sp_bake", tab: "course", tier: "spec", minAge: 13, academies: ["element"], reqStats: { craft: 450 }, name: "烘焙專精", nameEn: "Baking Mastery", target: 15, stress: 10, stats: { knowledge: -12, craft: 25, charm: 5, physique: -10, element: 10 } },
    { id: "sp_pot", tab: "course", tier: "spec", minAge: 13, academies: ["element", "barrier"], reqStats: { perception: 450, craft: 450 }, name: "魔藥學專精", nameEn: "Potion Mastery", target: 20, stress: 10, stats: { knowledge: 8, craft: 22, charm: -18, physique: -10, perception: 22 } },
    { id: "sp_weap", tab: "course", tier: "spec", minAge: 13, academies: ["military"], reqStats: { craft: 450, physique: 450 }, name: "武器專精", nameEn: "Weapon Mastery", target: 15, stress: 10, stats: { knowledge: -15, craft: 24, charm: -15, physique: 24, perception: -8 } },
    { id: "sp_hist", tab: "course", tier: "spec", minAge: 13, academies: ["barrier", "military"], reqStats: { knowledge: 600 }, name: "歷史專精", nameEn: "History Mastery", target: 12, stress: 10, stats: { knowledge: 26, craft: -15, charm: 12, physique: -15 } },
    { id: "sp_art", tab: "course", tier: "spec", minAge: 13, academies: ["element", "barrier"], reqStats: { perception: 450, craft: 300 }, name: "藝術專精", nameEn: "Art Mastery", target: 20, stress: 10, stats: { knowledge: -12, craft: 16, charm: 10, physique: -15, perception: 24 } },

    // --- 實習（9歲後開啟） ---
    { id: "in_pot", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "魔藥店實習", nameEn: "Potion Shop", target: 15, gold: 25, stress: 6, stats: { craft: 4, charm: -5, physique: -3, perception: 3 } },
    { id: "in_thea", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_mus_1", name: "劇團演出", nameEn: "Theater Troupe", target: 30, gold: 24, stress: 6, stats: { knowledge: -5, charm: 4, physique: -4, perception: 3 } },
    { id: "in_clin", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "診所實習", nameEn: "Clinic", target: 15, gold: 22, stress: 6, stats: { knowledge: 4, charm: -3, physique: -4, healing: 3 } },
    { id: "in_cake", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bm_el_1", name: "甜點店實習", nameEn: "Bakery", target: 15, gold: 18, stress: 6, stats: { knowledge: -2, craft: 4, charm: 2, physique: -3 } },
    { id: "in_flow", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_pot_1", name: "花店實習", nameEn: "Flower Shop", target: 15, gold: 16, stress: 6, stats: { knowledge: -3, charm: -1, physique: 3, perception: 4 } },
    { id: "in_ta", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_hum_1", name: "學院助教", nameEn: "Academy TA", target: 15, gold: 12, stress: 6, stats: { knowledge: 4, craft: -2, charm: 3, physique: -2 } },
    { id: "in_lib", tab: "intern", tier: "intern", minAge: 9, reqCourse: "bc_hum_1", name: "圖書館實習", nameEn: "Library", target: 15, gold: 10, stress: 6, stats: { knowledge: 4, physique: -2, perception: 2 } },

    // --- 日常（常態開啟） ---
    { id: "dy_out", tab: "daily", tier: "daily", name: "出遊", nameEn: "Outing", cost: 30, stress: -5, randomBasicBonus: 3, desc: "五大基礎數值隨機 +3", descEn: "Random Basic Stat +3" },
    { id: "dy_rest", tab: "daily", tier: "daily", name: "休息", nameEn: "Rest", stress: -3, randomBasicBonus: 1, desc: "五大基礎數值隨機 +1", descEn: "Random Basic Stat +1" }
  ];

  const COURSE_MAP = Object.fromEntries(COURSES.map((c) => [c.id, c]));

  function getCourseName(course) {
    if (!course) return "";
    return isEn() ? course.nameEn : course.name;
  }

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
    sfxClick: document.getElementById("sfxClick"),
    animeOverlay: document.getElementById("weekAnimeOverlay"),
    animeFloatLayer: document.getElementById("animeFloatLayer"),
    animeDayTitle: document.getElementById("animeDayTitle"),
    animeImg: document.getElementById("animeImg"),
    animeFallback: document.getElementById("animeFallback"),
    animeFallbackIcon: document.getElementById("animeFallbackIcon"),
    animeFallbackText: document.getElementById("animeFallbackText"),
    animeProgressFill: document.getElementById("animeProgressFill"),
    animeProgressText: document.getElementById("animeProgressText"),
    btnAnimeSkip: document.getElementById("btnAnimeSkip")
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

  /* ================= 5. 課程顯示與鎖定判定（固定顯示完整門檻＋圖示） ================= */
  function getPlannedCost() {
    return weekPlan.reduce((sum, id) => sum + (id ? (COURSE_MAP[id]?.cost || 0) : 0), 0);
  }

  function isCourseCompleted(courseId) {
    const c = COURSE_MAP[courseId];
    if (!c || !c.target) return false;
    return (state.courseCounts[courseId] || 0) >= c.target;
  }

  function evaluateCourseStatus(c) {
    const en = isEn();

    if (c.tab === "daily") {
      if (c.cost && state.gold - getPlannedCost() < c.cost) {
        return {
          visible: true,
          locked: true,
          reasonHtml: en
            ? `Not enough Gold (${c.cost} G required)`
            : `金幣不足（需 ${c.cost} G）`
        };
      }
      return { visible: true, locked: false, reasonHtml: "" };
    }

    if (state.academyId === "none" && (c.tab === "magic" || c.tab === "course")) {
      return { visible: false, locked: true, reasonHtml: "" };
    }
    if (state.age >= 13 && c.tier === "basic") return { visible: false, locked: true, reasonHtml: "" };
    if (c.minAge && state.age < c.minAge) return { visible: false, locked: true, reasonHtml: "" };
    if (c.academies && !c.academies.includes(state.academyId)) return { visible: false, locked: true, reasonHtml: "" };
    if (c.nextId && isCourseCompleted(c.id)) return { visible: false, locked: true, reasonHtml: "" };
    if (c.prevId && !isCourseCompleted(c.prevId)) return { visible: false, locked: true, reasonHtml: "" };

    // 1. 進階魔法證書門檻
    if (c.reqCert && !state.certs.includes(c.reqCert)) {
      const certObj = CERT_NAMES[c.reqCert];
      const certName = certObj ? (en ? certObj.en : certObj.zh) : "";
      return {
        visible: true,
        locked: true,
        reasonHtml: en ? `Requires ${certName}` : `需先取得「${certName}」`
      };
    }

    // 2. 實習前置課程門檻
    if (c.reqCourse && !isCourseCompleted(c.reqCourse)) {
      const reqName = getCourseName(COURSE_MAP[c.reqCourse]);
      return {
        visible: true,
        locked: true,
        reasonHtml: en ? `Complete ${reqName}` : `需先修滿「${reqName}」`
      };
    }

    // 3. 專精課程天賦門檻（固定顯示完整門檻，並以「圖示 ≥ 數值」呈現）
    if (c.reqStats) {
      const entries = Object.entries(c.reqStats);
      const isAnyLack = entries.some(([k, minVal]) => (state.stats[k] || 0) < minVal);
      if (isAnyLack) {
        const itemsHtml = entries
          .map(([k, minVal]) => {
            const label = getStatLabel(k);
            if (STAT_ICONS[k]) {
              return (
                `<span class="lock-stat-item" title="${label}">` +
                  `<img class="lock-stat-icon" src="${STAT_ICONS[k]}" alt="${label}" draggable="false">` +
                  `<span>≥ ${minVal}</span>` +
                `</span>`
              );
            }
            return `<span class="lock-stat-item">${label} ≥ ${minVal}</span>`;
          })
          .join("");

        const prefix = en ? "Requires " : "需 ";
        return {
          visible: true,
          locked: true,
          reasonHtml: `<span>${prefix}</span>${itemsHtml}`
        };
      }
    }

    // 4. 金幣門檻
    if (c.cost && state.gold - getPlannedCost() < c.cost) {
      return {
        visible: true,
        locked: true,
        reasonHtml: en
          ? `Not enough Gold (${c.cost} G required)`
          : `金幣不足（需 ${c.cost} G）`
      };
    }

    return { visible: true, locked: false, reasonHtml: "" };
  }

  /* ================= 6. DETAIL 詳情小卡彈窗 ================= */
  function openCourseDetail(courseId) {
    const c = COURSE_MAP[courseId];
    if (!c) return;
    const en = isEn();
    const status = evaluateCourseStatus(c);
    const count = state.courseCounts[c.id] || 0;

    dom.detailModalTitle.textContent = getCourseName(c);
    if (c.target) {
      dom.detailModalProgress.textContent = en
        ? `Progress: ${count} / ${c.target}`
        : `進度：${count} / ${c.target} 堂`;
    } else if (c.tab === "daily") {
      dom.detailModalProgress.textContent = en ? "Daily Activity" : "常態活動";
    } else {
      dom.detailModalProgress.textContent = en
        ? `Completed: ${count} (Repeatable)`
        : `累計 ${count} 堂（可續修）`;
    }

    const chips = [];
    if (c.desc) {
      chips.push(`<span class="detail-chip chip-pos">${en ? c.descEn : c.desc}</span>`);
    }
    if (c.stats) {
      Object.entries(c.stats).forEach(([k, val]) => {
        const cls = val > 0 ? "chip-pos" : "chip-neg";
        const valText = val > 0 ? `+${val}` : `${val}`;
        const label = getStatLabel(k);
        if (STAT_ICONS[k]) {
          chips.push(
            `<span class="detail-chip ${cls}" title="${label}">` +
              `<img class="detail-stat-icon" src="${STAT_ICONS[k]}" alt="${label}" draggable="false">` +
              `<span>${valText}</span>` +
            `</span>`
          );
        } else {
          chips.push(`<span class="detail-chip ${cls}">${label} ${valText}</span>`);
        }
      });
    }
    if (c.gold) {
      chips.push(`<span class="detail-chip chip-gold">${en ? "Pay" : "薪資"} +${c.gold} G</span>`);
    }
    if (c.cost) {
      chips.push(`<span class="detail-chip chip-neg">${en ? "Cost" : "花費"} -${c.cost} G</span>`);
    }
    chips.push(
      `<span class="detail-chip">${en ? "Stress" : "壓力"} ${c.stress > 0 ? `+${c.stress}` : c.stress}</span>`
    );

    dom.detailModalBody.innerHTML = `
      <div class="detail-tags">${chips.join("")}</div>
      ${status.locked ? `<div class="detail-lock-box"><span>🔒</span>${status.reasonHtml}</div>` : ""}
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
    const en = isEn();
    dom.hudGold.textContent = `${state.gold} G`;
    dom.hudStress.textContent = `${state.stress} / ${STRESS_MAX}`;
    dom.hudStress.classList.toggle("is-high", state.stress >= 80);
    dom.hudSickBadge.hidden = !state.isSick;
    dom.hudSickBadge.textContent = en ? "Sick (No positive gains)" : "生病中（無正向成長）";

    if (dom.hudAgeAcademy) {
      const acadObj = ACADEMY_NAMES[state.academyId] || ACADEMY_NAMES.none;
      const acadName = en ? acadObj.en : acadObj.zh;
      dom.hudAgeAcademy.textContent = en
        ? `Age ${state.age} W${state.weekInYear} · ${acadName}`
        : `${state.age}歲 W${state.weekInYear} · ${acadName}`;
    }
  }

  function renderWeekSlots() {
    const dayNames = isEn()
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];
    const filledCount = weekPlan.filter(Boolean).length;
    dom.btnRunWeek.disabled = filledCount < 7;

    dom.weekSlots.innerHTML = "";
    weekPlan.forEach((courseId, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day-slot${courseId ? " is-filled" : ""}`;
      btn.innerHTML = `
        <span class="day-label">${dayNames[idx]}</span>
        <span class="day-pill">${courseId ? getCourseName(COURSE_MAP[courseId]) : ""}</span>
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
        ? `<img class="course-stat-icon" src="${STAT_ICONS[primaryKey]}" alt="${getStatLabel(primaryKey)}" draggable="false">`
        : "";
      btn.innerHTML = `${iconHtml}<span class="course-btn-name">${status.locked ? "🔒 " : ""}${getCourseName(c)}</span>`;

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
      const en = isEn();
      const hint = document.createElement("p");
      hint.className = "empty-hint";
      hint.textContent = state.academyId === "none"
        ? (en ? "Not enrolled yet. Please check your mail first." : "尚未入學，請先回覆入學信件（目前可先安排「日常」）。")
        : (en ? "Not yet unlocked at your current age." : "目前年齡階段尚未開放此分類項目。");
      dom.courseList.appendChild(hint);
    }
  }

  function renderAll() {
    renderHUD();
    renderWeekSlots();
    renderCourseList();
  }

  /* ================= 7.5 過場動畫播放引擎（28秒：每天4秒，1秒換1張） ================= */
  let animeRafId = null;
  let animeFloatTimer = null;
  let isPlayingAnime = false;

  function spawnFloatingStat(course) {
    if (!dom.animeFloatLayer || !course || state.isSick) return;

    // 取出該課程有正向加成的屬性圖示（日常活動則從五大基礎屬性隨機抽）
    let statKeys = [];
    if (course.stats) {
      statKeys = Object.entries(course.stats)
        .filter(([k, v]) => v > 0 && STAT_ICONS[k])
        .map(([k]) => k);
    } else if (course.randomBasicBonus) {
      statKeys = STAT_KEYS_BASIC.filter((k) => STAT_ICONS[k]);
    }
    if (statKeys.length === 0) return;

    const pickKey = statKeys[Math.floor(Math.random() * statKeys.length)];
    const val = Math.random() < 0.55 ? 1 : 2; // 隨機呈現 +1 / +2 累積感

    // 隨機落在左側 (4%~18%) 或右側 (76%~88%)，上下交錯微傾，營造凌亂活潑感
    const onLeft = Math.random() < 0.5;
    const leftPct = onLeft
      ? (4 + Math.random() * 13)
      : (76 + Math.random() * 12);
    const topPct = 18 + Math.random() * 58;
    const rotDeg = (Math.random() * 14 - 7).toFixed(1);

    const el = document.createElement("div");
    el.className = "float-stat-item";
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    el.style.setProperty("--rot", `${rotDeg}deg`);
    el.innerHTML = `<img src="${STAT_ICONS[pickKey]}" alt="" draggable="false"><span>+${val}</span>`;

    dom.animeFloatLayer.appendChild(el);
    setTimeout(() => el.remove(), 1750);
  }

  function stopWeekAnimation(finishNow) {
    if (animeRafId) cancelAnimationFrame(animeRafId);
    if (animeFloatTimer) clearInterval(animeFloatTimer);
    animeRafId = null;
    animeFloatTimer = null;
    isPlayingAnime = false;

    if (dom.animeOverlay) dom.animeOverlay.hidden = true;
    if (dom.animeFloatLayer) dom.animeFloatLayer.innerHTML = "";

    if (finishNow) {
      runWeekSchedule();
    }
  }

  function playWeekAnimation() {
    if (isPlayingAnime || weekPlan.some((item) => !item)) return;
    isPlayingAnime = true;

    const en = isEn();
    const dayNames = en
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
      : ["週一", "週二", "週三", "週四", "週五", "週六", "週日"];

    if (dom.btnAnimeSkip) {
      dom.btnAnimeSkip.textContent = en ? "Skip ▸▸" : "略過 ▸▸";
    }

    const MS_PER_DAY = 4000;       // 一天 4 秒
    const MS_PER_FRAME = 1000;     // 1 秒換 1 張（共 2 張交替）
    const TOTAL_MS = MS_PER_DAY * 7; // 一週 28 秒
    const startTime = performance.now();

    let lastDayIdx = -1;
    let lastFrameIdx = -1;

    dom.animeFloatLayer.innerHTML = "";
    dom.animeProgressFill.style.width = "0%";
    dom.animeProgressText.textContent = "0%";
    dom.animeOverlay.hidden = false;

    // 每 0.65 秒在兩側隨機冒出一個天賦 +1 / +2 飄浮圖示
    animeFloatTimer = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const dayIdx = Math.min(6, Math.floor(elapsed / MS_PER_DAY));
      const course = COURSE_MAP[weekPlan[dayIdx]];
      spawnFloatingStat(course);
    }, 650);

    function tick(now) {
      const elapsed = now - startTime;
      const pct = Math.min(100, (elapsed / TOTAL_MS) * 100);
      dom.animeProgressFill.style.width = `${pct.toFixed(1)}%`;
      dom.animeProgressText.textContent = `${Math.floor(pct)}%`;

      const dayIdx = Math.min(6, Math.floor(elapsed / MS_PER_DAY));
      const frameIdx = Math.floor((elapsed % MS_PER_DAY) / MS_PER_FRAME) % 2;

      if (dayIdx !== lastDayIdx || frameIdx !== lastFrameIdx) {
        const courseId = weekPlan[dayIdx];
        const course = COURSE_MAP[courseId];
        const frames = getAnimeFrames(courseId);

        if (dayIdx !== lastDayIdx) {
          dom.animeDayTitle.textContent = `${dayNames[dayIdx]} · ${getCourseName(course)}`;
          spawnFloatingStat(course);
        }

        if (frames) {
          dom.animeImg.hidden = false;
          dom.animeFallback.hidden = true;
          dom.animeImg.src = frames[frameIdx];
        } else {
          dom.animeImg.hidden = true;
          dom.animeFallback.hidden = false;
          const primaryKey = getPrimaryStatKey(course);
          if (primaryKey && STAT_ICONS[primaryKey]) {
            dom.animeFallbackIcon.hidden = false;
            dom.animeFallbackIcon.src = STAT_ICONS[primaryKey];
          } else {
            dom.animeFallbackIcon.hidden = true;
          }
          dom.animeFallbackText.textContent = getCourseName(course);
        }

        lastDayIdx = dayIdx;
        lastFrameIdx = frameIdx;
      }

      if (elapsed >= TOTAL_MS) {
        stopWeekAnimation(true);
        return;
      }
      animeRafId = requestAnimationFrame(tick);
    }

    animeRafId = requestAnimationFrame(tick);
  }
  
  /* ================= 8. 執行本週 7 格結算 ================= */
  function runWeekSchedule() {
    if (weekPlan.some((item) => !item)) return;
    const en = isEn();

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
        notes.push(
          en
            ? "⚠ Stress maxed out! You are now Sick (positive stat gains blocked). Visit the Clinic to recover."
            : "⚠ 壓力達到上限，進入「生病」狀態！生病期間無法獲得正向數值，請前往診所治療。"
        );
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
            notes.push(
              en
                ? `✨ Completed "${getCourseName(c)}"! Unlocked "${getCourseName(COURSE_MAP[c.nextId])}".`
                : `✨ 「${c.name}」修滿！已解鎖「${COURSE_MAP[c.nextId].name}」。`
            );
          } else {
            notes.push(
              en
                ? `✨ Reached target sessions (${c.target}) for "${getCourseName(c)}"!`
                : `✨ 「${c.name}」已達目標堂數（${c.target} 堂）！`
            );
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
        const acadObj = ACADEMY_NAMES[state.academyId];
        notes.push(
          en
            ? `🎓 Stage 1 (Age 8) Bonus: ${acadObj.en} ×1.25 stat boost applied!`
            : `🎓 第一階段（8歲）結算：${acadObj.zh}專屬加成（×1.25）已套用！`
        );
      }
      state.age += 1;
      state.weekInYear = 1;
    }

    weekPlan = Array(7).fill(null);
    saveState();
    renderAll();

    const statSummary = Object.entries(deltaStats)
      .filter(([, v]) => v !== 0)
      .map(([k, v]) => `${getStatLabel(k)} ${v > 0 ? `+${v}` : v}`)
      .join(" ");
    const goldSummary = deltaGold > 0 ? `+${deltaGold} G` : `${deltaGold} G`;

    dom.resultBody.innerHTML = en
      ? `
        <p><strong>Stats:</strong> ${statSummary || "No change"}</p>
        <p><strong>Gold:</strong> ${goldSummary} (Now ${state.gold} G)</p>
        <p><strong>Stress:</strong> ${prevStress} → ${state.stress} / ${STRESS_MAX}</p>
        ${notes.map((n) => `<p>${n}</p>`).join("")}
      `
      : `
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
    playWeekAnimation();
  });

  if (dom.btnAnimeSkip) {
    dom.btnAnimeSkip.addEventListener("click", () => {
      playSfx(dom.sfxClick);
      stopWeekAnimation(true);
    });
  }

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
