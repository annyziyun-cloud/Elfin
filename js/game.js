/* ================= 1. 語言與音量設定 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const BGM_PAUSED_KEY = "bgmPaused";

function getCurrentLang() {
  try {
    // 1. 優先檢查常見的語言 key
    const candidateKeys = [
      "elfin_lang",
      "elfin_language",
      "elfin_text_lang",
      "elfinLang",
      "textLang",
      "language",
      "lang"
    ];
    for (const key of candidateKeys) {
      const val = localStorage.getItem(key);
      if (val) {
        return val.toLowerCase().includes("zh") ? "zh" : "en";
      }
    }

    // 2. 若 Settings 是存成物件或使用其他包含 lang 的 key，自動掃描
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      if (k.toLowerCase().includes("lang") || k.toLowerCase().includes("setting")) {
        const val = localStorage.getItem(k) || "";
        if (val.toLowerCase().includes("zh")) return "zh";
      }
    }

    // 3. 最後檢查 HTML lang 屬性
    const htmlLang = document.documentElement.lang || "";
    if (htmlLang.toLowerCase().startsWith("zh")) return "zh";
  } catch (err) {}
  return "en";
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

const currentLang = getCurrentLang();
const audioSettings = loadAudioSettings();
const storyData = window.STORY_CH1;
const uiText = storyData.ui[currentLang];

/* ================= 2. 取得畫面元素 ================= */
const prologueLayer = document.getElementById("prologueLayer");
const prologueVideo = document.getElementById("prologueVideo");
const btnSkipPrologue = document.getElementById("btnSkipPrologue");
const videoPlayOverlay = document.getElementById("videoPlayOverlay");

const ch1VideoLayer = document.getElementById("ch1VideoLayer");
const ch1Video = document.getElementById("ch1Video");
const btnSkipCh1Video = document.getElementById("btnSkipCh1Video");

const vnLayer = document.getElementById("vnLayer");
const vnBgWrap = document.getElementById("vnBgWrap");
const vnBgA = document.getElementById("vnBgA");
const vnBgB = document.getElementById("vnBgB");
const vnPortraitWrap = document.getElementById("vnPortraitWrap");
const vnPortrait = document.getElementById("vnPortrait");
const vnDialogueWrap = document.getElementById("vnDialogueWrap");
const vnNameTag = document.getElementById("vnNameTag");
const vnDialogueBox = document.getElementById("vnDialogueBox");
const vnDialogueText = document.getElementById("vnDialogueText");
const btnVnSkip = document.getElementById("btnVnSkip");

const vnChoicesLayer = document.getElementById("vnChoicesLayer");
const vnChoicesList = document.getElementById("vnChoicesList");

const sphereHotspotLayer = document.getElementById("sphereHotspotLayer");
const sphereGlowBtn = document.getElementById("sphereGlowBtn");

const nameModal = document.getElementById("nameModal");
const playerNameInput = document.getElementById("playerNameInput");
const nameError = document.getElementById("nameError");
const btnConfirmName = document.getElementById("btnConfirmName");

const chEndOverlay = document.getElementById("chEndOverlay");
const btnBackToTitle = document.getElementById("btnBackToTitle");

const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");

const ch1Bgm = document.getElementById("ch1Bgm");
const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

/* 套用介面語系文字 */
document.getElementById("skipPrologueText").textContent = uiText.skip;
document.getElementById("skipCh1VideoText").textContent = uiText.skip;
document.getElementById("vnSkipText").textContent = uiText.skip;
document.getElementById("tapToPlayText").textContent = uiText.tapToPlay;
document.getElementById("sphereHintText").textContent = uiText.sphereHint;
document.getElementById("nameModalTitle").textContent = uiText.nameTitle;
document.getElementById("nameModalSubtitle").textContent = uiText.nameSubtitle;
playerNameInput.placeholder = uiText.namePlaceholder;
btnConfirmName.textContent = uiText.confirm;
document.getElementById("chEndTitle").textContent = uiText.chEndTitle;
document.getElementById("chEndSub").textContent = uiText.chEndSub;
btnBackToTitle.textContent = uiText.backToTitle;

/* ================= 3. 音效與 BGM 控制 ================= */
if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}
const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

