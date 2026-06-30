// Native alarm scheduling via Capacitor's LocalNotifications plugin.
// Unlike the old JS-interval approach, these are scheduled with the OS
// (AlarmManager on Android) and will fire even if the app is fully closed
// or the phone is locked — because the OS owns the trigger, not the page.
//
// Each habit gets one repeating notification per scheduled weekday, with
// a custom sound (android/app/src/main/res/raw/alarm.wav) and vibration.

import { LocalNotifications } from '@capacitor/local-notifications';

// Capacitor schedule "weekday" is 1=Sun..7=Sat. Our habit.days uses 0=Sun..6=Sat.
function toCapacitorWeekday(jsDay) {
  return jsDay + 1;
}

// Deterministic numeric id per (habit, weekday) so we can reliably cancel/replace.
function notifId(habitId, weekday) {
  let hash = 0;
  const str = `${habitId}_${weekday}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash % 2147483647;
}

async function requestPermission() {
  const result = await LocalNotifications.requestPermissions();
  return result.display; // 'granted' | 'denied' | 'prompt'
}

async function getPermission() {
  const result = await LocalNotifications.checkPermissions();
  return result.display;
}

// Cancel any previously scheduled notifications for a habit (all 7 possible weekdays).
async function cancelHabitAlarms(habitId) {
  const ids = [1, 2, 3, 4, 5, 6, 7].map((w) => ({ id: notifId(habitId, w) }));
  try {
    await LocalNotifications.cancel({ notifications: ids });
  } catch {
    // Fine if nothing was scheduled yet.
  }
}

// Schedule (or reschedule) a habit's reminder for every day it's active.
async function scheduleHabitAlarm(profile, habit) {
  await cancelHabitAlarms(habit.id);
  if (!habit.alarmEnabled || !habit.days || habit.days.length === 0) return;

  const [hour, minute] = habit.time.split(':').map(Number);

  const notifications = habit.days.map((jsDay) => {
    const weekday = toCapacitorWeekday(jsDay);
    return {
      id: notifId(habit.id, weekday),
      title: `Time for: ${habit.name}`,
      body: `${profile.name}, it's ${habit.time} — keep your streak alive!`,
      sound: 'alarm.wav',
      smallIcon: 'ic_stat_icon',
      channelId: 'habit-alarms',
      schedule: {
        on: { weekday, hour, minute },
        allowWhileIdle: true,
        repeats: true,
      },
      extra: { habitId: habit.id, profileId: profile.id },
    };
  });

  await LocalNotifications.schedule({ notifications });
}

// Re-sync every habit's alarms for every profile. Call this on app start
// and any time a habit is added/edited/deleted so schedules stay accurate.
async function syncAllAlarms(profiles) {
  const perm = await getPermission();
  if (perm !== 'granted') return;

  // Create a dedicated high-importance channel so Android lets the sound
  // and vibration through even in Do Not Disturb-adjacent settings.
  try {
    await LocalNotifications.createChannel({
      id: 'habit-alarms',
      name: 'Habit Alarms',
      description: 'Ringing reminders for your daily habits',
      importance: 5, // IMPORTANCE_HIGH
      sound: 'alarm.wav',
      vibration: true,
      visibility: 1,
    });
  } catch {
    // createChannel is Android-only; ignore on other platforms.
  }

  for (const profile of profiles) {
    for (const habit of profile.habits) {
      await scheduleHabitAlarm(profile, habit);
    }
  }
}

export const nativeAlarms = {
  requestPermission,
  getPermission,
  scheduleHabitAlarm,
  cancelHabitAlarms,
  syncAllAlarms,
};
