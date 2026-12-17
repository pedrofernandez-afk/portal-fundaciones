'use client';
import { useState } from 'react';
import { TIPOS, MIN_POR_PUNTO, FRANJAS, CANALES, eur } from '@/lib/config';

const nuevo = () => ({ direccion: '', cantidad: 20, tipo: 'desmontada', franja: FRANJAS[1] });

export default function Formulario({ slug, fundacion, donacion = 0 }) {
  const [emp, setEmp] = useState({ empresa: '', cif: '', contacto: '', email: '', telefono: '', canal: CANALES[0] });
  const [puntos, setPuntos] = useState([nuevo()]);
  const [err, setErr] = useState('');
  const [enviando, setEnviando] = useState(false);

  const setP = (i, k, v) => setPuntos(puntos.map((p, j) => (j === i ? { ...p, [k]: v } : p)));
  const total = puntos.reduce((a, p) => a + (+p.cantidad || 0) * TIPOS[p.tipo].cents, 0);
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

  const campo = (k, l, t = 'text') => (
    <div><label htmlFor={k}>{l}</label><input id={k} type={t} required={k !== 'telefono'} value={emp[k]} onChange={(e) => setEmp({ ...emp, [k]: e.target.value })} /></div>
  );

  return (
    <form className="grid" onSubmit={enviar}>
      <div>
        <div className="box">
          <h3>Datos de la empresa (para la factura)</h3>
          <div className="row2">
            {campo('empresa', 'Razón social')}{campo('cif', 'CIF')}{campo('contacto', 'Persona de contacto')}
            {campo('email', 'Email', 'email')}{campo('telefono', 'Teléfono', 'tel')}
            <div><label htmlFor="canal">¿Cómo nos has conocido?</label>
              <select id="canal" value={emp.canal} onChange={(e) => setEmp({ ...emp, canal: e.target.value })}>{CANALES.map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
        </div>
        <div className="box">
          <h3>Puntos de entrega</h3>
          <p className="note">Mínimo {MIN_POR_PUNTO} rosas por punto.</p>
          {puntos.map((p, i) => (
            <div className="pt" key={i}>
              <b>Punto {i + 1}</b>
              {puntos.length > 1 && <button type="button" className="ghost" style={{ float: 'right' }} onClick={() => setPuntos(puntos.filter((_, j) => j !== i))}>Quitar</button>}
              <label htmlFor={`d${i}`}>Dirección de entrega</label>
              <input id={`d${i}`} required value={p.direccion} onChange={(e) => setP(i, 'direccion', e.target.value)} placeholder="Calle, número, ciudad" />
              <div className="row2">
                <div><label htmlFor={`q${i}`}>Rosas</label><input id={`q${i}`} type="number" min={MIN_POR_PUNTO} required value={p.cantidad} onChange={(e) => setP(i, 'cantidad', e.target.value)} /></div>
                <div><label htmlFor={`t${i}`}>Tipo</label><select id={`t${i}`} value={p.tipo} onChange={(e) => setP(i, 'tipo', e.target.value)}>{Object.entries(TIPOS).map(([k, v]) => <option key={k} value={k}>{v.nombre}</option>)}</select></div>
                <div><label htmlFor={`h${i}`}>Franja 23 de abril</label><select id={`h${i}`} value={p.franja} onChange={(e) => setP(i, 'franja', e.target.value)}>{FRANJAS.map((h) => <option key={h}>{h}</option>)}</select></div>
              </div>
            </div>
          ))}
          <p><button type="button" className="ghost" onClick={() => setPuntos([...puntos, nuevo()])}>+ Añadir punto</button></p>
        </div>
      </div>
      <aside className="box sum">
        <h3>Resumen</h3>
        {puntos.map((p, i) => <div key={i}><span>Punto {i + 1} · {+p.cantidad || 0} {TIPOS[p.tipo].nombre.toLowerCase()}s</span><span>{eur((+p.cantidad || 0) * TIPOS[p.tipo].cents)}</span></div>)}
        <div><span>Total rosas</span><span>{rosas}</span></div>
        <div style={{ fontSize: 22, fontWeight: 600, border: 0 }}><span>Total</span><span>{eur(total)}</span></div>
        {donacion > 0 && <p className="gift">Con tus {rosas} rosas, <b>{eur(rosas * donacion)}</b> van a {fundacion}.</p>}
        <p className="note">IVA incluido.</p>
        {err && <p className="warn">{err}</p>}
        <button type="submit" disabled={enviando} style={{ width: '100%' }}>{enviando ? 'Abriendo pago…' : 'Continuar al pago'}</button>
      </aside>
    </form>
  );
}
