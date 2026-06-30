const GRADIENTS = [
  ['#7c3aed', '#dc2c4f'],
  ['#005b3d', '#007650'],
  ['#630ed4', '#b90538'],
  ['#dc2c4f', '#630ed4'],
];

export default function Avatar({ name, seed = 0, size = 44, ring = false }) {
  const g = GRADIENTS[Math.abs(seed) % GRADIENTS.length];
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: `linear-gradient(135deg, ${g[0]}, ${g[1]})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontWeight: 800,
        fontSize: size * 0.42,
        flexShrink: 0,
        boxShadow: ring ? '0 0 0 2px var(--surface-container-lowest), 0 0 0 4px var(--primary)' : 'none',
      }}
    >
      {initial}
    </div>
  );
}
