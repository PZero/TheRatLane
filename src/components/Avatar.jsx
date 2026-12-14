// 20 fixed swimmer-rat characters, drawn as SVG (no uploads, no photos).
const FUR = { grey: ['#9aa3ad', '#b7c0c9'], brown: ['#8a5a3c', '#b07a55'], white: ['#d9dde2', '#f4f6f8'], black: ['#3a3f45', '#565c63'], ginger: ['#c9743a', '#e39a5f'] };

export const AVATARS = [
  { id: 'dolphin', name: 'Dolphin Dash', fur: 'grey', cap: '#ff5a5f', goggles: '#7fd6f7', extra: 'none' },
  { id: 'butterfly', name: 'Butterfly Betty', fur: 'white', cap: '#ff8fd1', goggles: '#ffd166', extra: 'bow' },
  { id: 'torpedo', name: 'Torpedo Tony', fur: 'black', cap: '#ffd166', goggles: '#ff5a5f', extra: 'none' },
  { id: 'snorkel', name: 'Snorkel Sam', fur: 'brown', cap: '#06d6a0', goggles: '#7fd6f7', extra: 'snorkel' },
  { id: 'medal', name: 'Gold Medal Gina', fur: 'ginger', cap: '#118ab2', goggles: '#ffd166', extra: 'medal' },
  { id: 'king', name: 'King of the Lane', fur: 'grey', cap: '#7b2cbf', goggles: '#7fd6f7', extra: 'crown' },
  { id: 'flip', name: 'Flip Turn Fred', fur: 'brown', cap: '#ff9f1c', goggles: '#2ec4b6', extra: 'none' },
  { id: 'backstroke', name: 'Backstroke Bea', fur: 'white', cap: '#4361ee', goggles: '#ff5a5f', extra: 'bow' },
  { id: 'shark', name: 'Shark Bait', fur: 'black', cap: '#8d99ae', goggles: '#ef233c', extra: 'fin' },
  { id: 'duck', name: 'Rubber Ducky', fur: 'ginger', cap: '#ffd60a', goggles: '#06d6a0', extra: 'duck' },
  { id: 'coach', name: 'Coach Whiskers', fur: 'grey', cap: '#2b2d42', goggles: '#ffd166', extra: 'whistle' },
  { id: 'gym', name: 'Gym Rat Gary', fur: 'brown', cap: '#ef476f', goggles: '#118ab2', extra: 'headband' },
  { id: 'mermaid', name: 'Merrat', fur: 'white', cap: '#2ec4b6', goggles: '#c77dff', extra: 'star' },
  { id: 'pirate', name: 'Captain Squeak', fur: 'black', cap: '#d62828', goggles: '#fcbf49', extra: 'patch' },
  { id: 'freestyle', name: 'Freestyle Freddie', fur: 'ginger', cap: '#3a86ff', goggles: '#ffbe0b', extra: 'none' },
  { id: 'bubbles', name: 'Bubbles', fur: 'grey', cap: '#ff99c8', goggles: '#a0c4ff', extra: 'bubbles' },
  { id: 'breaststroke', name: 'Breaststroke Bob', fur: 'brown', cap: '#80ed99', goggles: '#ff5a5f', extra: 'none' },
  { id: 'cannonball', name: 'Cannonball Cleo', fur: 'white', cap: '#f77f00', goggles: '#003049', extra: 'headband' },
  { id: 'night', name: 'Night Swimmer', fur: 'black', cap: '#3c096c', goggles: '#80ffdb', extra: 'star' },
  { id: 'lifeguard', name: 'Lifeguard Lou', fur: 'ginger', cap: '#e63946', goggles: '#f1faee', extra: 'whistle' },
];

export const avatarById = (id) => AVATARS.find((a) => a.id === id) || AVATARS[0];

