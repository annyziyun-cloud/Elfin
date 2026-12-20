/* ================= 1. 全站中英文字典（日後新頁面都直接加在這裡） ================= */
const ELFIN_DICT = {
  en: {
    // 封面頁主選單右側中文輔助（英文模式留空隱藏）
    menuStart: "",
    menuSettings: "",
    menuSaves: "",

    // 封面頁：開始新遊戲確認視窗
    modalStartTitle: "Start a new game?",
    modalStartHint: "Already have a story in progress?<br>You can load it from <strong>Saves</strong> anytime.",
    modalCancel: "Cancel",
    modalConfirm: "Start",

    // 設定頁：子選項與提示
    subNarration: "narration",
    subBgm: "bgm",
    subText: "text",
    saveToast: "Saved!",

    // 存檔頁：讀取資料與調整
    savesTitle: "Saves",
    savesFullNotice: "All 4 save slots are full. Please delete a save before starting a new game.",
    savesEmpty: "Empty",
    savesLoad: "Load",
    savesDeleteConfirm: "Delete?",
    savesYes: "Yes",
    savesCancel: "Cancel",
    savesAgePrefix: "Age ",
    savesAgeSuffix: "",

    // Prologue 頁面
    btnSkip: "Skip",
    tapToPlayVideo: "Click anywhere to start the prologue",

    // 第二章：房間大廳（room.html）
    roomLoadingBounce: "Loading...",
    roomLoadingHints: [
      "You can change your character's outfit in the Wardrobe!",
      "You can ask your parents for allowance once every week.",
      "Tidying up the room...",
      "Plan your weekly schedule carefully to grow your stats.",
      "Keep an eye on your mailbox for letters and gifts.",
      "Balance study with rest and outings so stamina stays healthy."
    ],
    roomDefaultName: "Player",
    roomAgeWeekFormat: "{age}y-W{week}",
    roomBtnStatus: "Status",
    roomBtnTalents: "Talents",
    roomBtnFriends: "Friends",
    roomIconBag: "Backpack",
    roomIconPiggy: "Allowance",
    roomIconWardrobe: "Wardrobe",
    roomBtnSchedule: "Schedule",
    roomBtnDiary: "Diary",
    roomBtnMailbox: "Mailbox",
    roomBtnOuting: "Outing",
    roomBtnSettings: "Settings",
    roomBtnSaves: "Saves",
    roomToggleLeftCollapse: "Collapse status panel",
    roomToggleLeftExpand: "Expand status panel",

    // 房間大廳：Saves 存檔與滿格覆蓋流程
    roomSaveConfirmTitle: "Confirm save?",
    roomSaveConfirmDesc: "Save your current room progress to an available slot.",
    roomSaveFullTitle: "No empty save slots available. Overwrite an existing save?",
    roomSaveFullDesc: "All 4 save slots are currently in use.",
    roomSaveSelectTitle: "Choose a save slot to overwrite",
    roomSaveBtnConfirm: "Confirm",
    roomSaveBtnBack: "Back",
    roomSaveSuccess: "Saved successfully!",
    roomSaveSlotPrefix: "Slot ",
    roomPlaceholderHint: "{name} (Coming soon)",
    roomSettingsTitle: "Settings",
    roomSettingsBgm: "BGM",
    roomSettingsLang: "Language",
    roomBgmOn: "ON",
    roomBgmOff: "OFF",
    roomModalClose: "Close",

    bagClose: "Close",
    bagConfirmUse: "Are you sure you want to use it?",
    bagBtnYes: "Yes",
    bagBtnLater: "Later",
    bagUsedTestHint: "Used {name}! (Kept for testing)",

    wardrobeClose: "Close",
    wardrobeBtnChange: "Change Outfit",
    wardrobeLockedHint: "This outfit is not unlocked yet.",
    wardrobeChangedHint: "Outfit changed!",
    wardrobeSameHint: "You are already wearing this outfit.",

    allowanceClose: "Close",
    allowanceBtnAsk: "ASK FOR\nAN ALLOWANCE",
    allowanceAlreadyAsked: "You’ve already asked your allowance for this week.",
    allowanceResultTitle: "Congrats!",
    allowanceResultGain: "You received {amount} G!",
    allowanceResultNone: "No allowance this time~",
    allowanceBtnOk: "OK",
    allowanceNoteTitle: "Tutorial",
    allowanceNoteRule1: "Ask your parents once a week.",
    allowanceNoteRule2: "Spin the wheel to win random Gold!",

    mailClose: "Close",
    mailBack: "Back",
    mailFromPrefix: "From ",
    mailBtnReadClaimAll: "Read & Claim All",
    mailBtnClaimAll: "Claim All",
    mailBtnClaimed: "Claimed",
    mailBtnDelete: "Delete",
    mailClaimedToast: "Items added to your backpack!",
    mailNothingToClaim: "No unclaimed items.",
    mailBagFullToast: "Backpack is full! Please make space first.",
    mailUnclaimedWarn: "Please claim the attached items before deleting!",
    mailDeletedToast: "Mail deleted.",
    mailBatchDeletedToast: "Deleted read & claimed mails.",
    mailNoDeletableToast: "No read & claimed mails to delete.",
    mailEmptyList: "No letters yet.",

    socialClose: "Close",
    socialBack: "Back",
    socialTitle: "SOCIAL",
    socialEmpty: "Empty",
    socialLabelAffinity: "Affinity",
    socialLabelRelationship: "Relationship",
    socialLabelFavorites: "Favorites",
    socialRelFamily: "Family",
    socialRelAcquaintance: "Acquaintance",
    socialRelFamiliar: "Familiar",
    socialRelBestFriend: "Best Friend",
    socialFavNone: "None",
    socialFatherName: "<Father - Sean Damian Rowan>",
    socialFatherDesc: "My father, Sean Damian Rowan, is from the Damian family. A master of elemental magic, he is one of the best offensive mages of his time. After retiring from the Frontier Corps, he married Rose of the Rowan family.",
    socialMotherName: "<Mother - Rose Rowan>",
    socialMotherDesc: "My mother, Rose Rowan, is a noble of the Rowan family with a gift for barrier magic. After leaving the Frontier Corps, she married her former comrade, Sean Damian.",

    // 玩家資料頁（profile.html）
    profileDefaultName: "<Player's Name>",
    profileSurname: "Rowan",
    profileAgeFormat: "Age {age}",
    profileStage1: "Stage 1",
    profileStage2: "Stage 2",
    profileStage3: "Stage 3",
    profileAcademyLabel: "Academy:",
    profileAcademyNone: "Not Enrolled",
    profileAcademyElement: "Aurelia Academy of Elements",
    profileAcademyBarrier: "Aurelia Academy of Barriers",
    profileAcademyMilitary: "Aurelia Frontier Military Academy",
    profileWeekFormat: "Week {week} / 12",
    profileTasksLabel: "Tasks:",
    profileFreeStageNote: "Stage 3 is free progression with no mandatory tasks.",
    task_r1_enroll: "Reply to the enrollment letter and choose an academy.",
    task_r1_uniform: "Purchase an academy uniform at the boutique.",
    task_r1_schedule: "Plan and complete one weekly schedule.",
    task_r2_allowance: "Spin the allowance wheel once.",
    task_r2_use_item: "Buy and use one item from the shopping street.",
    task_r2_exam: "Register for a basic course examination.",
    task_r3_transfer: "Reply to the re-evaluation letter to transfer or stay.",
    task_r3_bakery: "Complete one internship shift at the bakery.",
    task_r3_gifts: "Give 2 gifts to characters you have met.",
    task_r4_bonds: "Reach 4 hearts with 2 non-parent characters.",
    task_r4_shop10: "Make 10 total purchases on the shopping street.",
    task_r4_cert: "Earn any 1 academic or specialization certificate.",

    // 能力值頁（talents.html）
    talentsTitle: "Talents",
    talentsBasicHeading: "Basic Stats",
    talentsMagicHeading: "Magic Talents",
    statKnowledge: "Knowledge",
    statCraft: "Craft",
    statCharm: "Charm",
    statPhysique: "Physique",
    statPerception: "Perception",
    statElement: "Element",
    statBarrier: "Barrier",
    statSpecialUnknown: "?",
    statHealing: "Healing",

    // 商店街（street.html）
    streetBackRoom: "Back to Room",
    streetShopDress: "Boutique",
    streetShopCake: "Bakery",
    streetShopFlower: "Flower Shop",
    streetShopDrug: "Potion Shop",
    streetShopBook: "Library",
    streetShopForm: "Clinic",
    streetShopTicket: "Theater",
    streetShopComingSoon: "{name} is preparing to open!",

    // 安排日程（schedule.html）
    scheduleTitle: "Schedule",
    scheduleWeekPlan: "Weekly Plan (7 Slots)",
    scheduleClear: "Clear",
    scheduleRun: "Run Schedule",
    scheduleTabMagic: "Magic",
    scheduleTabCourse: "Courses",
    scheduleTabIntern: "Internships",
    scheduleTabDaily: "Daily",
    scheduleResultTitle: "Weekly Summary",
    scheduleResultOk: "OK",
    scheduleWeekTitle: "Weekly Plan",
    scheduleDetailBtn: "DETAIL",
    scheduleDetailModeHint: "Detail Mode: Click any course to inspect",
    scheduleClose: "Close"
  },
  zh: {
    // 封面頁主選單右側中文
    menuStart: "開始遊戲",
    menuSettings: "設定",
    menuSaves: "讀取存檔",

    // 封面頁：開始新遊戲確認視窗
    modalStartTitle: "確認開始新遊戲嗎？",
    modalStartHint: "已經有進行中的故事了嗎？<br>隨時都可以從<strong>讀取存檔</strong>載入喔。",
    modalCancel: "取消",
    modalConfirm: "開始",

    // 設定頁：子選項與提示
    subNarration: "旁白音量",
    subBgm: "背景音樂",
    subText: "介面文字",
    saveToast: "已儲存設定！",

    // 存檔頁：讀取資料與調整
    savesTitle: "讀取存檔",
    savesFullNotice: "存檔空間已滿，需刪除一筆舊存檔再開始新遊戲。",
    savesEmpty: "尚無存檔紀錄",
    savesLoad: "讀取",
    savesDeleteConfirm: "確定刪除？",
    savesYes: "確定",
    savesCancel: "取消",
    savesAgePrefix: "",
    savesAgeSuffix: "歲",

    // Prologue 頁面
    btnSkip: "略過劇情",
    tapToPlayVideo: "點擊畫面開始播放序章",

    // 第二章：房間大廳（room.html）
    roomLoadingBounce: "載入中...",
    roomLoadingHints: [
      "可用衣櫃內的服裝更換人物造型喔！",
      "每週都可向父母索取一次零用錢。",
      "房間正在整理中...",
      "妥善安排日程以提升角色數值。",
      "別忘了查看信箱，有時會有信件與禮物喔。",
      "適度安排休息與外出，才能維持好體力。"
    ],
    roomDefaultName: "玩家",
    roomAgeWeekFormat: "{age}歲-W{week}",
    roomBtnStatus: "資料",
    roomBtnTalents: "天賦",
    roomBtnFriends: "社交",
    roomIconBag: "背包",
    roomIconPiggy: "要零用金",
    roomIconWardrobe: "衣櫃",
    roomBtnSchedule: "安排日程",
    roomBtnDiary: "成長日記",
    roomBtnMailbox: "信箱",
    roomBtnOuting: "外出",
    roomBtnSettings: "設定",
    roomBtnSaves: "存檔",
    roomToggleLeftCollapse: "收合狀態面板",
    roomToggleLeftExpand: "展開狀態面板",

    // 房間大廳：Saves 存檔與滿格覆蓋流程
    roomSaveConfirmTitle: "確認存檔嗎？",
    roomSaveConfirmDesc: "將目前房間進度存入空白存檔格。",
    roomSaveFullTitle: "目前無存檔空格，是否覆蓋檔案？",
    roomSaveFullDesc: "4 個存檔空間皆已使用。",
    roomSaveSelectTitle: "請選擇要覆蓋的存檔",
    roomSaveBtnConfirm: "確認",
    roomSaveBtnBack: "返回",
    roomSaveSuccess: "已成功存檔！",
    roomSaveSlotPrefix: "存檔 ",
    roomPlaceholderHint: "「{name}」功能預留中",
    roomSettingsTitle: "設定",
    roomSettingsBgm: "背景音樂",
    roomSettingsLang: "文字語言",
    roomBgmOn: "開",
    roomBgmOff: "關",
    roomModalClose: "關閉",

    bagClose: "關閉",
    bagConfirmUse: "確定要使用這個物品嗎？",
    bagBtnYes: "使用",
    bagBtnLater: "稍後",
    bagUsedTestHint: "已使用「{name}」！（測試階段保留物品）",

    wardrobeClose: "關閉",
    wardrobeBtnChange: "更換造型",
    wardrobeLockedHint: "這個造型尚未解鎖喔！",
    wardrobeChangedHint: "已更換造型！",
    wardrobeSameHint: "目前已經穿著這套造型囉！",

    allowanceClose: "關閉",
    allowanceBtnAsk: "索取零用錢",
    allowanceAlreadyAsked: "本周已要過零用金。",
    allowanceResultTitle: "恭喜!",
    allowanceResultGain: "獲得 {amount} G！",
    allowanceResultNone: "這次沒有拿到零用錢喔～",
    allowanceBtnOk: "確定",
    allowanceNoteTitle: "提示",
    allowanceNoteRule1: "每週可向爸媽索取一次零用錢。",
    allowanceNoteRule2: "點擊按鈕轉動轉盤，隨機獲得金幣。",

    mailClose: "關閉",
    mailBack: "返回",
    mailFromPrefix: "來自 ",
    mailBtnReadClaimAll: "一鍵已讀並領取",
    mailBtnClaimAll: "領取物品",
    mailBtnClaimed: "已領取",
    mailBtnDelete: "刪除",
    mailClaimedToast: "物品已放入背包囉！",
    mailNothingToClaim: "目前沒有可領取的物品。",
    mailBagFullToast: "背包已滿，請先清出空間再領取！",
    mailUnclaimedWarn: "尚有未領取的物品，請先領取後再刪除！",
    mailDeletedToast: "已刪除信件。",
    mailBatchDeletedToast: "已刪除所有已讀且已領取的信件。",
    mailNoDeletableToast: "沒有可刪除的已讀信件。",
    mailEmptyList: "目前沒有任何信件。",

    socialClose: "關閉",
    socialBack: "返回",
    socialTitle: "社交",
    socialEmpty: "空位",
    socialLabelAffinity: "好感度",
    socialLabelRelationship: "關係",
    socialLabelFavorites: "喜好",
    socialRelFamily: "家人",
    socialRelAcquaintance: "初識",
    socialRelFamiliar: "熟悉",
    socialRelBestFriend: "摯友",
    socialFavNone: "無",
    socialFatherName: "<父親 - 羅恩·達米安·西恩>",
    socialFatherDesc: "我的父親，羅恩·達米安·西恩，出身於達米安家族。他精通元素魔法，是當代最頂尖的攻擊型法師之一。自邊境軍團退役後，與羅恩家族的蘿絲結為連理。",
    socialMotherName: "<母親 - 羅恩·蘿絲>",
    socialMotherDesc: "我的母親，羅恩·蘿絲，是羅恩家族的貴族，擁有結界魔法的天賦。離開邊境軍團後，與昔日的同袍達米安·西恩結為連理。",

    // 玩家資料頁（profile.html）
    profileDefaultName: "<玩家姓名>",
    profileSurname: "羅溫",
    profileAgeFormat: "{age} 歲",
    profileStage1: "第一階段",
    profileStage2: "第二階段",
    profileStage3: "第三階段",
    profileAcademyLabel: "就讀學院：",
    profileAcademyNone: "未入學",
    profileAcademyElement: "奧蕾莉亞元素學院",
    profileAcademyBarrier: "奧蕾莉亞結界學院",
    profileAcademyMilitary: "奧蕾莉亞邊境軍校",
    profileWeekFormat: "第 {week} / 12 週",
    profileTasksLabel: "任務：",
    profileFreeStageNote: "第三階段為自由培育期，無強制基本任務。",
    task_r1_enroll: "回覆入學信件並選擇就讀學院。",
    task_r1_uniform: "至服裝店購買學院服。",
    task_r1_schedule: "安排日程並執行一輪。",
    task_r2_allowance: "抽取一次零用錢轉盤。",
    task_r2_use_item: "於商店街購買並使用一件商品。",
    task_r2_exam: "報名一次基礎課程考核。",
    task_r3_transfer: "回覆二次測驗信件，確認轉學或留校。",
    task_r3_bakery: "前往甜點店完成一次實習。",
    task_r3_gifts: "送出 2 份禮物給認識的角色。",
    task_r4_bonds: "與 2 名（父母以外的）角色好感度達 4 心。",
    task_r4_shop10: "於商店街累計購買物品達 10 次。",
    task_r4_cert: "取得任 1 份學業證書。",

    // 能力值頁（talents.html）
    talentsTitle: "數值",
    talentsBasicHeading: "基礎屬性",
    talentsMagicHeading: "魔法天賦",
    statKnowledge: "學識",
    statCraft: "技藝",
    statCharm: "魅力",
    statPhysique: "體魄",
    statPerception: "感知",
    statElement: "元素",
    statBarrier: "結界",
    statSpecialUnknown: "?",
    statHealing: "治癒",

    // 商店街（street.html）
    streetBackRoom: "返回房間",
    streetShopDress: "服裝店",
    streetShopCake: "甜點店",
    streetShopFlower: "花店",
    streetShopDrug: "魔藥店",
    streetShopBook: "圖書館",
    streetShopForm: "診所",
    streetShopTicket: "劇團",
    streetShopComingSoon: "「{name}」籌備中，敬請期待！",

    // 安排日程（schedule.html）
    scheduleTitle: "安排日程",
    scheduleWeekPlan: "本週排程（7 格）",
    scheduleClear: "清空排程",
    scheduleRun: "執行本週日程",
    scheduleTabMagic: "魔法",
    scheduleTabCourse: "課程",
    scheduleTabIntern: "實習",
    scheduleTabDaily: "日常",
    scheduleResultTitle: "本週日程結算",
    scheduleResultOk: "確認",
    scheduleWeekTitle: "本週排程",
    scheduleDetailBtn: "詳情",
    scheduleDetailModeHint: "查看模式：點擊任意課程檢視詳情",
    scheduleClose: "關閉"
  }
};

