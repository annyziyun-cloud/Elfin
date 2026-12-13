/* ================= 1. 存檔系統設定與常數 ================= */
const SAVES_STORAGE_KEY = "elfin_save_slots_v1";
const ACTIVE_SLOT_KEY = "elfin_active_slot_v1";
const MAX_SAVE_SLOTS = 4;

// ★ 測試完畢後，把這裡改成 false 即可關閉假存檔 ★
const ENABLE_MOCK_SAVES = true;

const MOCK_SAVE_DATA = [
  {
    age: 6,
    name: "Elfin",
    savedAt: "2026/12/13 09:30",
    targetPage: "game.html"
  },
  {
    age: 15,
    name: "Aurelia",
    savedAt: "2026/12/13 14:20",
    targetPage: "game.html"
  },
  null,
  null
];

/* ================= 2. 讀寫與操作函式 ================= */
function createEmptySlots() {
  return Array.from({ length: MAX_SAVE_SLOTS }, () => null);
}

function getSaveSlots() {
  try {
    const raw = localStorage.getItem(SAVES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === MAX_SAVE_SLOTS) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("讀取存檔失敗，重置為空槽");
  }

  if (ENABLE_MOCK_SAVES) {
    saveAllSlots(MOCK_SAVE_DATA);
    return [...MOCK_SAVE_DATA];
  }
  return createEmptySlots();
}

function saveAllSlots(slots) {
  try {
    localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(slots));
  } catch (err) {
    console.warn("寫入存檔失敗");
  }
}

function writeSaveSlot(index, data) {
  if (index < 0 || index >= MAX_SAVE_SLOTS) return false;
  const slots = getSaveSlots();
  slots[index] = {
    ...data,
    savedAt: formatNowTimestamp()
  };
  saveAllSlots(slots);
  return true;
}

function deleteSaveSlot(index) {
  if (index < 0 || index >= MAX_SAVE_SLOTS) return false;
  const slots = getSaveSlots();
  slots[index] = null;
  saveAllSlots(slots);
  return true;
}

function isSavesFull() {
  const slots = getSaveSlots();
  return slots.every((slot) => slot !== null);
}

function getFirstEmptySlotIndex() {
  const slots = getSaveSlots();
  return slots.findIndex((slot) => slot === null);
}

function setActiveSlot(index) {
  try {
    sessionStorage.setItem(ACTIVE_SLOT_KEY, String(index));
  } catch (err) {}
}

function getActiveSlot() {
  try {
    const raw = sessionStorage.getItem(ACTIVE_SLOT_KEY);
    if (raw !== null) {
      const idx = Number(raw);
      if (Number.isInteger(idx) && idx >= 0 && idx < MAX_SAVE_SLOTS) {
        return idx;
      }
    }
  } catch (err) {}
  return -1;
}

// 寫入目前啟用的存檔槽（若直接開 game.html 測試，會自動找第一個空槽）
function saveCurrentSlot(data) {
  let index = getActiveSlot();
  if (index === -1) {
    index = getFirstEmptySlotIndex();
  }
  if (index === -1) return false;

  const slots = getSaveSlots();
  const prev = slots[index] || {};
  const merged = {
    targetPage: "game.html",
    ...prev,
    ...data
  };

  setActiveSlot(index);
  return writeSaveSlot(index, merged);
}

function formatNowTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}/${pad(now.getMonth() + 1)}/${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

/* ================= 3. 掛載到全域供 index.js 與 game.js 共用 ================= */
window.ElfinSaves = {
  MAX_SLOTS: MAX_SAVE_SLOTS,
  getAll: getSaveSlots,
  write: writeSaveSlot,
  remove: deleteSaveSlot,
  isFull: isSavesFull,
  getFirstEmpty: getFirstEmptySlotIndex,
  setActiveSlot,
  getActiveSlot,
  saveCurrent: saveCurrentSlot
};
