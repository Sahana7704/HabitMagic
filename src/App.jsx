import { useEffect, useState, useCallback, useRef } from 'react';
import { store } from './lib/store';
import { notifications } from './lib/notifications';
import Login from './screens/Login';
import Tasks from './screens/Tasks';
import Streaks from './screens/Streaks';
import Stickers from './screens/Stickers';
import Profile from './screens/Profile';
import ManageHabits from './screens/ManageHabits';
import EditHabit from './screens/EditHabit';
import BottomNav from './components/BottomNav';
import AlarmRinger from './components/AlarmRinger';

export default function App() {
  const [profiles, setProfiles] = useState(() => store.getProfiles());
  const [sessionId, setSessionId] = useState(() => store.getSession());
  const [tab, setTab] = useState('tasks');
  const [view, setView] = useState('main'); // main | manage-habits | edit-habit
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [activeAlarm, setActiveAlarm] = useState(null);
  const snoozeTimers = useRef({});
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('habitmagic_dark');
    if (saved !== null) return saved === '1';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('habitmagic_dark', dark ? '1' : '0');
  }, [dark]);

  const refresh = useCallback(() => {
    setProfiles(store.getProfiles());
  }, []);

  // Start the fully-offline local notification scheduler once.
  // onAlarm fires the full-screen ringer (sound + vibration) whenever a
  // habit's reminder time hits, in addition to the silent system notification.
  useEffect(() => {
    const stop = notifications.startScheduler(
      () => store.getProfiles(),
      ({ profile, habit }) => setActiveAlarm({ profile, habit }),
    );
    return stop;
  }, []);

  function dismissAlarm() {
    setActiveAlarm(null);
  }

  function snoozeAlarm() {
    if (!activeAlarm) return;
    const { profile, habit } = activeAlarm;
    setActiveAlarm(null);
    const timerId = setTimeout(() => {
      setActiveAlarm({ profile, habit });
    }, 5 * 60 * 1000);
    snoozeTimers.current[habit.id] = timerId;
  }

  const profile = profiles.find((p) => p.id === sessionId) || null;

  function handleLogin(profileId) {
    store.setSession(profileId);
    setSessionId(profileId);
    setTab('tasks');
    setView('main');
  }

  function handleCreateProfile({ name, pin }) {
    const p = store.createProfile({ name, pin });
    refresh();
    return p;
  }

  function handleLogout() {
    store.setSession(null);
    setSessionId(null);
    setView('main');
  }

  function handleDeleteProfile(profileId) {
    store.deleteProfile(profileId);
    store.setSession(null);
    setSessionId(null);
    refresh();
  }

  function handleSaveHabit(data) {
    if (editingHabitId) {
      store.updateHabit(profile.id, editingHabitId, data);
    } else {
      store.addHabit(profile.id, data);
    }
    refresh();
    setEditingHabitId(null);
    setView('manage-habits');
  }

  function handleDeleteHabit(habitId) {
    store.deleteHabit(profile.id, habitId);
    refresh();
    setEditingHabitId(null);
    setView('manage-habits');
  }

  if (!profile) {
    return (
      <div className="app-shell">
        <div className="app-frame">
          <Login
            profiles={profiles}
            onLogin={handleLogin}
            onCreateProfile={handleCreateProfile}
            dark={dark}
            onToggleDark={() => setDark((d) => !d)}
          />
        </div>
        <AlarmRinger alarm={activeAlarm} onDismiss={dismissAlarm} onSnooze={snoozeAlarm} />
      </div>
    );
  }

  const headerProps = {
    profile,
    dark,
    onToggleDark: () => setDark((d) => !d),
    onAvatarClick: () => setTab('profile'),
  };

  return (
    <div className="app-shell">
      <div className="app-frame">
        {view === 'edit-habit' ? (
          <EditHabit
            {...headerProps}
            habit={editingHabitId ? profile.habits.find((h) => h.id === editingHabitId) : null}
            onBack={() => { setEditingHabitId(null); setView('manage-habits'); }}
            onSave={handleSaveHabit}
            onDelete={handleDeleteHabit}
          />
        ) : view === 'manage-habits' ? (
          <ManageHabits
            {...headerProps}
            onBack={() => setView('main')}
            onEditHabit={(id) => { setEditingHabitId(id); setView('edit-habit'); }}
            onAddHabit={() => { setEditingHabitId(null); setView('edit-habit'); }}
          />
        ) : (
          <>
            {tab === 'tasks' && (
              <Tasks
                {...headerProps}
                refresh={refresh}
                onAddHabit={() => { setEditingHabitId(null); setView('edit-habit'); }}
              />
            )}
            {tab === 'streaks' && <Streaks {...headerProps} />}
            {tab === 'stickers' && <Stickers {...headerProps} />}
            {tab === 'profile' && (
              <Profile
                {...headerProps}
                profiles={profiles}
                onSwitch={handleLogin}
                onLogout={handleLogout}
                onManageHabits={() => setView('manage-habits')}
                onDeleteProfile={handleDeleteProfile}
              />
            )}
            <BottomNav active={tab} onChange={setTab} />
          </>
        )}
      </div>
      <AlarmRinger alarm={activeAlarm} onDismiss={dismissAlarm} onSnooze={snoozeAlarm} />
    </div>
  );
}
