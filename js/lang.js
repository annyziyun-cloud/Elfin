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

    // Prologue頁面：
    btnSkip: "Skip",
    tapToPlayVideo: "Click anywhere to start the prologue"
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

    // Prologue頁面：
    btnSkip: "略過劇情",
    tapToPlayVideo: "點擊畫面開始播放序章"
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

  // 純文字替換
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    el.textContent = t(key, safeLang);
  });

  // 含 HTML 標籤的文字替換（如 <br>、<strong>）
  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    el.innerHTML = t(key, safeLang);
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
