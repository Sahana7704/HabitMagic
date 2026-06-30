// Fully offline data layer. Everything lives in localStorage.
// No network calls, no backend — works with zero internet connection.

const DB_KEY = 'habitmagic_db_v1';
const SESSION_KEY = 'habitmagic_session_v1';

const STICKER_CATALOG = [
  { id: 'earth_warrior', name: 'Earth Warrior', icon: 'eco', days: 3, color: 'tertiary' },
  { id: 'fire_starter', name: 'Fire Starter', icon: 'local_fire_department', days: 5, color: 'secondary' },
  { id: 'moon_walker', name: 'Moon Walker', icon: 'bedtime', days: 7, color: 'primary' },
  { id: 'space_cadet', name: 'Space Cadet', icon: 'rocket_launch', days: 10, color: 'primary' },
  { id: 'magic_touch', name: 'Magic Touch', icon: 'auto_awesome', days: 14, color: 'secondary' },
  { id: 'bubble_master', name: 'Bubble Master', icon: 'bubble_chart', days: 21, color: 'tertiary' },
  { id: 'stardust_hero', name: 'Stardust Hero', icon: 'star', days: 30, color: 'secondary' },
  { id: 'diamond_heart', name: 'Diamond Heart', icon: 'diamond', days: 50, color: 'primary' },
  { id: 'pawsome_buddy', name: 'Pawsome Buddy', icon: 'pets', days: 75, color: 'tertiary' },
  { id: 'solar_surfer', name: 'Solar Surfer', icon: 'wb_sunny', days: 100, color: 'secondary' },
];

const HABIT_ICONS = [
  'medication', 'self_improvement', 'water_drop', 'menu_book', 'directions_run',
  'bedtime', 'fitness_center', 'restaurant', 'spa', 'work', 'school', 'pets',
  'savings', 'brush', 'music_note', 'code',
];

function todayISO(d = new Date()) {
  return d.toISOString().slice(0, 10);
}

function loadDB() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (!raw) return { profiles: [] };
    return JSON.parse(raw);
  } catch {
    return { profiles: [] };
  }
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

// ---------- Profiles ----------

function getProfiles() {
  return loadDB().profiles;
}

function getProfile(profileId) {
  return loadDB().profiles.find((p) => p.id === profileId) || null;
}

function createProfile({ name, pin, avatarSeed }) {
  const db = loadDB();
  const profile = {
    id: uid('user'),
    name,
    pin: pin || '',
    avatarSeed: avatarSeed || name.charCodeAt(0),
    createdAt: Date.now(),
    habits: [],
    completions: {}, // { 'YYYY-MM-DD': [habitId, ...] }
    unlockedStickers: [], // [{ stickerId, unlockedAt }]
    xp: 0,
  };
  db.profiles.push(profile);
  saveDB(db);
  return profile;
}

function updateProfile(profileId, patch) {
  const db = loadDB();
  const idx = db.profiles.findIndex((p) => p.id === profileId);
  if (idx === -1) return null;
  db.profiles[idx] = { ...db.profiles[idx], ...patch };
  saveDB(db);
  return db.profiles[idx];
}

function deleteProfile(profileId) {
  const db = loadDB();
  db.profiles = db.profiles.filter((p) => p.id !== profileId);
  saveDB(db);
}

// ---------- Session ----------

function getSession() {
  return localStorage.getItem(SESSION_KEY);
}
function setSession(profileId) {
  if (profileId) localStorage.setItem(SESSION_KEY, profileId);
  else localStorage.removeItem(SESSION_KEY);
}

// ---------- Habits ----------

function addHabit(profileId, habit) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  const newHabit = {
    id: uid('habit'),
    name: habit.name,
    icon: habit.icon || 'task_alt',
    time: habit.time || '09:00',
    days: habit.days || [0, 1, 2, 3, 4, 5, 6], // 0=Sun..6=Sat
    alarmEnabled: habit.alarmEnabled !== false,
    createdAt: Date.now(),
  };
  profile.habits.push(newHabit);
  saveDB(db);
  return newHabit;
}

function updateHabit(profileId, habitId, patch) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  const idx = profile.habits.findIndex((h) => h.id === habitId);
  if (idx === -1) return null;
  profile.habits[idx] = { ...profile.habits[idx], ...patch };
  saveDB(db);
  return profile.habits[idx];
}

