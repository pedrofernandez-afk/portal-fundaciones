import { notFound } from 'next/navigation';
import { db } from '@/lib/server';
import Formulario from './Formulario';

export const dynamic = 'force-dynamic';

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { cancelado } = await searchParams;
  const { data: f } = await db.from('fundaciones').select('slug, nombre').eq('slug', slug).eq('activa', true).maybeSingle();
  if (!f) notFound();
  return (
    <>
      <h1>Rosas de Sant Jordi para tu equipo</h1>
      <p>Pedido a través de <b>{f.nombre}</b>. Reparte tus rosas entre todos los puntos de entrega que necesites y paga al final.</p>
      {cancelado && <p className="warn">El pago no se completó. Puedes volver a intentarlo.</p>}
      <Formulario slug={f.slug} />
    </>
  );
}
