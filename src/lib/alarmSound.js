// Generates a looping alarm beep using the Web Audio API directly —
// no external audio file needed, works fully offline.

let audioCtx = null;
let isRinging = false;
let beepTimeoutId = null;
let vibrateIntervalId = null;

function getCtx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
  }
  return audioCtx;
}

function playBeepOnce() {
  if (!isRinging) return;
  const ctx = getCtx();
  const now = ctx.currentTime;

  // Two-tone "beep-beep" classic alarm sound
  [0, 0.18].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0, now + offset);
    gain.gain.linearRampToValueAtTime(0.35, now + offset + 0.01);
    gain.gain.linearRampToValueAtTime(0, now + offset + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.16);
  });

  beepTimeoutId = setTimeout(playBeepOnce, 600);
}

function startAlarm() {
  if (isRinging) return;
  isRinging = true;
  try {
    const ctx = getCtx();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    // Audio context may be blocked until a user gesture; the visible
    // alarm screen + system notification still cover that case.
  }
  playBeepOnce();

  if (navigator.vibrate) {
    navigator.vibrate([400, 200, 400, 200]);
    vibrateIntervalId = setInterval(() => navigator.vibrate([400, 200, 400, 200]), 1200);
  }
}

function stopAlarm() {
  isRinging = false;
  if (beepTimeoutId) clearTimeout(beepTimeoutId);
  beepTimeoutId = null;
  if (vibrateIntervalId) clearInterval(vibrateIntervalId);
  vibrateIntervalId = null;
  if (navigator.vibrate) navigator.vibrate(0);
}

export const alarmSound = { startAlarm, stopAlarm };
