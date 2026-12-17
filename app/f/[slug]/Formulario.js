'use client';
import { useState } from 'react';
import { MIN_POR_PUNTO, FRANJAS, DIAS, eur } from '@/lib/config';

const nuevo = () => ({ direccion: '', cantidad: 20, dia: DIAS[1][0], franja: FRANJAS[1] });

export default function Formulario({ slug, fundacion, precio, donacion }) {
  const [emp, setEmp] = useState({ empresa: '', cif: '', contacto: '', email: '', telefono: '', nombre_publico: '' });
  const [puntos, setPuntos] = useState([nuevo()]);
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);

  const setP = (i, k, v) => setPuntos(puntos.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const rosas = puntos.reduce((a, p) => a + (+p.cantidad || 0), 0);

  async function enviar(e) {
    e.preventDefault();
    setErr('');
    setEnviando(true);
    try {
      const r = await fetch('/api/pedidos', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ slug, ...emp, puntos }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Error');
      location.href = d.url; // Stripe Checkout
    } catch (x) {
      setErr(x.message);
      setEnviando(false);
    }
  }

  const campo = (k, l, t = 'text', req = true, ph = '') => (
    <div><label htmlFor={k}>{l}</label><input id={k} type={t} required={req} placeholder={ph} value={emp[k]} onChange={(e) => setEmp({ ...emp, [k]: e.target.value })} /></div>
  );

  return (
    <form className="grid" onSubmit={enviar}>
      <div>
        <div className="box">
          <h3>Tu empresa</h3>
          <div className="row2">
            {campo('empresa', 'Razón social')}{campo('cif', 'CIF')}{campo('contacto', 'Persona de contacto')}
            {campo('email', 'Email', 'email')}{campo('telefono', 'Teléfono', 'tel', false)}
            {campo('nombre_publico', 'Nombre que verá la fundación', 'text', false, 'Opcional')}
          </div>
        </div>
        <div className="box">
          <h3>¿Dónde entregamos las rosas?</h3>
          <p className="note">Mínimo {MIN_POR_PUNTO} rosas por dirección.</p>
          {puntos.map((p, i) => (
            <div className="pt" key={i}>
              <b>Dirección {i + 1}</b>
              {puntos.length > 1 && <button type="button" className="ghost" style={{ float: 'right' }} onClick={() => setPuntos(puntos.filter((_, j) => j !== i))}>Quitar</button>}
              <label htmlFor={`d${i}`}>Dirección de entrega</label>
              <input id={`d${i}`} required value={p.direccion} onChange={(e) => setP(i, 'direccion', e.target.value)} placeholder="Calle, número, ciudad" />
              <div className="row2">
                <div><label htmlFor={`q${i}`}>Rosas</label><input id={`q${i}`} type="number" min={MIN_POR_PUNTO} required value={p.cantidad} onChange={(e) => setP(i, 'cantidad', e.target.value)} /></div>
                <div><label htmlFor={`dia${i}`}>Día de entrega</label><select id={`dia${i}`} value={p.dia} onChange={(e) => setP(i, 'dia', e.target.value)}>{DIAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
                <div><label htmlFor={`h${i}`}>Franja horaria (2 h)</label><select id={`h${i}`} value={p.franja} onChange={(e) => setP(i, 'franja', e.target.value)}>{FRANJAS.map((h) => <option key={h}>{h}</option>)}</select></div>
              </div>
            </div>
          ))}
          <p><button type="button" className="ghost" onClick={() => setPuntos([...puntos, nuevo()])}>+ Otra dirección</button></p>
        </div>
      </div>
      <aside className="box soft sum">
        <h3>Tu pedido solidario</h3>
        {puntos.map((p, i) => <div className="l" key={i}><span>Dirección {i + 1} · {+p.cantidad || 0} rosas · {p.dia.slice(8)} abr</span><span>{eur((+p.cantidad || 0) * precio)}</span></div>)}
        <div className="l tot"><span>Total</span><span>{eur(rosas * precio)}</span></div>
        <p className="gift">Con tus {rosas} rosas, <b>{eur(rosas * donacion)} van a {fundacion}</b> ({eur(donacion)} por rosa).</p>
        {err && <p className="warn">{err}</p>}
        <button type="submit" disabled={enviando} style={{ width: '100%' }}>{enviando ? 'Abriendo pago…' : 'Continuar al pago'}</button>
        <p className="note">Rosas montadas. {eur(precio)} por rosa, IVA incluido.</p>
      </aside>
    </form>
  );
}
