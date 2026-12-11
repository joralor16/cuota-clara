// Identidad visual propia de Cuota Clara, dibujada a mano en SVG el día del evento (sin imágenes generadas ni de terceros).

export function Logo({ lado = 36 }: { lado?: number }) {
  return (
    <svg width={lado} height={lado} viewBox="0 0 48 48" aria-label="Cuota Clara" role="img">
      <rect width="48" height="48" rx="13" fill="#0b3b3c" />
      <circle cx="24" cy="24" r="15" fill="none" stroke="#ffc233" strokeWidth="3.2" />
      <path d="M17 33V20l7-5 7 5v13z" fill="#fff" />
      <rect x="21.6" y="26" width="4.8" height="7" rx="1" fill="#ff6b4a" />
      <rect x="19.4" y="21" width="3" height="3" rx=".6" fill="#0b3b3c" />
      <rect x="25.6" y="21" width="3" height="3" rx=".6" fill="#0b3b3c" />
    </svg>
  );
}

const Edificio = ({ x, y, w, h, color, pisos, cols }: { x: number; y: number; w: number; h: number; color: string; pisos: number; cols: number }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="10" fill={color} />
    {Array.from({ length: pisos * cols }, (_, i) => {
      const c = i % cols, f = Math.floor(i / cols);
      const vw = (w - 16 - (cols - 1) * 8) / cols, vh = (h - 46 - (pisos - 1) * 9) / pisos;
      const prendida = (i * 7 + pisos) % 5 !== 0;
      return <rect key={i} x={x + 8 + c * (vw + 8)} y={y + 12 + f * (vh + 9)} width={vw} height={vh} rx="3"
        fill={prendida ? "#ffe9a8" : "#ffffff"} opacity={prendida ? 1 : 0.35} className={prendida && i % 3 === 0 ? "ventana" : undefined} />;
    })}
    <rect x={x + w / 2 - 9} y={y + h - 26} width="18" height="26" rx="4" fill="#0b3b3c" opacity=".55" />
  </g>
);

const Palmera = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} className="palmera">
    <path d="M0 0c4-28 2-52-4-74" stroke="#7a5a3a" strokeWidth="6" fill="none" strokeLinecap="round" />
    {[-70, -35, 0, 35, 70, 105].map((g) => (
      <path key={g} d="M-4-74c18-24 46-24 62-4-22-9-42-3-62 4z" fill="#1f8a5b" transform={`rotate(${g - 20} -4 -74)`} />
    ))}
  </g>
);

/** Ilustración de portada: un condominio del Caribe donde cada peso sube a la vista de todos. */
export function Escena({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 420" className={className} role="img" aria-label="Edificios de un condominio frente al mar, con monedas que suben a la vista de todos">
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#bfeee0" /><stop offset=".65" stopColor="#fff1cf" /><stop offset="1" stopColor="#ffd9c9" /></linearGradient>
        <linearGradient id="mar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#34c6c0" /><stop offset="1" stopColor="#0f8f97" /></linearGradient>
        <clipPath id="marco"><rect width="560" height="420" rx="36" /></clipPath>
      </defs>
      <g clipPath="url(#marco)">
        <rect width="560" height="420" fill="url(#cielo)" />
        <circle cx="430" cy="110" r="52" fill="#ffc233" className="sol" />
        <circle cx="430" cy="110" r="78" fill="#ffc233" opacity=".18" className="sol" />
        <path d="M60 96c14-16 44-14 52 4 18-6 36 6 34 22H44c-10-12 0-26 16-26z" fill="#fff" opacity=".85" className="nube" />
        <path d="M250 60c10-12 32-10 38 3 13-4 26 4 25 16h-75c-7-9 0-19 12-19z" fill="#fff" opacity=".7" className="nube lenta" />
        <rect y="300" width="560" height="120" fill="url(#mar)" />
        <path d="M0 312c40-10 70 10 110 0s70-10 110 0 70 10 110 0 70-10 110 0 80 8 120 0v20H0z" fill="#fff" opacity=".28" className="ola" />
        <path d="M0 330h560v90H0z" fill="#f6e3b8" />
        <path d="M0 330c60-12 120 10 180 0s120-12 190-2 130 8 190-2v14H0z" fill="#fff" opacity=".6" />
        <Edificio x={70} y={150} w={110} h={200} color="#11585a" pisos={5} cols={3} />
        <Edificio x={205} y={96} w={130} h={254} color="#0b3b3c" pisos={7} cols={3} />
        <Edificio x={360} y={184} w={104} h={166} color="#ff6b4a" pisos={4} cols={3} />
        <Palmera x={40} y={352} s={1.05} />
        <Palmera x={505} y={356} s={0.9} />
        {[[122, 0], [270, 1.1], [412, 2.2], [240, 3.1], [300, 0.6]].map(([x, d], i) => (
          <g key={i} className="moneda" style={{ animationDelay: `${d}s` }}>
            <circle cx={x} cy="300" r="13" fill="#ffc233" stroke="#e39b00" strokeWidth="2.5" />
            <text x={x} y="305" textAnchor="middle" fontSize="14" fontWeight="800" fill="#7a4b00">$</text>
          </g>
        ))}
        <g transform="translate(392 36)">
          <rect width="140" height="46" rx="23" fill="#fff" />
          <circle cx="23" cy="23" r="12" fill="#22c55e" />
          <path d="M17 23l4 4 8-9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x="44" y="29" fontSize="15" fontWeight="800" fill="#0b3b3c">Todo a la vista</text>
        </g>
      </g>
    </svg>
  );
}
