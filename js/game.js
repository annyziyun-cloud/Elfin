/* ================= 1. 讀取音量與 BGM 狀態 ================= */
const AUDIO_SETTINGS_KEY = "elfin_audio_settings_v2";
const BGM_PAUSED_KEY = "bgmPaused";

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

/* ================= 2. 取得畫面元素 ================= */
const prologueLayer = document.getElementById("prologueLayer");
const prologueVideo = document.getElementById("prologueVideo");
const btnSkipPrologue = document.getElementById("btnSkipPrologue");
const videoPlayOverlay = document.getElementById("videoPlayOverlay");

const bgmToggleBtn = document.getElementById("bgmToggleBtn");
const bgmIcon = document.getElementById("bgmIcon");
const bgmLabel = document.getElementById("bgmLabel");

const mainGameLayer = document.getElementById("mainGameLayer");

const sfxHover = document.getElementById("sfxHover");
const sfxClick = document.getElementById("sfxClick");

if (sfxHover) sfxHover.volume = audioSettings.sfxVolume;
if (sfxClick) sfxClick.volume = audioSettings.sfxVolume;

function playSfx(audioEl) {
  if (!audioEl || audioSettings.sfxVolume <= 0) return;
  audioEl.currentTime = 0;
  audioEl.play().catch(() => {});
}

const playHoverSound = () => playSfx(sfxHover);
const playClickSound = () => playSfx(sfxClick);

/* ================= 3. BGM: ON/OFF 同步控制（控制影片音量／靜音） ================= */
let isBgmOn = sessionStorage.getItem(BGM_PAUSED_KEY) !== "true";

function syncBgmState() {
  if (prologueVideo) {
    prologueVideo.volume = audioSettings.bgmVolume;
    prologueVideo.muted = !isBgmOn;
  }

  if (bgmIcon) bgmIcon.textContent = isBgmOn ? "♪" : "✕";
  if (bgmLabel) bgmLabel.textContent = isBgmOn ? "BGM: ON" : "BGM: OFF";
  if (bgmToggleBtn) {
    bgmToggleBtn.setAttribute("aria-pressed", String(isBgmOn));
    bgmToggleBtn.classList.toggle("is-muted", !isBgmOn);
  }
}

if (bgmToggleBtn) {
  bgmToggleBtn.addEventListener("mouseenter", playHoverSound);
  bgmToggleBtn.addEventListener("click", () => {
    playClickSound();
    isBgmOn = !isBgmOn;
    try {
      sessionStorage.setItem(BGM_PAUSED_KEY, String(!isBgmOn));
    } catch (err) {}
    syncBgmState();
  });
}

/* ================= 4. 結束或略過序章，進入主畫面 ================= */
let hasEnteredGame = false;

function enterMainGame() {
  if (hasEnteredGame) return;
  hasEnteredGame = true;

  try {
    sessionStorage.removeItem("elfin_play_prologue");
  } catch (err) {}

  if (prologueVideo) {
    prologueVideo.pause();
  }

  if (mainGameLayer) {
    mainGameLayer.hidden = false;
  }

  if (prologueLayer) {
    prologueLayer.classList.add("is-fading-out");
    setTimeout(() => {
      prologueLayer.hidden = true;
    }, 600);
  }
}

/* ================= 5. 啟動序章影片播放 ================= */
function startPrologueVideo() {
  if (!prologueVideo) {
    enterMainGame();
    return;
  }

  syncBgmState();

  const playPromise = prologueVideo.play();
  if (playPromise !== undefined) {
    playPromise.catch(() => {
      // 若瀏覽器因政策擋住有聲自動播放，顯示柔和的點擊播放遮罩
      if (videoPlayOverlay) {
        videoPlayOverlay.hidden = false;
      }
    });
  }
}

if (videoPlayOverlay) {
  videoPlayOverlay.addEventListener("click", () => {
    playClickSound();
    videoPlayOverlay.hidden = true;
    if (prologueVideo) {
      prologueVideo.play().catch(() => {});
    }
  });
}

if (btnSkipPrologue) {
  btnSkipPrologue.addEventListener("mouseenter", playHoverSound);
  btnSkipPrologue.addEventListener("click", () => {
    playClickSound();
    enterMainGame();
  });
}

if (prologueVideo) {
  prologueVideo.addEventListener("ended", enterMainGame);
}

/* ================= 6. 初始化 ================= */
syncBgmState();

// 新遊戲進入時播放序章；若之後是從 Saves 讀取舊檔，會直接略過序章進主畫面
const shouldPlayPrologue = sessionStorage.getItem("elfin_play_prologue") !== "false";
if (shouldPlayPrologue) {
  startPrologueVideo();
} else {
  enterMainGame();
}