export default function Avatar({ id, size = 56, title }) {
  const a = avatarById(id);
  const [dark, light] = FUR[a.fur];
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={title || a.name} className="avatar">
      <circle cx="60" cy="60" r="58" fill="#dff3ff" />
      {a.extra === 'bubbles' && (<g fill="none" stroke="#7fb7e6" strokeWidth="2"><circle cx="18" cy="40" r="6" /><circle cx="12" cy="24" r="4" /><circle cx="102" cy="30" r="5" /></g>)}
      {/* ears */}
      <circle cx="34" cy="38" r="16" fill={dark} /><circle cx="86" cy="38" r="16" fill={dark} />
      <circle cx="34" cy="38" r="9" fill="#f4a7b9" /><circle cx="86" cy="38" r="9" fill="#f4a7b9" />
      {a.extra === 'fin' && <path d="M60 2 L74 30 L46 30Z" fill="#8d99ae" />}
      {/* head */}
      <ellipse cx="60" cy="70" rx="38" ry="34" fill={light} />
      {/* swim cap */}
      <path d="M22 62 Q60 18 98 62 Q60 48 22 62Z" fill={a.cap} />
      {a.extra === 'headband' && <rect x="24" y="56" width="72" height="7" rx="3" fill="#fff" opacity=".9" />}
      {a.extra === 'crown' && <path d="M42 30 L48 16 L54 28 L60 12 L66 28 L72 16 L78 30Z" fill="#ffd166" stroke="#e0a800" strokeWidth="1.5" />}
      {a.extra === 'bow' && (<g fill="#ff4d8d"><path d="M70 30 L84 22 L84 38Z" /><path d="M98 30 L84 22 L84 38Z" /><circle cx="84" cy="30" r="4" /></g>)}
      {a.extra === 'star' && <path d="M60 26 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1z" fill="#ffd166" />}
      {a.extra === 'duck' && (<g><ellipse cx="60" cy="30" rx="12" ry="9" fill="#ffd60a" /><circle cx="68" cy="24" r="6" fill="#ffd60a" /><path d="M73 24 l7 1 -7 3z" fill="#f77f00" /><circle cx="69" cy="22" r="1.4" fill="#000" /></g>)}
      {/* goggles */}
      {a.extra === 'patch' ? (
        <g><circle cx="47" cy="68" r="10" fill="#1d2b36" /><path d="M30 60 L90 60" stroke="#1d2b36" strokeWidth="3" /><circle cx="73" cy="68" r="10" fill="#1d2b36" /><circle cx="73" cy="68" r="7" fill={a.goggles} /><circle cx="75" cy="65" r="2" fill="#fff" /></g>
      ) : (
        <g><rect x="22" y="64" width="76" height="5" fill="#1d2b36" /><circle cx="47" cy="68" r="10" fill="#1d2b36" /><circle cx="73" cy="68" r="10" fill="#1d2b36" /><circle cx="47" cy="68" r="7" fill={a.goggles} /><circle cx="73" cy="68" r="7" fill={a.goggles} /><circle cx="49" cy="65" r="2" fill="#fff" /><circle cx="75" cy="65" r="2" fill="#fff" /></g>
      )}
      {/* nose, whiskers, smile */}
      <ellipse cx="60" cy="84" rx="5" ry="4" fill="#f4a7b9" />
      <g stroke="#6b7480" strokeWidth="1.3" strokeLinecap="round"><path d="M50 86 L34 82" /><path d="M50 89 L34 92" /><path d="M70 86 L86 82" /><path d="M70 89 L86 92" /></g>
      <path d="M54 92 Q60 98 66 92" stroke="#1d2b36" strokeWidth="2" fill="none" strokeLinecap="round" />
      {a.extra === 'snorkel' && (<g><rect x="88" y="40" width="7" height="44" rx="3" fill="#ff9f1c" /><rect x="66" y="84" width="28" height="7" rx="3" fill="#ff9f1c" /></g>)}
      {a.extra === 'medal' && (<g><path d="M48 100 L60 112 L72 100" stroke="#118ab2" strokeWidth="4" fill="none" /><circle cx="60" cy="112" r="7" fill="#ffd166" stroke="#e0a800" strokeWidth="1.5" /></g>)}
      {a.extra === 'whistle' && (<g><path d="M44 100 Q60 110 76 100" stroke="#e63946" strokeWidth="2" fill="none" /><rect x="70" y="100" width="12" height="7" rx="3" fill="#adb5bd" /></g>)}
    </svg>
  );
}