let isBgmOn = sessionStorage.getItem(BGM_PAUSED_KEY) !== "true";
let currentStage = "prologue"; // prologue | ch1_video | vn

function syncBgmState() {
  if (prologueVideo) {
    prologueVideo.volume = audioSettings.bgmVolume;
    prologueVideo.muted = !isBgmOn;
  }
  if (ch1Video) {
    ch1Video.muted = true; // 第一章影片永遠靜音，避免與 ch1-bgm 打架
  }
  if (ch1Bgm) {
    ch1Bgm.volume = audioSettings.bgmVolume;
    ch1Bgm.muted = !isBgmOn;
    if (currentStage !== "prologue" && isBgmOn && ch1Bgm.paused) {
      ch1Bgm.play().catch(() => {});
    }
  }

  bgmIcon.textContent = isBgmOn ? "♪" : "✕";
  bgmLabel.textContent = isBgmOn ? "BGM: ON" : "BGM: OFF";
  bgmToggleBtn.setAttribute("aria-pressed", String(isBgmOn));
  bgmToggleBtn.classList.toggle("is-muted", !isBgmOn);
}

bgmToggleBtn.addEventListener("mouseenter", playHoverSound);
bgmToggleBtn.addEventListener("click", () => {
  playClickSound();
  isBgmOn = !isBgmOn;
  try {
    sessionStorage.setItem(BGM_PAUSED_KEY, String(!isBgmOn));
  } catch (err) {}
  syncBgmState();
});

/* ================= 4. 階段切換：序章 → 第一章影片 → 視覺小說 ================= */
let prologueDone = false;
let ch1VideoDone = false;

function startPrologue() {
  currentStage = "prologue";
  syncBgmState();

  const p = prologueVideo.play();
  if (p !== undefined) {
    p.catch(() => {
      videoPlayOverlay.hidden = false;
    });
  }
}

videoPlayOverlay.addEventListener("click", () => {
  playClickSound();
  videoPlayOverlay.hidden = true;
  prologueVideo.play().catch(() => {});
});

function finishPrologue() {
  if (prologueDone) return;
  prologueDone = true;

  try {
    sessionStorage.removeItem("elfin_play_prologue");
  } catch (err) {}

  prologueVideo.pause();
  startCh1Video();

  prologueLayer.classList.add("is-fading-out");
  setTimeout(() => {
    prologueLayer.hidden = true;
  }, 600);
}

btnSkipPrologue.addEventListener("mouseenter", playHoverSound);
btnSkipPrologue.addEventListener("click", () => {
  playClickSound();
  finishPrologue();
});
prologueVideo.addEventListener("ended", finishPrologue);

function startCh1Video() {
  currentStage = "ch1_video";
  ch1VideoLayer.hidden = false;
  ch1Video.muted = true;

  if (ch1Bgm) {
    ch1Bgm.currentTime = 0;
    ch1Bgm.volume = audioSettings.bgmVolume;
    ch1Bgm.muted = !isBgmOn;
    ch1Bgm.play().catch(() => {});
  }

  const p = ch1Video.play();
  if (p !== undefined) {
    p.catch(() => {
      finishCh1Video();
    });
  }
}

function finishCh1Video() {
  if (ch1VideoDone) return;
  ch1VideoDone = true;

  ch1Video.pause();
  startChapter1VN();

  ch1VideoLayer.classList.add("is-fading-out");
  setTimeout(() => {
    ch1VideoLayer.hidden = true;
  }, 600);
}

btnSkipCh1Video.addEventListener("mouseenter", playHoverSound);
btnSkipCh1Video.addEventListener("click", () => {
  playClickSound();
  finishCh1Video();
});
ch1Video.addEventListener("ended", finishCh1Video);

/* ================= 5. 第一章視覺小說引擎 ================= */
let playerName = "";
let nodeIndex = 0;
let subQueue = [];
let visitedQaIds = new Set();
let isAwaitingQA = false;
let activeBgSlot = "A";
let currentBgUrl = "";

function setBackground(url) {
  if (!url || url === currentBgUrl) return;
  currentBgUrl = url;

  const nextEl = activeBgSlot === "A" ? vnBgB : vnBgA;
  const prevEl = activeBgSlot === "A" ? vnBgA : vnBgB;

  nextEl.style.backgroundImage = `url("${url}")`;
  nextEl.classList.add("is-active");
  prevEl.classList.remove("is-active");

  activeBgSlot = activeBgSlot === "A" ? "B" : "A";
}

