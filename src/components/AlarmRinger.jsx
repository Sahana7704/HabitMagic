import { useEffect } from 'react';
import Icon from './Icon';
import { alarmSound } from '../lib/alarmSound';

// Full-screen "alarm clock" style overlay that rings (sound + vibration)
// until the user dismisses or snoozes it.
export default function AlarmRinger({ alarm, onDismiss, onSnooze }) {
  useEffect(() => {
    if (!alarm) return undefined;
    alarmSound.startAlarm();
    return () => alarmSound.stopAlarm();
  }, [alarm]);

  if (!alarm) return null;
  const { profile, habit } = alarm;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'linear-gradient(180deg, var(--primary-container), var(--primary))',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 32,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: 96,
          height: 96,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 24,
          animation: 'pulse 1s ease-in-out infinite',
        }}
      >
        <Icon name={habit.icon || 'notifications_active'} size={48} style={{ color: '#fff' }} />
      </div>

      <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, fontWeight: 700, margin: 0, letterSpacing: 1 }}>
        {profile.name.toUpperCase()}
      </p>
      <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, margin: '8px 0 4px' }}>
        {habit.name}
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, margin: '0 0 48px' }}>
        It's {habit.time} — keep your streak alive!
      </p>

      <div style={{ display: 'flex', gap: 16, width: '100%', maxWidth: 320 }}>
        <button
          onClick={onSnooze}
          style={{
            flex: 1,
            padding: '16px 0',
            borderRadius: 16,
            border: 'none',
            background: 'rgba(255,255,255,0.2)',
            color: '#fff',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          Snooze 5m
        </button>
        <button
          onClick={onDismiss}
          style={{
            flex: 1,
            padding: '16px 0',
            borderRadius: 16,
            border: 'none',
            background: '#fff',
            color: 'var(--primary)',
            fontWeight: 800,
            fontSize: 15,
          }}
        >
          Dismiss
        </button>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
      `}</style>
    </div>
  );
}
