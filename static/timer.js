// Pomodoro Timer — client-side countdown. Flask only serves the page and
// default interval values; switching between work/break happens entirely
// here so it doesn't need a server round trip.

const PLANT_STAGES = ["🌱", "🌿", "🪴", "🌳"];

const state = {
  mode: "work",
  remaining: 0,
  total: 0,
  running: false,
  intervalId: null,
  sessionsCompleted: 0,
};

const timeDisplay = document.getElementById("time-display");
const modeLabel = document.getElementById("mode-label");
const ringProgress = document.getElementById("ring-progress");
const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const workInput = document.getElementById("work-minutes");
const breakInput = document.getElementById("break-minutes");
const plantStageEl = document.getElementById("plant-stage");
const growthCaption = document.getElementById("growth-caption");
const soundToggle = document.getElementById("sound-toggle");

const RING_CIRCUMFERENCE = 2 * Math.PI * 108;

// --- Sound: a short chime when a session ends, so you can tell it's over
// without needing to be looking at the screen. Built with the Web Audio
// API (a couple of oscillator tones) instead of an audio file, so there's
// nothing to download and no asset to keep in sync with the repo.
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  // Browsers suspend contexts created/resumed outside a user gesture; the
  // start button click that gets us here counts as one.
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, freq, startTime, duration) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = freq;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function playChime(mode) {
  if (!soundToggle.checked) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    // Break starting: a brighter three-note rise. Work starting again: a
    // shorter two-note dip — different enough to tell apart by ear alone.
    const notes = mode === "break" ? [523.25, 659.25, 783.99] : [659.25, 523.25];
    notes.forEach((freq, i) => playTone(ctx, freq, now + i * 0.16, 0.35));
  } catch (e) {
    // Sound is a nice-to-have; never let it break the timer itself.
  }
}

function minutesToSeconds(minutesStr) {
  const minutes = parseFloat(minutesStr);
  return Math.max(1, Math.round((isNaN(minutes) ? 1 : minutes) * 60));
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function render() {
  timeDisplay.textContent = formatTime(state.remaining);
  modeLabel.textContent = state.mode === "work" ? "Work" : "Break";
  modeLabel.classList.toggle("break", state.mode === "break");
  ringProgress.classList.toggle("break", state.mode === "break");

  const fraction = state.total > 0 ? state.remaining / state.total : 0;
  ringProgress.setAttribute("stroke-dashoffset", String(RING_CIRCUMFERENCE * (1 - fraction)));
}

function renderGrowth() {
  const stageIndex = Math.min(state.sessionsCompleted, PLANT_STAGES.length - 1);
  plantStageEl.textContent = PLANT_STAGES[stageIndex];
  const label = state.sessionsCompleted === 1 ? "session" : "sessions";
  growthCaption.textContent = `${state.sessionsCompleted} work ${label} completed`;
}

function notify(title) {
  if (!("Notification" in window)) return;
  try {
    if (Notification.permission === "granted") {
      new Notification(title);
    } else if (Notification.permission !== "denied") {
      Notification.requestPermission();
    }
  } catch (e) {
    // Notifications aren't available in every environment (e.g. some
    // embedded/headless browsers) — the timer itself must not depend on it.
  }
}

function switchMode() {
  if (state.mode === "work") {
    state.sessionsCompleted += 1;
    renderGrowth();
    state.mode = "break";
    state.total = minutesToSeconds(breakInput.value);
  } else {
    state.mode = "work";
    state.total = minutesToSeconds(workInput.value);
  }
  state.remaining = state.total;
  notify(state.mode === "break" ? "Break time!" : "Back to work!");
  playChime(state.mode);
  render();
}

function tick() {
  state.remaining -= 1;
  if (state.remaining <= 0) {
    switchMode();
    return;
  }
  render();
}

function start() {
  if (state.running) return;
  // Creating/resuming the AudioContext here (inside a click handler) is
  // what lets the end-of-session chime actually play later, uninterrupted
  // by browser autoplay restrictions.
  getAudioContext();
  if (state.total === 0) {
    state.total = minutesToSeconds(workInput.value);
    state.remaining = state.total;
  }
  state.running = true;
  startBtn.textContent = "Pause";
  state.intervalId = setInterval(tick, 1000);
  render();
}

function pause() {
  state.running = false;
  startBtn.textContent = "Start";
  clearInterval(state.intervalId);
}

function toggleStart() {
  if (state.running) {
    pause();
  } else {
    start();
  }
}

function reset() {
  pause();
  state.mode = "work";
  state.total = minutesToSeconds(workInput.value);
  state.remaining = state.total;
  render();
}

startBtn.addEventListener("click", toggleStart);
resetBtn.addEventListener("click", reset);
[workInput, breakInput].forEach((input) => {
  input.addEventListener("change", () => {
    if (!state.running) reset();
  });
});

// Remember the sound on/off preference across visits.
try {
  const savedPref = localStorage.getItem("pomodoro-sound-enabled");
  if (savedPref !== null) soundToggle.checked = savedPref === "true";
} catch (e) {
  // Storage may be unavailable (private browsing, etc.) — default stays checked.
}
soundToggle.addEventListener("change", () => {
  try {
    localStorage.setItem("pomodoro-sound-enabled", String(soundToggle.checked));
  } catch (e) {
    // Non-fatal — the preference just won't persist this session.
  }
});

reset();
renderGrowth();