function setPortrait(portraitPath) {
  if (portraitPath) {
    vnPortrait.src = portraitPath;
    vnPortraitWrap.classList.add("is-visible");
    vnDialogueWrap.classList.add("has-portrait");
    vnBgWrap.classList.add("is-dimmed");
  } else {
    vnPortraitWrap.classList.remove("is-visible");
    vnDialogueWrap.classList.remove("has-portrait");
    vnBgWrap.classList.remove("is-dimmed");
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// 將動作括號拆段上色，並將玩家名稱加粗上色
function formatDialogueHTML(raw) {
  const safeText = escapeHtml(raw);
  const safeName = escapeHtml(playerName || uiText.me);

  // 1. 括號內的動作／心理旁白加上 .vn-action（自動換行＋淺色）
  let html = safeText.replace(/(（[^）]+）|\([^)]+\))/g, '<span class="vn-action">$1</span>');

  // 2. 將 {player} 替換成粗體彩色玩家名
  html = html.replaceAll("{player}", `<span class="vn-player-name">${safeName}</span>`);

  // 3. 保留原本換行
  html = html.replaceAll("\n", "<br>");
  return html;
}

function resolveSpeakerName(speakerKey) {
  if (!speakerKey) return null;
  if (speakerKey === "player") return playerName || uiText.me;
  return uiText.speakers[speakerKey] || speakerKey;
}

function renderLine(lineObj) {
  if (lineObj.bg) setBackground(lineObj.bg);
  setPortrait(lineObj.portrait || null);

  vnDialogueWrap.classList.remove("is-hidden");

  const speakerName = resolveSpeakerName(lineObj.speaker);
  if (speakerName) {
    vnNameTag.textContent = speakerName;
    vnNameTag.hidden = false;
  } else {
    vnNameTag.hidden = true;
  }

  vnDialogueText.innerHTML = formatDialogueHTML(lineObj[currentLang]);
}

function startChapter1VN() {
  currentStage = "vn";
  vnLayer.hidden = false;
  syncBgmState();
  nodeIndex = 0;
  subQueue = [];
  renderCurrentNode();
}

function renderCurrentNode() {
  if (subQueue.length > 0) {
    const nextLine = subQueue.shift();
    renderLine(nextLine);
    return;
  }

  if (isAwaitingQA) {
    isAwaitingQA = false;
    showChoices(storyData.nodes[nodeIndex]);
    return;
  }

  const node = storyData.nodes[nodeIndex];
  if (!node) return;

  if (node.type === "line") {
    renderLine(node);
  } else if (node.type === "choice" || node.type === "qa_choice" || node.type === "cake_choice") {
    showChoices(node);
  } else if (node.type === "name_input") {
    openNameModal();
  } else if (node.type === "sphere_click") {
    openSphereHotspot(node);
  } else if (node.type === "end") {
    showChapterEnd();
  }
}

function advanceDialogue() {
  if (!vnChoicesLayer.hidden || !nameModal.hidden || !sphereHotspotLayer.hidden || !chEndOverlay.hidden) {
    return;
  }

  playClickSound();

  if (subQueue.length > 0 || isAwaitingQA) {
    renderCurrentNode();
    return;
  }

  nodeIndex += 1;
  renderCurrentNode();
}

vnDialogueBox.addEventListener("click", advanceDialogue);
document.addEventListener("keydown", (e) => {
  if (currentStage !== "vn") return;
  if (e.key === "Enter" || e.key === " ") {
    if (!nameModal.hidden) return;
    e.preventDefault();
    advanceDialogue();
  }
});

/* ================= 6. 選項處理（已修正跳句問題） ================= */
function showChoices(node) {
  setPortrait(null);
  vnDialogueWrap.classList.add("is-hidden");
  vnChoicesList.innerHTML = "";
  vnChoicesLayer.hidden = false;

  node.options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vn-choice-btn";
    btn.textContent = opt[currentLang];

    if (node.type === "qa_choice" && opt.id && visitedQaIds.has(opt.id)) {
      btn.classList.add("is-visited");
    }

    btn.addEventListener("mouseenter", playHoverSound);
    btn.addEventListener("click", () => {
      playClickSound();
      vnChoicesLayer.hidden = true;

      if (node.type === "choice") {
        // 播完 subQueue 後，下一次點擊才會自動 nodeIndex += 1，不會跳過媽媽介紹球
        subQueue = [...opt.reply];
        renderCurrentNode();
      } else if (node.type === "qa_choice") {
        if (opt.isExit) {
          nodeIndex += 1;
          renderCurrentNode();
        } else {
          visitedQaIds.add(opt.id);
          subQueue = [...opt.reply];
          isAwaitingQA = true;
          renderCurrentNode();
        }
      } else if (node.type === "cake_choice") {
        saveProgress({ cakeChoice: opt.value });
        const replyLine = opt.value === "none" ? node.replyNone : node.replyCake;
        subQueue = [replyLine];
        renderCurrentNode();
      }
    });

    vnChoicesList.appendChild(btn);
  });
}

