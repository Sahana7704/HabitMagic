import Icon from './Icon';
import Avatar from './Avatar';

export default function Header({ profile, dark, onToggleDark, onAvatarClick, onBack, title }) {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '18px 20px 14px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {onBack ? (
          <button onClick={onBack} style={{ display: 'flex' }}>
            <Icon name="arrow_back" size={26} style={{ color: 'var(--primary)' }} />
          </button>
        ) : (
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="auto_awesome" size={16} style={{ color: '#fff' }} />
          </div>
        )}
        <h1 style={{ fontSize: title ? 22 : 22, fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
          {title || 'HabitMagic'}
        </h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={onToggleDark}
          className="pill-btn"
          style={{
            width: 36,
            height: 36,
            background: 'var(--surface-container)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          aria-label="Toggle dark mode"
        >
          <Icon name={dark ? 'light_mode' : 'dark_mode'} size={18} />
        </button>
        {profile && (
          <button onClick={onAvatarClick} style={{ display: 'flex' }}>
            <Avatar name={profile.name} seed={profile.avatarSeed} size={36} ring />
          </button>
        )}
      </div>
    </header>
  );
}