function deleteHabit(profileId, habitId) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return;
  profile.habits = profile.habits.filter((h) => h.id !== habitId);
  saveDB(db);
}

// ---------- Completions ----------

function isHabitScheduledToday(habit, date = new Date()) {
  return habit.days.includes(date.getDay());
}

function isCompleted(profile, habitId, dateStr = todayISO()) {
  return (profile.completions[dateStr] || []).includes(habitId);
}

function toggleCompletion(profileId, habitId, dateStr = todayISO()) {
  const db = loadDB();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return null;
  const list = profile.completions[dateStr] || [];
  let nowCompleted;
  if (list.includes(habitId)) {
    profile.completions[dateStr] = list.filter((id) => id !== habitId);
    nowCompleted = false;
  } else {
    profile.completions[dateStr] = [...list, habitId];
    profile.xp = (profile.xp || 0) + 10;
    nowCompleted = true;
  }
  saveDB(db);

  // Re-check streak + stickers after completion change
  const streak = computeStreak(profile);
  const newlyUnlocked = checkAndUnlockStickers(db, profile, streak);
  saveDB(db);

  return { profile, completed: nowCompleted, streak, newlyUnlocked };
}

// ---------- Streaks ----------

// A day "counts" toward streak if every habit scheduled for that day was completed.
function dayFullyCompleted(profile, dateStr, date) {
  const scheduled = profile.habits.filter((h) => isHabitScheduledToday(h, date));
  if (scheduled.length === 0) return false;
  const done = profile.completions[dateStr] || [];
  return scheduled.every((h) => done.includes(h.id));
}

function computeStreak(profile) {
  let streak = 0;
  const cursor = new Date();
  // allow today to be incomplete (grace) — start counting from today backwards,
  // but only break the streak on a past day that was missed.
  for (let i = 0; i < 366; i++) {
    const dStr = todayISO(cursor);
    const complete = dayFullyCompleted(profile, dStr, cursor);
    if (i === 0 && !complete) {
      // today not finished yet — don't break streak, just don't count it yet
      cursor.setDate(cursor.getDate() - 1);
      continue;
    }
    if (complete) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function todayProgress(profile) {
  const date = new Date();
  const scheduled = profile.habits.filter((h) => isHabitScheduledToday(h, date));
  const dStr = todayISO(date);
  const done = profile.completions[dStr] || [];
  const completedCount = scheduled.filter((h) => done.includes(h.id)).length;
  const pct = scheduled.length === 0 ? 0 : Math.round((completedCount / scheduled.length) * 100);
  return { scheduled, completedCount, total: scheduled.length, pct };
}

// ---------- Stickers ----------

function checkAndUnlockStickers(db, profile, streak) {
  const unlockedIds = new Set(profile.unlockedStickers.map((s) => s.stickerId));
  const newly = [];
  STICKER_CATALOG.forEach((s) => {
    if (!unlockedIds.has(s.id) && streak >= s.days) {
      profile.unlockedStickers.push({ stickerId: s.id, unlockedAt: Date.now() });
      newly.push(s);
    }
  });
  return newly;
}

function nextStickerTarget(profile, streak) {
  const unlockedIds = new Set(profile.unlockedStickers.map((s) => s.stickerId));
  const next = STICKER_CATALOG.find((s) => !unlockedIds.has(s.id));
  if (!next) return null;
  return { ...next, daysLeft: Math.max(0, next.days - streak), progress: Math.min(100, Math.round((streak / next.days) * 100)) };
}

// ---------- History (last N days for streak calendar) ----------

function getHistory(profile, days = 30) {
  const out = [];
  const cursor = new Date();
  for (let i = 0; i < days; i++) {
    const dStr = todayISO(cursor);
    out.push({
      date: dStr,
      complete: dayFullyCompleted(profile, dStr, cursor),
      isToday: i === 0,
    });
    cursor.setDate(cursor.getDate() - 1);
  }
  return out.reverse();
}

export const store = {
  STICKER_CATALOG,
  HABIT_ICONS,
  todayISO,
  getProfiles,
  getProfile,
  createProfile,
  updateProfile,
  deleteProfile,
  getSession,
  setSession,
  addHabit,
  updateHabit,
  deleteHabit,
  isHabitScheduledToday,
  isCompleted,
  toggleCompletion,
  computeStreak,
  todayProgress,
  nextStickerTarget,
  getHistory,
};
