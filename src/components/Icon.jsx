import { ICONS } from '../lib/iconMap';

export default function Icon({ name, size = 24, style = {}, className = '' }) {
  const Cmp = ICONS[name];
  if (!Cmp) return null;
  return <Cmp size={size} style={style} className={className} aria-hidden="true" strokeWidth={2.25} />;
}
