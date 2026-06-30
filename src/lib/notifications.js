// Pure client-side reminder engine. No server, no push service —
// uses the browser/OS Notification API directly, fired by a local interval
// while the app/tab is open, which covers PWA-installed usage on
// desktop and mobile (Android Chrome keeps service workers alive longer;
// iOS Safari PWAs support Notification API once installed to home screen).

let permissionState = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
let firedToday = new Set();
let intervalHandle = null;

function resetFiredIfNewDay() {
  const key = `habitmagic_fired_${new Date().toDateString()}`;
  const stored = sessionStorage.getItem('habitmagic_fired_day');
  if (stored !== key) {
    firedToday = new Set();
    sessionStorage.setItem('habitmagic_fired_day', key);
  }
}

async function requestPermission() {
  if (typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  const result = await Notification.requestPermission();
  permissionState = result;
  return result;
}

function getPermission() {
  return typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
}

function notify(title, body, icon) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: icon || '/icon-192.png',
      badge: '/icon-192.png',
      tag: title,
    });
  } catch {
    // Some mobile browsers require a service worker registration to show
    // notifications; silently ignore if unsupported in this context.
  }
}

// Checks all habits across all profiles every 30s and fires a notification
// when current time matches a habit's scheduled time and it hasn't fired yet today.
// onAlarmFn (optional) is called with { profile, habit } so the UI layer can
// ring a looping sound / show a full-screen alarm screen while the app is open.
function startScheduler(getProfilesFn, onAlarmFn) {
  resetFiredIfNewDay();
  if (intervalHandle) clearInterval(intervalHandle);

  const check = () => {
    resetFiredIfNewDay();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const currentHM = `${hh}:${mm}`;
    const dow = now.getDay();

    const profiles = getProfilesFn();
    profiles.forEach((profile) => {
      profile.habits.forEach((habit) => {
        if (!habit.alarmEnabled) return;
        if (!habit.days.includes(dow)) return;
        if (habit.time !== currentHM) return;
        const fireKey = `${profile.id}_${habit.id}_${currentHM}`;
        if (firedToday.has(fireKey)) return;
        firedToday.add(fireKey);
        notify(
          `Time for: ${habit.name}`,
          `${profile.name}, it's ${currentHM} — keep your streak alive!`,
        );
        if (typeof onAlarmFn === 'function') {
          onAlarmFn({ profile, habit });
        }
      });
    });
  };

  check();
  intervalHandle = setInterval(check, 30000);
  return () => clearInterval(intervalHandle);
}

export const notifications = {
  requestPermission,
  getPermission,
  notify,
  startScheduler,
};
