import { useMemo } from 'react';
import { store } from '../lib/store';
import Icon from '../components/Icon';
import Header from '../components/Header';

export default function Streaks({ profile, onAvatarClick, dark, onToggleDark }) {
  const streak = useMemo(() => store.computeStreak(profile), [profile]);
  const history = useMemo(() => store.getHistory(profile, 35), [profile]);
  const totalCompletions = useMemo(
    () => Object.values(profile.completions).reduce((sum, arr) => sum + arr.length, 0),
    [profile],
  );
  const longestStreak = useMemo(() => computeLongest(profile), [profile]);

  return (
    <div>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} />
      <div style={{ padding: '0 20px' }}>
        <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 4px', letterSpacing: '-0.02em' }}>Your streaks</h2>
        <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', fontWeight: 600, margin: '0 0 18px' }}>
          Consistency builds magic over time.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 18 }}>
          <StatCard icon="local_fire_department" label="Current streak" value={`${streak}d`} color="secondary" />
          <StatCard icon="emoji_events" label="Longest streak" value={`${longestStreak}d`} color="primary" />
          <StatCard icon="check_circle" label="Total completions" value={totalCompletions} color="tertiary" />
          <StatCard icon="bolt" label="XP earned" value={profile.xp || 0} color="primary" />
        </div>

        <div className="glass-card" style={{ padding: 18, marginBottom: 18 }}>
          <p style={{ fontSize: 13, fontWeight: 800, margin: '0 0 12px' }}>Last 35 days</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6 }}>
            {history.map((day) => (
              <div
                key={day.date}
                title={day.date}
                style={{
                  aspectRatio: '1',
                  borderRadius: 6,
                  background: day.complete
                    ? 'linear-gradient(135deg, var(--primary), var(--secondary))'
                    : 'var(--surface-container-high)',
                  border: day.isToday ? '2px solid var(--tertiary)' : 'none',
                }}
              />
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 12, fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 600 }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: 'var(--surface-container-high)' }} />
            Missed
            <div style={{ width: 10, height: 10, borderRadius: 3, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', marginLeft: 10 }} />
            Completed
          </div>
        </div>

        <div className="glass-card" style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
          <Icon name="info" size={20} style={{ color: 'var(--primary)' }} />
          <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: 0, fontWeight: 600 }}>
            A day counts toward your streak when every habit scheduled that day is completed.
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="glass-card" style={{ padding: '14px 16px' }}>
      <div
        style={{
          width: 32,
          height: 32,
          borderRadius: 10,
          background: `var(--${color}-container)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 8,
        }}
      >
        <Icon name={icon} size={17} style={{ color: '#fff' }} />
      </div>
      <p style={{ fontSize: 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>{value}</p>
      <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: '2px 0 0', fontWeight: 600 }}>{label}</p>
    </div>
  );
}

function computeLongest(profile) {
  // walk back 365 days and find the longest run of fully-completed days
  let longest = 0;
  let run = 0;
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - 365);
  for (let i = 0; i < 366; i++) {
    const dStr = store.todayISO(cursor);
    const scheduled = profile.habits.filter((h) => store.isHabitScheduledToday(h, cursor));
    const done = profile.completions[dStr] || [];
    const complete = scheduled.length > 0 && scheduled.every((h) => done.includes(h.id));
    if (complete) {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return longest;
}
