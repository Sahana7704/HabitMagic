import { useMemo } from 'react';
import { store } from '../lib/store';
import Icon from '../components/Icon';
import Header from '../components/Header';

export default function Stickers({ profile, onAvatarClick, dark, onToggleDark }) {
  const streak = useMemo(() => store.computeStreak(profile), [profile]);
  const unlockedIds = new Set(profile.unlockedStickers.map((s) => s.stickerId));
  const next = useMemo(() => store.nextStickerTarget(profile, streak), [profile, streak]);

  return (
    <div>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} />
      <div style={{ padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <p style={{ fontSize: 12, fontWeight: 800, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 6px' }}>
            {streak} day streak
          </p>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.02em' }}>
            You're doing great!
          </h2>
          <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', fontWeight: 600, margin: 0 }}>
            You've earned {profile.unlockedStickers.length} magical sticker{profile.unlockedStickers.length !== 1 ? 's' : ''} so far.
          </p>
        </div>

        {next && (
          <div className="glass-card" style={{ padding: 20, marginBottom: 18, textAlign: 'center' }}>
            <div
              style={{
                width: 56,
                height: 56,
                margin: '0 auto 12px',
                borderRadius: '50%',
                background: 'var(--surface-container-high)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="lock" size={26} style={{ color: 'var(--on-surface-variant)' }} />
            </div>
            <p style={{ fontWeight: 800, fontSize: 16, margin: '0 0 4px' }}>Next reward: "{next.name}"</p>
            <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: '0 0 14px', fontWeight: 600 }}>
              {next.daysLeft === 0
                ? 'Complete today\u2019s habits to unlock it!'
                : `Keep your streak for ${next.daysLeft} more day${next.daysLeft !== 1 ? 's' : ''} to unlock this sticker.`}
            </p>
            <div style={{ height: 8, borderRadius: 99, background: 'var(--surface-container-high)', overflow: 'hidden', marginBottom: 8 }}>
              <div
                style={{
                  height: '100%',
                  width: `${next.progress}%`,
                  background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                  borderRadius: 99,
                  transition: 'width 0.5s ease',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--on-surface-variant)', fontWeight: 700 }}>
              <span>{streak}/{next.days} days</span>
              <span>{next.daysLeft} left</span>
            </div>
          </div>
        )}

        <p style={{ fontSize: 14, fontWeight: 800, margin: '0 0 12px' }}>Your sticker vault</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingBottom: 12 }}>
          {store.STICKER_CATALOG.map((s) => {
            const unlocked = unlockedIds.has(s.id);
            return (
              <div
                key={s.id}
                className="glass-card pop-in"
                style={{
                  padding: '18px 12px',
                  textAlign: 'center',
                  opacity: unlocked ? 1 : 0.55,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    margin: '0 auto 10px',
                    borderRadius: '50%',
                    background: unlocked ? `var(--${s.color}-container)` : 'var(--surface-container-high)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: unlocked ? `0 0 18px var(--${s.color})` : 'none',
                  }}
                >
                  <Icon name={unlocked ? s.icon : 'lock'} size={24} style={{ color: unlocked ? '#fff' : 'var(--on-surface-variant)' }} />
                </div>
                <p style={{ fontSize: 13, fontWeight: 700, margin: '0 0 2px' }}>{s.name}</p>
                <p style={{ fontSize: 10, fontWeight: 800, margin: 0, color: unlocked ? 'var(--tertiary)' : 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {unlocked ? 'Unlocked' : `${s.days}-day streak`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
