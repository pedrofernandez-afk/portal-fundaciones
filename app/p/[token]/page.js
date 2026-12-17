import { notFound } from 'next/navigation';
import { db } from '@/lib/server';
import { eur } from '@/lib/config';
import { Hero } from '@/components/Rosa';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

// Panel de solo lectura para la fundación (enlace privado con token).
export default async function Panel({ params }) {
  const { token } = await params;
  const { data: f } = await db.from('fundaciones').select('id, nombre, slug, objetivo_rosas, donacion_cents_por_rosa').eq('panel_token', token).maybeSingle();
  if (!f) notFound();
  const { data: pedidos = [] } = await db.from('pedidos')
    .select('empresa, nombre_publico, rosas, donacion_cents, estado, created_at')
    .eq('fundacion_id', f.id).neq('estado', 'cancelado').order('created_at');
  const pag = pedidos.filter((p) => p.estado === 'pagado');
  const sum = (l, k) => l.reduce((a, p) => a + p[k], 0);
  const nombre = (p) => p.nombre_publico || p.empresa;
  const mx = Math.max(1, ...pag.map((p) => p.rosas));
  const enlace = `${process.env.SITE_URL}/f/${f.slug}`;
  const mensaje = `Hola,\n\nEste Sant Jordi, ${f.nombre} se une a Rosas Solidarias. Si tu empresa quiere regalar rosas a su equipo o a sus clientes, puede encargarlas aquí; por cada rosa, ${eur(f.donacion_cents_por_rosa)} vienen a nuestra fundación:\n\n${enlace}\n\nPodéis pedir para varias oficinas a la vez y pagar en un solo paso. Las entregamos el 22 o el 23 de abril, como prefiráis.\n\n¡Gracias por sumaros!`;
  return (
    <>
      <Hero fundacion={f.nombre} titulo={`${eur(sum(pag, 'donacion_cents'))} recaudados gracias a vuestras empresas`}
        texto="Vuestro panel privado. Se actualiza solo con cada pedido pagado; no tenéis que gestionar nada."
        rosas={sum(pag, 'rosas')} recaudado={eur(sum(pag, 'donacion_cents'))} objetivo={f.objetivo_rosas} empresas={pag.length} />
      <main className="wrap">
        <div className="kpis">
          <div className="kpi"><b>{eur(sum(pag, 'donacion_cents'))}</b><span>recaudado por la fundación</span></div>
          <div className="kpi"><b>{sum(pag, 'rosas').toLocaleString('es-ES')}</b><span>rosas vendidas y pagadas</span></div>
          <div className="kpi"><b>{pag.length}</b><span>empresas colaboradoras</span></div>
          <div className="kpi"><b>{pedidos.length - pag.length}</b><span>pedidos pendientes de pago</span></div>
        </div>
        <div className="grid">
          <div className="box"><h3>Empresas que ya colaboran</h3>
            {pag.map((p, i) => <div className="hb" key={i}><span>{nombre(p)}</span><i style={{ width: `${(p.rosas / mx) * 100}%` }} /><span>{p.rosas}</span></div>)}
            {!pag.length && <p className="note">Aún no hay pedidos pagados.</p>}
          </div>
          <div className="box soft"><h3>Invita a más empresas</h3>
            <p>Vuestro enlace. Reenviadlo por email, WhatsApp o en vuestra newsletter.</p>
            <p className="lnk">{enlace}</p>
            <label htmlFor="msg">Mensaje listo para enviar</label><textarea id="msg" readOnly defaultValue={mensaje} />
          </div>
        </div>
        <div className="box scroll"><h3>Detalle de pedidos</h3>
          <table><thead><tr><th>Empresa</th><th>Rosas</th><th>Recaudado</th><th>Pago</th><th>Fecha</th></tr></thead>
            <tbody>{pedidos.map((p, i) => (
              <tr key={i}><td>{nombre(p)}</td><td>{p.rosas}</td><td>{eur(p.donacion_cents)}</td>
                <td className={p.estado === 'pagado' ? 'ok' : 'no'}>{p.estado === 'pagado' ? 'Pagado' : 'Pendiente'}</td>
                <td>{new Date(p.created_at).toLocaleDateString('es-ES')}</td></tr>))}</tbody></table></div>
      </main>
    </>
  );
}
