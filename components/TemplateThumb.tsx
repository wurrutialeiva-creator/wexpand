import type { PlantillaId } from "@/lib/catalog";

/** Miniatura ilustrada (SVG ligero) de cada plantilla para el catálogo. */
export default function TemplateThumb({ id, className = "" }: { id: PlantillaId; className?: string }) {
  return (
    <svg viewBox="0 0 90 160" className={className} role="img" aria-hidden>
      {id === "sobre-amor" && (
        <>
          <defs>
            <linearGradient id="g-sa" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#3a0714" /><stop offset="1" stopColor="#6d1027" />
            </linearGradient>
          </defs>
          <rect width="90" height="160" fill="url(#g-sa)" />
          {[[15, 20], [70, 35], [25, 120], [75, 140], [50, 12]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3" ry="5" fill="#f4a3b4" opacity=".8" transform={`rotate(${i * 40} ${x} ${y})`} />
          ))}
          <rect x="12" y="75" width="66" height="44" rx="3" fill="#f3e1d3" />
          <path d="M12 75 L45 102 L78 75 Z" fill="#ead3c2" stroke="#c9a99a" strokeWidth=".5" />
          <circle cx="45" cy="100" r="7" fill="#b3243f" />
          <text x="45" y="55" textAnchor="middle" fontSize="11" fill="#ffe9e1" fontFamily="var(--font-script)">Para ti</text>
        </>
      )}
      {id === "cumple-vela" && (
        <>
          <rect width="90" height="160" fill="#fff4ea" />
          <ellipse cx="45" cy="128" rx="34" ry="4" fill="#fff" stroke="#f3d6dc" />
          <rect x="18" y="100" width="54" height="26" rx="4" fill="#f7a8b8" />
          <rect x="26" y="82" width="38" height="20" rx="4" fill="#fff0f3" />
          <path d="M26 86 q4 8 8 0 q4 8 8 0 q4 8 8 0 q4 8 8 0 q4 6 6 0 v-4 h-38z" fill="#ff8fab" />
          <rect x="43" y="62" width="4" height="20" rx="1" fill="#7bdff2" />
          <path d="M45 50 q5 6 0 11 q-5 -5 0 -11z" fill="#ffb703" />
          {[[15, 30, "#ffd166"], [72, 25, "#06d6a0"], [60, 45, "#ef476f"], [22, 55, "#118ab2"]].map(([x, y, c], i) => (
            <rect key={i} x={x as number} y={y as number} width="5" height="2.5" fill={c as string} transform={`rotate(${i * 35} ${x} ${y})`} />
          ))}
        </>
      )}
      {id === "navidad-regalo" && (
        <>
          <rect width="90" height="160" fill="#0b1530" />
          {[[18, 30, "#ffc45c"], [70, 45, "#ff7a5a"], [30, 140, "#78c8ff"], [75, 120, "#fff0c8"], [50, 20, "#78ffaa"]].map(([x, y, c], i) => (
            <circle key={i} cx={x as number} cy={y as number} r="9" fill={c as string} opacity=".35" />
          ))}
          <rect x="24" y="92" width="42" height="34" rx="2" fill="#c1272d" />
          <rect x="20" y="84" width="50" height="10" rx="2" fill="#d42a33" />
          <rect x="42" y="84" width="6" height="42" fill="#f2c14e" />
          <path d="M45 84 q-14 -14 -16 -2 z M45 84 q14 -14 16 -2 z" fill="#f6cd61" />
          {[[20, 60], [60, 70], [35, 40], [70, 100]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.3" fill="#fff" />
          ))}
        </>
      )}
      {id === "floral-lujo" && (
        <>
          <rect width="90" height="160" fill="#f7f1e8" />
          <rect x="5" y="5" width="80" height="150" fill="none" stroke="#c9a227" strokeWidth=".8" />
          {[[72, 22, 11], [58, 12, 7], [18, 140, 12], [32, 150, 7]].map(([x, y, r], i) => (
            <g key={i}>
              {Array.from({ length: 6 }).map((_, k) => (
                <ellipse key={k} cx={x} cy={y - r / 2} rx={r / 3.5} ry={r / 2} fill={i % 2 ? "#f3cfc6" : "#e9a8a8"} transform={`rotate(${k * 60} ${x} ${y})`} />
              ))}
              <circle cx={x} cy={y} r={r / 5} fill="#c9a227" />
            </g>
          ))}
          <text x="45" y="72" textAnchor="middle" fontSize="5" letterSpacing="1" fill="#a0812a">CON CARIÑO</text>
          <text x="45" y="88" textAnchor="middle" fontSize="12" fontStyle="italic" fill="#3b2f2a" fontFamily="var(--font-serif)">Mamá</text>
        </>
      )}
      {id === "polaroid-amistad" && (
        <>
          <defs>
            <linearGradient id="g-pa" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#ffe5ec" /><stop offset="1" stopColor="#d8f8ee" />
            </linearGradient>
            <linearGradient id="g-pa2" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#ffafcc" /><stop offset="1" stopColor="#fdffb6" />
            </linearGradient>
          </defs>
          <rect width="90" height="160" fill="url(#g-pa)" />
          <g transform="rotate(-4 45 70)">
            <rect x="16" y="30" width="58" height="72" rx="1.5" fill="#fff" />
            <rect x="20" y="34" width="50" height="50" fill="url(#g-pa2)" />
            <path d="M20 84 q14 -12 25 -4 t25 -4 v8 h-50z" fill="#9bd4c4" />
            <circle cx="45" cy="64" r="7" fill="#fff6d5" />
          </g>
          <path d="M18 28 l2 -6 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2z" fill="#ffd166" />
          <circle cx="72" cy="95" r="6" fill="#ffd166" stroke="#fff" strokeWidth="1.5" />
          <rect x="22" y="115" width="46" height="3" rx="1.5" fill="#3d405b" opacity=".5" />
          <rect x="28" y="122" width="34" height="3" rx="1.5" fill="#3d405b" opacity=".3" />
        </>
      )}
    </svg>
  );
}
