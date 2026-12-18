import { useState } from 'react';
import { SERV, EXT, HORAS, lleno } from '../utils/calculos';
export default function Admin({ db, setDb }) {
  const [error, setError] = useState('');
  function cambiar(r, datos) {
    const n = { ...r, ...datos };
    if (!n.fecha) return;
    if (n.estado === 'Pendiente' && lleno(db.reservas.filter(x => x.id !== r.id), n.fecha, n.hora)) return setError('Horario completo (2 de 2 bahías)');
    setError('');
    setDb({ ...db, reservas: db.reservas.map(x => x.id === r.id ? n : x) });
  }
  const eliminar = id => confirm('¿Eliminar esta reserva?') && setDb({ ...db, reservas: db.reservas.filter(r => r.id !== id) });
  const precio = (k, p) => p > 0 && setDb({ ...db, precios: { ...db.precios, [k]: p } });
  const ingresos = db.reservas.filter(r => r.estado === 'Completada').reduce((a, r) => a + r.total, 0);
  return (
    <section>
      <h2>Reservas ({db.reservas.length})</h2>
      <p>Ingresos por lavados completados: S/ {ingresos.toFixed(2)}</p>
      {error && <p role="alert">{error}</p>}
      {[...db.reservas].sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora)).map(r => (
        <article key={r.id}>
          <b>{db.usuarios.find(u => u.correo === r.usuario)?.nombres || 'Cliente de prueba'}</b>
          <p>{SERV[r.serv].n}, {r.placa}, S/ {r.total.toFixed(2)}</p>
          <label>Fecha<input type="date" value={r.fecha} onChange={e => cambiar(r, { fecha: e.target.value })} /></label>
          <label>Hora<select value={r.hora} onChange={e => cambiar(r, { hora: e.target.value })}>{HORAS.map(h => <option key={h}>{h}</option>)}</select></label>
          <label>Estado<select value={r.estado} onChange={e => cambiar(r, { estado: e.target.value })}>{['Pendiente', 'Completada', 'Cancelada'].map(s => <option key={s}>{s}</option>)}</select></label>
          <button className="sec" onClick={() => eliminar(r.id)}>Eliminar</button>
        </article>
      ))}
      <h2>Precios (S/)</h2>
      {Object.entries({ ...SERV, ...EXT }).map(([k, o]) => <label key={k}>{o.n}<input type="number" min="1" defaultValue={o.p} onBlur={e => precio(k, Number(e.target.value))} /></label>)}
    </section>
  );
}
