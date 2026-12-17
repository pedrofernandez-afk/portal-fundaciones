// Precios provisionales (IVA incluido) sacados de los pedidos 2026:
// 150 desmontadas = 189 € (1,26/u) · 150 montadas = 220,50 € (1,47/u). Ajustar antes de lanzar.
export const TIPOS = {
  desmontada: { nombre: 'Desmontada', cents: 126 },
  montada: { nombre: 'Montada', cents: 147 },
};
export const MIN_POR_PUNTO = 10; // hipótesis: revisar con el coste real por parada
export const MAX_PUNTOS = 30;
export const FRANJAS = ['8-10h', '9-11h', '10-12h', '12-14h'];
export const CANALES = ['Fundación', 'Promotor', 'Redes sociales', 'Flyer (QR)', 'Ya fui cliente'];
export const eur = (cents) => (cents / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
