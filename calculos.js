export const SERV = { basico: { n: 'Lavado básico', p: 20, m: 30 }, completo: { n: 'Lavado completo', p: 35, m: 50 }, premium: { n: 'Premium con encerado', p: 60, m: 90 } };
export const VEH = { auto: { n: 'Auto', f: 1 }, suv: { n: 'SUV', f: 1.2 }, camioneta: { n: 'Camioneta', f: 1.35 } };
export const EXT = { aspirado: { n: 'Aspirado interior', p: 8, m: 15 }, motor: { n: 'Limpieza de motor', p: 25, m: 25 }, cuero: { n: 'Tratamiento de cuero', p: 30, m: 20 } };
export const HORAS = ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];
export const dia = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA');
export const pasada = (fecha, hora) => new Date(`${fecha}T${hora}`) < new Date();
export const lleno = (reservas, fecha, hora) => reservas.filter(r => r.estado === 'Pendiente' && r.fecha === fecha && r.hora === hora).length >= 2;
export function calcular(f, frecuente) {
  const s = SERV[f.serv];
  const sub = s.p * VEH[f.veh].f + f.ext.reduce((a, k) => a + EXT[k].p, 0);
  const desc = frecuente ? sub * 0.1 : 0;
  const total = sub - desc;
  return { sub, desc, total, igv: total - total / 1.18, min: s.m + f.ext.reduce((a, k) => a + EXT[k].m, 0) };
}
export function aplicarPrecios(precios = {}) {
  for (const [k, p] of Object.entries(precios)) (SERV[k] || EXT[k]).p = p;
}
