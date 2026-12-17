import { db, stripe } from '@/lib/server';
import { validarPedido } from '@/lib/validar';
import { TIPOS } from '@/lib/config';

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const { data: fund } = await db.from('fundaciones').select('id, nombre, slug, precio_cents, donacion_cents_por_rosa').eq('slug', String(body?.slug || '')).eq('activa', true).maybeSingle();
  if (!fund) return Response.json({ error: 'Enlace de fundación no válido.' }, { status: 404 });

  const v = validarPedido(body, fund.precio_cents);
  if (v.error) return Response.json({ error: v.error }, { status: 400 });

  const { data: pedido, error } = await db.from('pedidos')
    .insert({ fundacion_id: fund.id, ...v.empresa, total_cents: v.total_cents, rosas: v.rosas, donacion_cents: v.rosas * fund.donacion_cents_por_rosa })
    .select('id').single();
  if (error) return Response.json({ error: 'No se pudo guardar el pedido.' }, { status: 500 });
  await db.from('puntos_entrega').insert(v.puntos.map((p) => ({ ...p, pedido_id: pedido.id })));

  // Agrupa por tipo para que la empresa vea líneas claras en Stripe.
  const porTipo = {};
  for (const p of v.puntos) porTipo[p.tipo] = (porTipo[p.tipo] || 0) + p.cantidad;
  const site = process.env.SITE_URL;
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: v.empresa.email,
    client_reference_id: pedido.id,
    metadata: { pedido_id: pedido.id, fundacion: fund.slug },
    line_items: Object.entries(porTipo).map(([tipo, q]) => ({
      quantity: q,
      price_data: { currency: 'eur', unit_amount: fund.precio_cents, product_data: { name: `Rosa solidaria Sant Jordi · ${TIPOS[tipo].nombre}`, description: `${(fund.donacion_cents_por_rosa / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })} por rosa para ${fund.nombre}` } },
    })),
    // Métodos de pago (tarjeta, Bizum, SEPA) se activan en el panel de Stripe.
    success_url: `${site}/gracias?pedido=${pedido.id}`,
    cancel_url: `${site}/f/${fund.slug}?cancelado=1`,
  });
  await db.from('pedidos').update({ stripe_session_id: session.id }).eq('id', pedido.id);
  return Response.json({ url: session.url });
}
