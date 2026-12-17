import { MIN_POR_PUNTO, MAX_PUNTOS, FRANJAS, DIAS } from './config';

const txt = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Valida el pedido y calcula el importe en el servidor (nunca fiarse del total del navegador).
export function validarPedido(body, precioCents) {
  const e = {
    empresa: txt(body?.empresa),
    cif: txt(body?.cif, 20).toUpperCase(),
    contacto: txt(body?.contacto),
    email: txt(body?.email, 200).toLowerCase(),
    telefono: txt(body?.telefono, 30),
    canal: txt(body?.canal, 50),
    nombre_publico: txt(body?.nombre_publico, 100),
  };
  if (!e.empresa || !e.cif || !e.contacto || !e.email) return { error: 'Faltan datos de la empresa.' };
  if (!/^\S+@\S+\.\S+$/.test(e.email)) return { error: 'El email no es válido.' };
  if (!/^[A-Z0-9]{8,10}$/.test(e.cif.replace(/[\s-]/g, ''))) return { error: 'El CIF no es válido.' };

  const raw = Array.isArray(body?.puntos) ? body.puntos : [];
  if (!raw.length || raw.length > MAX_PUNTOS) return { error: `Entre 1 y ${MAX_PUNTOS} puntos de entrega.` };
  const puntos = [];
  for (const p of raw) {
    const cantidad = Number.parseInt(p?.cantidad, 10);
    const franja = p?.franja;
    const dia = p?.dia;
    const direccion = txt(p?.direccion, 300);
    if (!direccion) return { error: 'Falta la dirección de algún punto.' };
    if (!FRANJAS.includes(franja)) return { error: 'Franja horaria no válida.' };
    if (!DIAS.some(([d]) => d === dia)) return { error: 'Día de entrega no válido.' };
    if (!Number.isInteger(cantidad) || cantidad < MIN_POR_PUNTO || cantidad > 5000)
      return { error: `Cada punto necesita al menos ${MIN_POR_PUNTO} rosas.` };
    puntos.push({ direccion, cantidad, dia, franja });
  }
  const rosas = puntos.reduce((a, p) => a + p.cantidad, 0);
  const total_cents = rosas * precioCents;
  return { empresa: e, puntos, rosas, total_cents };
}
