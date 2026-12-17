export default function Rosa() {
  return (
    <svg className="rosa" viewBox="0 0 320 340" aria-hidden="true">
      <path d="M160 150 C156 210 166 260 158 336" stroke="#3f8a4d" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M160 250 C120 222 86 232 70 254 C104 268 138 264 160 250Z" fill="#3f8a4d" />
      <path d="M162 214 C196 186 232 190 250 210 C218 228 190 228 162 214Z" fill="#3f8a4d" />
      <path d="M160 30 C210 30 236 66 232 104 C228 150 196 170 160 170 C124 170 92 150 88 104 C84 66 110 30 160 30Z" fill="#fff" />
      <g fill="none" stroke="#c8102e" strokeWidth="5" strokeLinecap="round">
        <path d="M126 74 C140 52 182 50 196 76 C176 66 146 66 126 74Z" fill="#f6c7d1" />
        <path d="M112 102 C120 128 150 138 168 128 C150 120 140 106 142 90" />
        <path d="M208 100 C202 126 178 140 160 134" />
        <path d="M142 90 C156 80 176 84 180 100 C182 114 168 120 160 112" />
        <path d="M104 120 C116 152 146 164 160 166 C178 166 206 154 216 122" />
      </g>
      <path d="M240 40 l6 14 14 6 -14 6 -6 14 -6-14 -14-6 14-6z M56 120 l4 9 9 4 -9 4 -4 9 -4-9 -9-4 9-4z" fill="#ffd2dc" />
    </svg>
  );
}

export function Hero({ fundacion, titulo, texto, rosas, recaudado, objetivo, empresas }) {
  const ini = (fundacion || 'R').replace(/^(Fundació|Fundación)\s+/i, '').trim().charAt(0).toUpperCase();
  const pc = objetivo ? Math.min(100, (rosas / objetivo) * 100) : 0;
  return (
    <div className="top">
      <div className="wrap hero">
        <div>
          {fundacion && <div className="with"><i>{ini}</i>Con {fundacion}</div>}
          <h1>{titulo}</h1>
          <p>{texto}</p>
          {rosas != null && (
            <div className="meter">
              {objetivo ? <div className="t"><i style={{ width: `${pc}%` }} /></div> : null}
              <p><strong>{rosas.toLocaleString('es-ES')} rosas solidarias, {recaudado} para {fundacion}</strong>, de {empresas} empresas.{objetivo ? ` Objetivo: ${objetivo.toLocaleString('es-ES')} rosas.` : ''}</p>
            </div>
          )}
        </div>
        <Rosa />
      </div>
    </div>
  );
}
