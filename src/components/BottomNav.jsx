import Icon from './Icon';

const TABS = [
  { id: 'tasks', label: 'Tasks', icon: 'check_circle' },
  { id: 'streaks', label: 'Streaks', icon: 'local_fire_department' },
  { id: 'stickers', label: 'Stickers', icon: 'auto_awesome' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export default function BottomNav({ active, onChange }) {
  return (
    <nav
      className="glass-card"
      style={{
        position: 'sticky',
        bottom: 0,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '10px 8px calc(10px + env(safe-area-inset-bottom))',
        borderRadius: '20px 20px 0 0',
        borderBottom: 'none',
        marginTop: 'auto',
        zIndex: 10,
      }}
    >
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className="pill-btn"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              padding: isActive ? '8px 16px' : '8px 12px',
              background: isActive ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'transparent',
              color: isActive ? '#fff' : 'var(--on-surface-variant)',
            }}
          >
            <Icon name={tab.icon} size={20} />
            <span style={{ fontSize: 11, fontWeight: 700 }}>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
