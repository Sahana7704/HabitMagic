import { useState } from 'react';
import { notifications } from '../lib/notifications';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';
import Header from '../components/Header';

export default function Profile({ profile, profiles, onAvatarClick, dark, onToggleDark, onSwitch, onLogout, onManageHabits, onDeleteProfile }) {
  const [permission, setPermission] = useState(notifications.getPermission());
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function handleEnableNotifs() {
    const result = await notifications.requestPermission();
    setPermission(result);
  }

  return (
    <div>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} />
      <div style={{ padding: '0 20px' }}>
        <div className="glass-card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
          <Avatar name={profile.name} seed={profile.avatarSeed} size={56} ring />
          <div>
            <p style={{ fontSize: 18, fontWeight: 800, margin: 0 }}>{profile.name}</p>
            <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: '2px 0 0', fontWeight: 600 }}>
              {profile.habits.length} habit{profile.habits.length !== 1 ? 's' : ''} · {profile.xp || 0} XP
            </p>
          </div>
        </div>

        <button
          onClick={onManageHabits}
          className="glass-card pill-btn"
          style={{ width: '100%', padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, textAlign: 'left' }}
        >
          <Icon name="tune" size={20} style={{ color: 'var(--primary)' }} />
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: 14, margin: 0 }}>Manage habits</p>
            <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: 0 }}>Edit, reschedule, or remove daily quests</p>
          </div>
          <Icon name="chevron_right" size={20} style={{ color: 'var(--on-surface-variant)' }} />
        </button>

        <div className="glass-card" style={{ padding: '16px 18px', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Icon name="notifications_active" size={20} style={{ color: 'var(--primary)' }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 14, margin: 0 }}>Reminder alarms</p>
              <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: 0 }}>
                {permission === 'granted' ? 'Enabled — works fully offline' : permission === 'denied' ? 'Blocked in browser settings' : 'Tap to allow local notifications'}
              </p>
            </div>
            {permission !== 'granted' && (
              <button onClick={handleEnableNotifs} className="pill-btn" style={{ padding: '8px 14px', background: 'var(--primary-container)', color: '#fff', fontSize: 12, fontWeight: 700 }}>
                Enable
              </button>
            )}
            {permission === 'granted' && <Icon name="check_circle" size={20} style={{ color: 'var(--tertiary)' }} />}
          </div>
        </div>

        <p style={{ fontSize: 12, fontWeight: 800, color: 'var(--on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.04em', margin: '20px 0 10px' }}>
          Switch profile
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
          {profiles.filter((p) => p.id !== profile.id).map((p) => (
            <button
              key={p.id}
              onClick={() => onSwitch(p.id)}
              className="glass-card pill-btn"
              style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}
            >
              <Avatar name={p.name} seed={p.avatarSeed} size={36} />
              <p style={{ fontWeight: 700, fontSize: 14, margin: 0, flex: 1 }}>{p.name}</p>
              <Icon name="login" size={18} style={{ color: 'var(--on-surface-variant)' }} />
            </button>
          ))}
          <button
            onClick={onLogout}
            className="glass-card pill-btn"
            style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}
          >
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface-container-high)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="person_add" size={18} />
            </div>
            <p style={{ fontWeight: 700, fontSize: 14, margin: 0, flex: 1 }}>Add a new family member</p>
            <Icon name="chevron_right" size={18} style={{ color: 'var(--on-surface-variant)' }} />
          </button>
        </div>

        <button
          onClick={onLogout}
          className="pill-btn"
          style={{ width: '100%', padding: '14px 0', border: '1.5px solid var(--outline-variant)', borderRadius: 14, fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10 }}
        >
          <Icon name="logout" size={18} /> Log out
        </button>

        {!confirmDelete ? (
          <button
            onClick={() => setConfirmDelete(true)}
            style={{ width: '100%', padding: '10px 0', color: 'var(--error)', fontWeight: 700, fontSize: 13, textAlign: 'center' }}
          >
            Delete this profile
          </button>
        ) : (
          <div className="glass-card" style={{ padding: 16, textAlign: 'center' }}>
            <p style={{ fontSize: 13, fontWeight: 700, margin: '0 0 12px' }}>Delete {profile.name}'s profile and all data?</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setConfirmDelete(false)} className="pill-btn" style={{ flex: 1, padding: '10px 0', border: '1px solid var(--outline-variant)', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
                Cancel
              </button>
              <button onClick={() => onDeleteProfile(profile.id)} className="pill-btn" style={{ flex: 1, padding: '10px 0', background: 'var(--error)', color: '#fff', borderRadius: 12, fontWeight: 700, fontSize: 13 }}>
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
