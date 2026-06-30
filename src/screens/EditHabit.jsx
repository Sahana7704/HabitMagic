import { useState } from 'react';
import { store } from '../lib/store';
import Icon from '../components/Icon';
import Header from '../components/Header';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function EditHabit({ profile, habit, onBack, onSave, onDelete, dark, onToggleDark, onAvatarClick }) {
  const isNew = !habit;
  const [name, setName] = useState(habit?.name || '');
  const [icon, setIcon] = useState(habit?.icon || store.HABIT_ICONS[0]);
  const [time, setTime] = useState(habit?.time || '08:00');
  const [days, setDays] = useState(habit?.days || [0, 1, 2, 3, 4, 5, 6]);
  const [alarmEnabled, setAlarmEnabled] = useState(habit?.alarmEnabled !== false);
  const [error, setError] = useState('');

  function toggleDay(d) {
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  }

  function handleSave() {
    if (!name.trim()) {
      setError('Give your habit a name');
      return;
    }
    if (days.length === 0) {
      setError('Pick at least one day');
      return;
    }
    onSave({ name: name.trim(), icon, time, days, alarmEnabled });
  }

  return (
    <div>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} onBack={onBack} title={isNew ? 'New habit' : 'Edit habit'} />
      <div style={{ padding: '0 20px 40px' }}>
        <div className="glass-card" style={{ padding: 18, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)' }}>Habit name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Morning yoga"
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: 20,
              fontWeight: 800,
              color: 'var(--primary)',
              padding: '8px 0 0',
            }}
          />
        </div>

        <div className="glass-card" style={{ padding: 18, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)' }}>Reminder time</label>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontSize: 24,
                fontWeight: 800,
                color: 'var(--on-surface)',
                fontFamily: 'inherit',
              }}
            />
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-container)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="schedule" size={18} style={{ color: '#fff' }} />
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)' }}>Repeat on</label>
          <div style={{ display: 'flex', gap: 6, marginTop: 10, justifyContent: 'space-between' }}>
            {DAY_LABELS.map((label, i) => {
              const active = days.includes(i);
              return (
                <button
                  key={i}
                  onClick={() => toggleDay(i)}
                  className="pill-btn"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: active ? 'var(--primary)' : 'var(--surface-container-high)',
                    color: active ? '#fff' : 'var(--on-surface-variant)',
                    fontWeight: 800,
                    fontSize: 13,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18, marginBottom: 14 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 10, display: 'block' }}>Icon</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
            {store.HABIT_ICONS.map((ic) => (
              <button
                key={ic}
                onClick={() => setIcon(ic)}
                className="pill-btn"
                style={{
                  aspectRatio: '1',
                  borderRadius: 12,
                  background: icon === ic ? 'var(--primary)' : 'var(--surface-container-high)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={ic} size={18} style={{ color: icon === ic ? '#fff' : 'var(--on-surface-variant)' }} />
              </button>
            ))}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 18, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Icon name="notifications" size={20} style={{ color: 'var(--primary)' }} />
          <p style={{ fontWeight: 700, fontSize: 14, margin: 0, flex: 1 }}>Notification alarm</p>
          <button
            onClick={() => setAlarmEnabled((v) => !v)}
            className="pill-btn"
            style={{
              width: 46,
              height: 26,
              borderRadius: 99,
              background: alarmEnabled ? 'var(--primary)' : 'var(--surface-container-high)',
              position: 'relative',
              padding: 2,
            }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: '#fff',
                transform: alarmEnabled ? 'translateX(20px)' : 'translateX(0)',
                transition: 'transform 0.2s ease',
              }}
            />
          </button>
        </div>

        {error && <p style={{ color: 'var(--error)', fontSize: 13, fontWeight: 700, marginBottom: 12, textAlign: 'center' }}>{error}</p>}

        <button onClick={handleSave} className="pill-btn gradient-btn" style={{ width: '100%', padding: '15px 0', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
          <Icon name="check" size={18} /> Save habit
        </button>

        {!isNew && (
          <button
            onClick={() => onDelete(habit.id)}
            className="pill-btn"
            style={{ width: '100%', padding: '14px 0', border: '1.5px solid var(--error)', borderRadius: 14, color: 'var(--error)', fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Icon name="delete" size={18} /> Delete habit
          </button>
        )}
      </div>
    </div>
  );
}
