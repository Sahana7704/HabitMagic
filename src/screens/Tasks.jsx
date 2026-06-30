import { useMemo, useState } from 'react';
import { store } from '../lib/store';
import Icon from '../components/Icon';
import Header from '../components/Header';

const PRAISE = [
  "You showed up for yourself today!",
  "Look at you go!",
  "Future you says thanks.",
  "That's the magic of consistency.",
  "Small step, big streak.",
  "Habit unlocked. Keep blooming.",
];

const ICON_BG = ['primary-container', 'secondary-container', 'tertiary-container'];

export default function Tasks({ profile, refresh, onAvatarClick, dark, onToggleDark, onAddHabit }) {
  const [burstId, setBurstId] = useState(null);
  const [toast, setToast] = useState(null);

  const { scheduled, completedCount, total, pct } = useMemo(() => store.todayProgress(profile), [profile]);
  const streak = useMemo(() => store.computeStreak(profile), [profile]);
  const today = new Date();
  const dateLabel = today.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  function handleToggle(habit) {
    const wasDone = store.isCompleted(profile, habit.id);
    const result = store.toggleCompletion(profile.id, habit.id);
    if (!wasDone) {
      setBurstId(habit.id);
      setTimeout(() => setBurstId(null), 700);
      const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      setToast({ text: praise, sticker: result.newlyUnlocked?.[0] });
      setTimeout(() => setToast(null), 2600);
    }
    refresh();
  }

  return (
    <div style={{ paddingBottom: 8, position: 'relative' }}>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} />

      <div style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
          <div>
            <h2 style={{ fontSize: 26, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>Today's magic</h2>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', fontWeight: 600, margin: '4px 0 0' }}>{dateLabel}</p>
          </div>
          {streak > 0 && (
            <div
              className="pill-btn"
              style={{
                background: 'linear-gradient(135deg, var(--secondary), var(--primary))',
                color: '#fff',
                padding: '8px 14px',
                fontSize: 13,
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                whiteSpace: 'nowrap',
              }}
            >
              <Icon name="local_fire_department" size={16} /> {streak} day{streak !== 1 ? 's' : ''}!
            </div>
          )}
        </div>

        <div className="glass-card" style={{ padding: '16px 18px', marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--on-surface-variant)' }}>Daily mastery</span>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--primary)' }}>{pct}%</span>
          </div>
          <div style={{ height: 10, borderRadius: 99, background: 'var(--surface-container-high)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                borderRadius: 99,
                transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
              }}
            />
          </div>
          <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: '8px 0 0', fontWeight: 600 }}>
            {completedCount} of {total} habit{total !== 1 ? 's' : ''} done today
          </p>
        </div>

        {scheduled.length === 0 && (
          <div className="glass-card" style={{ padding: '32px 20px', textAlign: 'center' }}>
            <Icon name="auto_awesome" size={32} style={{ color: 'var(--primary)' }} />
            <p style={{ fontWeight: 700, margin: '10px 0 4px' }}>No habits for today yet</p>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: '0 0 16px' }}>
              Add your first daily quest to get started.
            </p>
            <button onClick={onAddHabit} className="pill-btn gradient-btn" style={{ padding: '10px 22px', fontSize: 14 }}>
              + Add a habit
            </button>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {scheduled.map((habit, i) => {
            const done = store.isCompleted(profile, habit.id);
            return (
              <div
                key={habit.id}
                className="glass-card slide-up"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  animationDelay: `${i * 0.05}s`,
                  opacity: done ? 0.7 : 1,
                  transition: 'opacity 0.4s ease',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    background: `var(--${ICON_BG[i % 3]})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon name={habit.icon} size={22} style={{ color: '#fff' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p
                    style={{
                      fontWeight: 700,
                      fontSize: 15,
                      margin: 0,
                      textDecoration: done ? 'line-through' : 'none',
                      opacity: done ? 0.55 : 1,
                    }}
                  >
                    {habit.name}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: '2px 0 0', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Icon name="schedule" size={13} /> {formatTime(habit.time)}
                  </p>
                </div>
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => handleToggle(habit)}
                    className="pill-btn"
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      border: `2px solid ${done ? 'var(--tertiary)' : 'var(--outline-variant)'}`,
                      background: done ? 'var(--tertiary)' : 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                  >
                    {done && <Icon name="check" size={20} style={{ color: 'var(--on-tertiary)' }} />}
                  </button>
                  {burstId === habit.id && <Burst />}
                </div>
              </div>
            );
          })}
        </div>

        {scheduled.length > 0 && (
          <button
            onClick={onAddHabit}
            className="pill-btn"
            style={{
              width: '100%',
              marginTop: 14,
              padding: '12px 0',
              border: '1.5px dashed var(--outline)',
              borderRadius: 14,
              color: 'var(--on-surface-variant)',
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Icon name="add" size={16} /> Add another habit
          </button>
        )}
      </div>

      {toast && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 90,
            transform: 'translateX(-50%)',
            animation: 'toast-in 0.3s ease both',
            zIndex: 60,
            maxWidth: 340,
            width: 'calc(100% - 48px)',
          }}
        >
          <div
            className="glass-card"
            style={{
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              boxShadow: '0 8px 30px rgba(0,0,0,0.18)',
              background: 'var(--inverse-surface)',
              color: 'var(--inverse-on-surface)',
              border: 'none',
            }}
          >
            <Icon name="celebration" size={20} style={{ color: 'var(--tertiary-fixed-dim)' }} />
            <div>
              <p style={{ fontWeight: 700, fontSize: 13, margin: 0 }}>{toast.text}</p>
              {toast.sticker && (
                <p style={{ fontSize: 11, margin: '2px 0 0', opacity: 0.85 }}>
                  New sticker unlocked: {toast.sticker.name}!
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Burst() {
  const particles = Array.from({ length: 8 });
  return (
    <>
      {particles.map((_, i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dist = 26;
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        return (
          <span
            key={i}
            className="particle"
            style={{
              left: 18,
              top: 18,
              width: 6,
              height: 6,
              background: i % 2 === 0 ? 'var(--tertiary)' : 'var(--primary)',
              '--px': `${px}px`,
              '--py': `${py}px`,
            }}
          />
        );
      })}
    </>
  );
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}
