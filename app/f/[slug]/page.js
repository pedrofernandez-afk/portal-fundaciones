import { notFound } from 'next/navigation';
import { db } from '@/lib/server';
import Formulario from './Formulario';
import { eur } from '@/lib/config';

export const dynamic = 'force-dynamic';

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { cancelado } = await searchParams;
  const { data: f } = await db.from('fundaciones').select('slug, nombre, donacion_cents_por_rosa').eq('slug', slug).eq('activa', true).maybeSingle();
  if (!f) notFound();
  return (
    <>
      <h1>Rosas de Sant Jordi para tu equipo</h1>
      <p>Con <b>{f.nombre}</b>.{f.donacion_cents_por_rosa > 0 && <> Por cada rosa, <b>{eur(f.donacion_cents_por_rosa)}</b> van directos a la fundación.</>} Reparte tus rosas entre todas las direcciones que necesites y paga al final.</p>
      {cancelado && <p className="warn">El pago no se completó. Puedes volver a intentarlo.</p>}
      <Formulario slug={f.slug} fundacion={f.nombre} donacion={f.donacion_cents_por_rosa} />
    </>
  );
}
