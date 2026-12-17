import { db } from '@/lib/server';
import { eur } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

// Vista interna (protegida por contraseña en proxy.js): totales y hoja de reparto.
export default async function Admin() {
  const { data: fs = [] } = await db.from('fundaciones').select('id, nombre, slug, panel_token, precio_cents, donacion_cents_por_rosa');
  const { data: ps = [] } = await db.from('pedidos')
    .select('id, empresa, fundacion_id, rosas, total_cents, donacion_cents, estado, puntos_entrega(direccion, cantidad, dia, franja)')
    .neq('estado', 'cancelado');
  const pag = ps.filter((p) => p.estado === 'pagado');
  const nombre = Object.fromEntries(fs.map((f) => [f.id, f.nombre]));
  const paradas = pag.flatMap((p) => p.puntos_entrega.map((x) => ({ ...x, empresa: p.empresa, fund: nombre[p.fundacion_id] })))
    .sort((a, b) => a.dia.localeCompare(b.dia) || parseInt(a.franja) - parseInt(b.franja) || a.direccion.localeCompare(b.direccion));
  return (
    <main className="wrap">
      <h1>Vista interna</h1>
      <div className="kpis">
        <div className="kpi"><b>{pag.reduce((a, p) => a + p.rosas, 0)}</b>rosas pagadas</div>
        <div className="kpi"><b>{eur(pag.reduce((a, p) => a + p.total_cents, 0))}</b>cobrado (IVA incl.)</div>
        <div className="kpi"><b>{eur(pag.reduce((a, p) => a + p.donacion_cents, 0))}</b>a liquidar a fundaciones</div>
        <div className="kpi"><b>{eur(pag.reduce((a, p) => a + p.total_cents - p.donacion_cents, 0))}</b>nuestro (IVA incl.)</div>
        <div className="kpi"><b>{paradas.length}</b>paradas de reparto</div>
        <div className="kpi"><b>{ps.length - pag.length}</b>pedidos sin pagar</div>
      </div>
      <div className="box scroll"><h3>Fundaciones</h3>
        <table><thead><tr><th>Fundación</th><th>Rosas pagadas</th><th>Precio / para ella</th><th>A liquidar</th><th>Enlace pedido</th><th>Enlace panel</th></tr></thead>
          <tbody>{fs.map((f) => (<tr key={f.id}><td>{f.nombre}</td>
            <td>{pag.filter((p) => p.fundacion_id === f.id).reduce((a, p) => a + p.rosas, 0)}</td>
            <td>{eur(f.precio_cents)} / {eur(f.donacion_cents_por_rosa)}</td>
            <td>{eur(pag.filter((p) => p.fundacion_id === f.id).reduce((a, p) => a + p.donacion_cents, 0))}</td>
            <td>/f/{f.slug}</td><td>/p/{f.panel_token}</td></tr>))}</tbody></table></div>
      <div className="box scroll"><h3>Hoja de reparto por día y franja (solo pedidos pagados)</h3>
        <table><thead><tr><th>Día</th><th>Franja</th><th>Dirección</th><th>Empresa</th><th>Fundación</th><th>Rosas</th></tr></thead>
          <tbody>{paradas.map((r, i) => (<tr key={i}><td>{r.dia.slice(8)} abr</td><td>{r.franja}</td><td>{r.direccion}</td><td>{r.empresa}</td><td>{r.fund}</td><td>{r.cantidad}</td></tr>))}</tbody></table></div>
    </main>
  );
}
