import { notFound } from 'next/navigation';
import { db } from '@/lib/server';
import { eur } from '@/lib/config';
import { Hero } from '@/components/Rosa';
import Formulario from './Formulario';

export const dynamic = 'force-dynamic';

export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { cancelado } = await searchParams;
  const { data: f } = await db.from('fundaciones')
    .select('id, slug, nombre, precio_cents, donacion_cents_por_rosa, objetivo_rosas')
    .eq('slug', slug).eq('activa', true).maybeSingle();
  if (!f) notFound();
  const { data: pag = [] } = await db.from('pedidos').select('rosas, donacion_cents').eq('fundacion_id', f.id).eq('estado', 'pagado');
  const rosas = pag.reduce((a, p) => a + p.rosas, 0);
  return (
    <>
      <Hero
        fundacion={f.nombre}
        titulo="Regala rosas por Sant Jordi y súmate a su causa"
        texto={`Cada rosa cuesta ${eur(f.precio_cents)} y ${eur(f.donacion_cents_por_rosa)} van directos a ${f.nombre}. Tú eliges cuántas y dónde; nosotros las llevamos el 22 o el 23 de abril.`}
        rosas={rosas}
        recaudado={eur(pag.reduce((a, p) => a + p.donacion_cents, 0))}
        objetivo={f.objetivo_rosas}
        empresas={pag.length}
      />
      <main className="wrap">
        <div className="steps">
          <div><b>1</b><span><strong>Elige tus rosas.</strong> Para tu equipo, clientes o proveedores.</span></div>
          <div><b>2</b><span><strong>Dinos dónde.</strong> Una o varias direcciones, con las rosas de cada una.</span></div>
          <div><b>3</b><span><strong>Paga en un paso.</strong> Tarjeta, Bizum o domiciliación.</span></div>
          <div><b>4</b><span><strong>El 22 o el 23 de abril las entregamos.</strong> Y tu aportación llega a la fundación.</span></div>
        </div>
        {cancelado && <p className="warn">El pago no se completó. Puedes volver a intentarlo.</p>}
        <Formulario slug={f.slug} fundacion={f.nombre} precio={f.precio_cents} donacion={f.donacion_cents_por_rosa} />
      </main>
    </>
  );
}