/* ================= 7. 命名彈窗與存檔 ================= */
function openNameModal() {
  setPortrait(null);
  vnDialogueWrap.classList.add("is-hidden");
  nameError.hidden = true;
  nameModal.hidden = false;
  playerNameInput.focus();
}

function submitPlayerName() {
  const val = playerNameInput.value.trim();
  if (!val) {
    nameError.textContent = uiText.nameError;
    nameError.hidden = false;
    return;
  }

  playClickSound();
  playerName = val;
  saveProgress({ name: playerName, age: 5, chapter: 1 });

  nameModal.hidden = true;
  nodeIndex += 1;
  renderCurrentNode();
}

btnConfirmName.addEventListener("click", submitPlayerName);
playerNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") submitPlayerName();
});

function saveProgress(patch) {
  try {
    const key = "elfin_current_save_data";
    const prev = JSON.parse(localStorage.getItem(key) || "{}");
    const updated = { ...prev, ...patch, updatedAt: Date.now() };
    localStorage.setItem(key, JSON.stringify(updated));

    if (window.ElfinSaves && typeof window.ElfinSaves.saveCurrent === "function") {
      window.ElfinSaves.saveCurrent(updated);
    }
  } catch (err) {}
}

/* ================= 8. 能量球發光圓圈互動 ================= */
function openSphereHotspot(node) {
  setPortrait(null);
  vnDialogueWrap.classList.add("is-hidden");
  sphereHotspotLayer.hidden = false;

  sphereGlowBtn.onclick = () => {
    playClickSound();
    sphereHotspotLayer.hidden = true;
    setBackground(node.nextBg);
    nodeIndex += 1;
    renderCurrentNode();
  };
}

/* ================= 9. 右下角 Skip ▷▷：跳到下一個互動節點 ================= */
btnVnSkip.addEventListener("mouseenter", playHoverSound);
btnVnSkip.addEventListener("click", () => {
  if (!vnChoicesLayer.hidden || !nameModal.hidden || !sphereHotspotLayer.hidden || !chEndOverlay.hidden) {
    return;
  }

  playClickSound();
  subQueue = [];
  isAwaitingQA = false;

  for (let i = nodeIndex + 1; i < storyData.nodes.length; i++) {
    const n = storyData.nodes[i];
    if (n.bg) setBackground(n.bg);
    if (n.interactive) {
      nodeIndex = i;
      renderCurrentNode();
      return;
    }
  }
});

/* ================= 10. 第一章結束 ================= */
function showChapterEnd() {
  setPortrait(null);
  vnDialogueWrap.classList.add("is-hidden");
  saveProgress({ chapter: 1, ch1Completed: true });
  chEndOverlay.hidden = false;
}

btnBackToTitle.addEventListener("click", () => {
  playClickSound();
  if (typeof goToPage === "function") {
    goToPage("index.html");
  } else {
    window.location.href = "index.html";
  }
});

/* ================= 11. 啟動初始化 ================= */
syncBgmState();
const shouldPlayPrologue = sessionStorage.getItem("elfin_play_prologue") !== "false";
if (shouldPlayPrologue) {
  startPrologue();
} else {
  prologueLayer.hidden = true;
  startCh1Video();
}
