// Sello compacto G|C del menú (mismo trazo que el diseño aprobado).
export function SelloCompacto({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="56 56 208 208" role="img" aria-label="Gutta Cavat" style={{ display: "block", flex: "none" }}>
      <rect x="60" y="60" width="200" height="200" fill="none" stroke="#141416" strokeWidth="6" />
      <text x="122" y="196" textAnchor="middle" fontFamily="var(--display)" fontWeight="600" fontSize="96" fill="#141416">G</text>
      <line x1="160" y1="96" x2="160" y2="224" stroke="#141416" strokeWidth="4" />
      <text x="200" y="196" textAnchor="middle" fontFamily="var(--display)" fontWeight="600" fontSize="96" fill="#141416">C</text>
    </svg>
  );
}

/** Sello circular para documentos y facturas (versión clara u oscura). */
export function SelloCircular({ oscuro = false, size = 300 }: { oscuro?: boolean; size?: number }) {
  const tinta = oscuro ? "#ffffff" : "#141416";
  const acento = oscuro ? "#9fbde2" : "#141416";
  const id = oscuro ? "anillo-oscuro" : "anillo-claro";
  return (
    <svg width={size} height={size} viewBox="0 0 320 320" role="img" aria-label="Sello circular Gutta Cavat">
      <defs>
        <path id={id} d="M160 160 m -130 0 a 130 130 0 1 1 260 0 a 130 130 0 1 1 -260 0" />
      </defs>
      <circle cx="160" cy="160" r="150" fill="none" stroke={tinta} strokeWidth="2.5" />
      <circle cx="160" cy="160" r="112" fill="none" stroke={acento} strokeWidth="1" />
      <text fontFamily="var(--display)" fontWeight="500" fontSize="16" letterSpacing="2.45" fill={tinta}>
        <textPath href={`#${id}`} startOffset="0">GUTTA CAVAT · ASESORÍA · CONSULTORÍA · MENTORÍA · CIUDAD DE MÉXICO ·</textPath>
      </text>
      <text x="160" y="190" textAnchor="middle" fontFamily="var(--display)" fontWeight="600" fontSize="92" fill={tinta} letterSpacing="-6">GC</text>
      <line x1="118" y1="212" x2="202" y2="212" stroke={acento} strokeWidth="1" />
    </svg>
  );
}

export function Palomita() {
  return (
    <span className="palomita" aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5.2l2 2L8 3" /></svg>
    </span>
  );
}
