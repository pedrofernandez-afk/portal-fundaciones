import { notFound } from 'next/navigation';
import { db } from '@/lib/server';
import { eur } from '@/lib/config';

export const dynamic = 'force-dynamic';
export const metadata = { robots: { index: false } };

// Panel de solo lectura para la fundación (enlace privado con token).
export default async function Panel({ params }) {
  const { token } = await params;
  const { data: f } = await db.from('fundaciones').select('id, nombre, slug').eq('panel_token', token).maybeSingle();
  if (!f) notFound();
  const { data: pedidos = [] } = await db.from('pedidos')
    .select('empresa, rosas, total_cents, donacion_cents, estado, created_at, puntos_entrega(id)')
    .eq('fundacion_id', f.id).neq('estado', 'cancelado').order('created_at');
  const pagados = pedidos.filter((p) => p.estado === 'pagado');
  const suma = (l, k) => l.reduce((a, p) => a + p[k], 0);
  const kpis = [
    [eur(suma(pagados, 'donacion_cents')), 'recaudados para la fundación'],
    [suma(pagados, 'rosas'), 'rosas pagadas'],
    [suma(pedidos, 'rosas'), 'rosas pedidas (incl. pendientes)'],
    [new Set(pagados.map((p) => p.empresa)).size, 'empresas con pedido pagado'],
    [pedidos.reduce((a, p) => a + p.puntos_entrega.length, 0), 'puntos de entrega'],
  ];
  return (
    <>
      <h1>{eur(suma(pagados, 'donacion_cents'))} recaudados gracias a vuestras empresas</h1>
      <p className="note">Enlace para tus empresas: {process.env.SITE_URL}/f/{f.slug}</p>
      <div className="kpis">{kpis.map(([b, s]) => <div className="kpi" key={s}><b>{typeof b === 'number' ? b.toLocaleString('es-ES') : b}</b>{s}</div>)}</div>
      <div className="box scroll">
        <table>
          <thead><tr><th>Empresa</th><th>Rosas</th><th>Puntos</th><th>Importe</th><th>Para la fundación</th><th>Pago</th><th>Fecha</th></tr></thead>
          <tbody>{pedidos.map((p, i) => (
            <tr key={i}><td>{p.empresa}</td><td>{p.rosas}</td><td>{p.puntos_entrega.length}</td><td>{eur(p.total_cents)}</td><td>{eur(p.donacion_cents)}</td>
              <td className={p.estado === 'pagado' ? 'ok' : 'no'}>{p.estado === 'pagado' ? 'Pagado' : 'Pendiente'}</td>
              <td>{new Date(p.created_at).toLocaleDateString('es-ES')}</td></tr>))}</tbody>
        </table>
      </div>
    </>
  );
}