const ELFIN_LANG_STORAGE_KEY = "elfin_game_settings_v1";

/* ================= 2. 讀取目前語言設定 ================= */
function getCurrentLang() {
  try {
    const saved = localStorage.getItem(ELFIN_LANG_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.textLang === "zh" || parsed.textLang === "en") {
        return parsed.textLang;
      }
    }
  } catch (err) {}
  return "en";
}

/* ================= 3. 取得單一翻譯文字 ================= */
function t(key, lang = getCurrentLang()) {
  const dict = ELFIN_DICT[lang] || ELFIN_DICT.en;
  return dict[key] ?? ELFIN_DICT.en[key] ?? key;
}

/* ================= 4. 套用翻譯到整個畫面 ================= */
function applyLanguage(lang = getCurrentLang()) {
  const safeLang = lang === "zh" ? "zh" : "en";
  document.documentElement.lang = safeLang === "zh" ? "zh-Hant" : "en";
  document.body.classList.toggle("lang-zh", safeLang === "zh");
  document.body.classList.toggle("lang-en", safeLang === "en");

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key, safeLang);
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    el.innerHTML = t(key, safeLang);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.dataset.i18nTitle;
    const translated = t(key, safeLang);
    el.setAttribute("title", translated);
    el.setAttribute("aria-label", translated);
  });
}

/* ================= 5. 載入時自動套用並掛載到全域 ================= */
window.ElfinLang = {
  get: getCurrentLang,
  t,
  apply: applyLanguage
};

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage();
});
