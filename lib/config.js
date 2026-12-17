// El precio lo fija cada fundación (tabla fundaciones: precio_cents y donacion_cents_por_rosa).
// Modelo 2027: la empresa paga 5 € por rosa y la fundación recauda 2,50 €.
// Todas las rosas se entregan montadas (no hay selector de tipo).
export const MIN_POR_PUNTO = 10; // hipótesis: revisar con el coste real por parada
export const MAX_PUNTOS = 30;
// Entrega el 22 o el 23 de abril, en ventanas de 2 horas entre las 8 y las 17 h.
export const DIAS = [['2027-04-22', '22 de abril'], ['2027-04-23', '23 de abril (Sant Jordi)']];
export const FRANJAS = [8, 9, 10, 11, 12, 13, 14, 15].map((h) => `${h}-${h + 2}h`);
export const eur = (cents) => (cents / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
