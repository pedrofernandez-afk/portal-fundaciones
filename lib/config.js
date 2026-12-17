// El precio lo fija cada fundación (tabla fundaciones: precio_cents y donacion_cents_por_rosa).
// Modelo 2027: la empresa paga 5 € por rosa y la fundación recauda 2,50 €.
export const TIPOS = {
  desmontada: { nombre: 'Desmontada' },
  montada: { nombre: 'Montada' },
};
export const MIN_POR_PUNTO = 10; // hipótesis: revisar con el coste real por parada
export const MAX_PUNTOS = 30;
export const FRANJAS = ['8-10h', '9-11h', '10-12h', '12-14h'];
export const eur = (cents) => (cents / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
