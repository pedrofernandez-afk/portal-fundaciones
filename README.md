# Portal de pedidos para fundaciones · Pètals Solidaris

Cada fundación tiene dos enlaces:
- **Pedido** `/f/<slug>`: lo reenvía a sus empresas. La empresa pone datos de factura, reparte rosas entre varios puntos de entrega y paga con Stripe Checkout (tarjeta, Bizum, SEPA).
- **Panel** `/p/<token>`: solo lectura, ve cuántas rosas han pedido y pagado sus empresas.

Vista interna `/admin` (contraseña `ADMIN_PASSWORD`): totales y hoja de reparto por franja.

## Puesta en marcha
1. **Supabase** (gratis): crear proyecto, ejecutar `supabase/schema.sql` en el SQL editor. Alta de una fundación:
   `insert into fundaciones (slug, nombre) values ('exemple', 'Fundació Exemple');`
2. **Stripe**: en modo prueba copiar `sk_test_...`. Activar Bizum y SEPA en *Settings > Payment methods*.
3. **Vercel** (gratis): importar este repo y poner las variables de `.env.example`.
4. **Webhook Stripe**: endpoint `https://<dominio>/api/stripe/webhook`, eventos `checkout.session.completed` y `checkout.session.async_payment_succeeded`. Copiar el `whsec_...` a `STRIPE_WEBHOOK_SECRET`.
5. Probar un pedido con la tarjeta 4242 4242 4242 4242. Cuando todo cuadre, cambiar a claves `sk_live_`.

Local: `cp .env.example .env.local`, rellenar, `npm install && npm run dev`.

## Decisiones pendientes
- Precios en `lib/config.js` (provisionales, de los pedidos 2026) y mínimo por punto (`MIN_POR_PUNTO = 10`, hipótesis).
- Quién factura (Pètals o FCSD) y si la fundación cobra comisión.
- Facturas: Stripe Invoicing (0,4 %) o herramienta de facturación aparte.
