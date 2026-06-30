import { store } from '../lib/store';
import Icon from '../components/Icon';
import Header from '../components/Header';

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function describeDays(days) {
  if (days.length === 7) return 'Daily';
  if (days.length === 0) return 'Never';
  return days.sort().map((d) => DAY_LABELS[d]).join(', ');
}

export default function ManageHabits({ profile, onBack, onEditHabit, onAddHabit, dark, onToggleDark, onAvatarClick }) {
  return (
    <div>
      <Header profile={profile} dark={dark} onToggleDark={onToggleDark} onAvatarClick={onAvatarClick} onBack={onBack} title="Manage habits" />
      <div style={{ padding: '0 20px 100px' }}>
        <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', fontWeight: 600, margin: '0 0 18px' }}>
          Fine-tune your magic routines.
        </p>

        {profile.habits.length === 0 && (
          <div className="glass-card" style={{ padding: '32px 20px', textAlign: 'center' }}>
            <Icon name="auto_awesome" size={28} style={{ color: 'var(--primary)' }} />
            <p style={{ fontWeight: 700, margin: '10px 0 4px' }}>No habits yet</p>
            <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0 }}>Add your first daily quest below.</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {profile.habits.map((habit) => (
            <div key={habit.id} className="glass-card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 12,
                  background: 'var(--primary-container)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon name={habit.icon} size={20} style={{ color: '#fff' }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontWeight: 700, fontSize: 14, margin: 0 }}>{habit.name}</p>
                <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: '2px 0 0', fontWeight: 600 }}>
                  {describeDays(habit.days)} · {formatTime(habit.time)}
                </p>
              </div>
              <button onClick={() => onEditHabit(habit.id)} className="pill-btn" style={{ padding: 6 }} aria-label="Edit habit">
                <Icon name="edit" size={18} style={{ color: 'var(--on-surface-variant)' }} />
              </button>
            </div>
          ))}
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--on-surface-variant)', fontWeight: 600, margin: '24px 0' }}>
          Stay consistent, stay magic.
        </p>
      </div>

      <button
        onClick={() => onAddHabit()}
        className="pill-btn gradient-btn"
        style={{
          position: 'fixed',
          bottom: 28,
          right: 'calc(50% - 240px + 24px)',
          width: 56,
          height: 56,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(124,58,237,0.4)',
          zIndex: 20,
        }}
        aria-label="Add habit"
      >
        <Icon name="add" size={26} style={{ color: '#fff' }} />
      </button>
    </div>
  );
}

function formatTime(t) {
  const [h, m] = t.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}
