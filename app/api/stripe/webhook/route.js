import { db, stripe } from '@/lib/server';

// En Stripe > Developers > Webhooks: apuntar a /api/stripe/webhook con los eventos
// checkout.session.completed y checkout.session.async_payment_succeeded (SEPA/transferencia).
export async function POST(req) {
  const sig = req.headers.get('stripe-signature');
  let ev;
  try {
    ev = stripe.webhooks.constructEvent(await req.text(), sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return new Response('firma no válida', { status: 400 });
  }
  const s = ev.data.object;
  const pagado =
    (ev.type === 'checkout.session.completed' && s.payment_status === 'paid') ||
    ev.type === 'checkout.session.async_payment_succeeded';
  if (pagado && s.metadata?.pedido_id) {
    await db.from('pedidos').update({ estado: 'pagado', pagado_at: new Date().toISOString() })
      .eq('id', s.metadata.pedido_id).eq('stripe_session_id', s.id);
  }
  return Response.json({ ok: true });
}
