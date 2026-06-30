import { useState } from 'react';
import { store } from '../lib/store';
import Icon from '../components/Icon';
import Avatar from '../components/Avatar';

export default function Login({ profiles, onLogin, onCreateProfile, dark, onToggleDark }) {
  const [mode, setMode] = useState(profiles.length ? 'select' : 'create');
  const [selected, setSelected] = useState(profiles[0] || null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newPin, setNewPin] = useState('');

  function handlePinKey(digit) {
    setError('');
    if (digit === 'back') {
      setPin((p) => p.slice(0, -1));
      return;
    }
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === (selected?.pin?.length || 4) && selected) {
      if (selected.pin && next !== selected.pin) {
        setError('Incorrect PIN, try again');
        setTimeout(() => setPin(''), 400);
      } else if (selected.pin === '' && next.length < 4) {
        // no pin set, ignore
      } else {
        onLogin(selected.id);
      }
    }
  }

  function handleCreate() {
    if (!newName.trim()) {
      setError('Give your profile a name');
      return;
    }
    const profile = onCreateProfile({ name: newName.trim(), pin: newPin });
    onLogin(profile.id);
  }

  return (
    <div style={{ padding: '40px 24px 24px', display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onToggleDark}
          className="pill-btn"
          style={{
            width: 40,
            height: 40,
            background: 'var(--surface-container-lowest)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          }}
        >
          <Icon name={dark ? 'light_mode' : 'dark_mode'} size={18} />
        </button>
      </div>

      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <div
          style={{
            width: 84,
            height: 84,
            margin: '0 auto 20px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className="pop-in"
        >
          <Icon name="auto_awesome" size={38} style={{ color: '#fff' }} />
        </div>
        <h1 style={{ fontSize: 30, fontWeight: 800, margin: '0 0 8px', letterSpacing: '-0.02em' }}>
          {mode === 'select' ? 'Welcome back!' : 'Welcome to HabitMagic'}
        </h1>
        <p style={{ color: 'var(--on-surface-variant)', fontSize: 15, margin: '0 0 28px', fontWeight: 500 }}>
          {mode === 'select' ? 'Ready to make today magical? Let\u2019s track some habits.' : 'Create a profile to start your streak.'}
        </p>
      </div>

      {mode === 'select' && (
        <div className="glass-card pop-in" style={{ padding: 20 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Choose your profile
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 18 }}>
            {profiles.map((p) => {
              const streak = store.computeStreak(p);
              const isSel = selected?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => { setSelected(p); setPin(''); setError(''); }}
                  className="pill-btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 14px 8px 8px',
                    borderRadius: 999,
                    background: isSel ? 'var(--surface-container-high)' : 'var(--surface-container-low)',
                    border: isSel ? '1.5px solid var(--primary)' : '1px solid var(--outline-variant)',
                  }}
                >
                  <Avatar name={p.name} seed={p.avatarSeed} size={32} />
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>{p.name}</div>
                    <div style={{ fontSize: 10, color: 'var(--on-surface-variant)' }}>{streak} day streak</div>
                  </div>
                </button>
              );
            })}
            <button
              onClick={() => setMode('create')}
              className="pill-btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 999,
                border: '1.5px dashed var(--outline)',
                color: 'var(--on-surface-variant)',
              }}
            >
              <Icon name="person_add" size={16} />
              <span style={{ fontSize: 12, fontWeight: 700 }}>Add member</span>
            </button>
          </div>

          {selected && (
            <>
              <p style={{ fontSize: 13, fontWeight: 600, margin: '0 0 10px', textAlign: 'center' }}>
                {selected.pin ? `Enter PIN for ${selected.name}` : `Tap unlock to continue as ${selected.name}`}
              </p>
              {selected.pin && (
                <>
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginBottom: 16 }}>
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          background: i < pin.length ? 'var(--primary)' : 'var(--surface-container-high)',
                          border: '1px solid var(--outline-variant)',
                        }}
                      />
                    ))}
                  </div>
                  {error && (
                    <p style={{ color: 'var(--error)', fontSize: 12, textAlign: 'center', marginTop: -8, marginBottom: 10, fontWeight: 600 }}>
                      {error}
                    </p>
                  )}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'back', '0', 'go'].map((k) => (
                      <button
                        key={k}
                        onClick={() => (k === 'go' ? handlePinKey('go-noop') : handlePinKey(k))}
                        className="pill-btn"
                        style={{
                          padding: '12px 0',
                          borderRadius: 12,
                          background: 'var(--surface-container-low)',
                          fontSize: 15,
                          fontWeight: 700,
                          opacity: k === 'go' ? 0 : 1,
                          pointerEvents: k === 'go' ? 'none' : 'auto',
                        }}
                      >
                        {k === 'back' ? <Icon name="backspace" size={16} /> : k === 'go' ? '' : k}
                      </button>
                    ))}
                  </div>
                </>
              )}
              <button
                onClick={() => onLogin(selected.id)}
                className="pill-btn gradient-btn"
                style={{ width: '100%', padding: '14px 0', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              >
                Unlock the magic <Icon name="auto_fix_high" size={18} />
              </button>
            </>
          )}
        </div>
      )}

      {mode === 'create' && (
        <div className="glass-card pop-in" style={{ padding: 20 }}>
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)' }}>Your name</label>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Sahana"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid var(--outline-variant)',
              background: 'var(--surface-container-lowest)',
              color: 'var(--on-surface)',
              fontSize: 15,
              margin: '8px 0 16px',
              fontWeight: 600,
            }}
          />
          <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)' }}>
            4-digit PIN (optional, for shared devices)
          </label>
          <input
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder="Leave blank for no PIN"
            inputMode="numeric"
            style={{
              width: '100%',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid var(--outline-variant)',
              background: 'var(--surface-container-lowest)',
              color: 'var(--on-surface)',
              fontSize: 15,
              margin: '8px 0 16px',
              fontWeight: 600,
              letterSpacing: 4,
            }}
          />
          {error && <p style={{ color: 'var(--error)', fontSize: 12, fontWeight: 600 }}>{error}</p>}
          <button
            onClick={handleCreate}
            className="pill-btn gradient-btn"
            style={{ width: '100%', padding: '14px 0', fontSize: 15, marginTop: 4 }}
          >
            Create profile & continue
          </button>
          {profiles.length > 0 && (
            <button
              onClick={() => { setMode('select'); setError(''); }}
              style={{ width: '100%', textAlign: 'center', marginTop: 14, fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}
            >
              Back to profiles
            </button>
          )}
        </div>
      )}

      <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--on-surface-variant)', marginTop: 'auto', paddingTop: 28 }}>
        All your data stays on this device — no internet required.
      </p>
    </div>
  );
}
