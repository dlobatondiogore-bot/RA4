import { dia } from '../utils/calculos';
const CLAVE = 'aquacar';
const r = (id, usuario, fecha, hora, estado) => ({ id, usuario, fecha, hora, estado, placa: 'ABC-123', serv: 'basico', veh: 'auto', ext: [], total: 20 });
const inicial = () => ({
  usuarios: [{ correo: 'demo@aquacar.pe', nombres: 'Cliente Demo', demo: true }],
  reservas: [1, 2, 3].map(i => r(i, 'demo@aquacar.pe', dia(-i * 7), '09:00', 'Completada')).concat([4, 5].map(i => r(i, 'otro', dia(1), '10:00', 'Pendiente'))),
  sesion: null,
});
export function cargar() {
  try { return JSON.parse(localStorage.getItem(CLAVE)) || inicial(); } catch { return inicial(); }
}
export function guardar(datos) {
  try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* almacenamiento bloqueado */ }
}
export async function cifrar(texto) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export const ADMIN = 'admin@aquacar.pe';
