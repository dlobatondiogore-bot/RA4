import { SERV } from '../utils/calculos';
export default function MisReservas({ db, setDb, mias }) {
  const cancelar = id => setDb({ ...db, reservas: db.reservas.map(r => r.id === id ? { ...r, estado: 'Cancelada' } : r) });
  const eliminar = id => setDb({ ...db, reservas: db.reservas.filter(r => r.id !== id) });
  return (
    <section>
      <h2>Mis reservas</h2>
      {!mias.length && <p>Aún no tienes reservas. Crea la primera en Reservar.</p>}
      {[...mias].sort((a, b) => b.fecha.localeCompare(a.fecha)).map(r => (
        <article key={r.id}>
          <b>{SERV[r.serv].n}</b>
          <p>{r.fecha} {r.hora}, {r.placa}, S/ {r.total.toFixed(2)}: {r.estado}</p>
          {r.estado === 'Pendiente' && <button className="sec" onClick={() => cancelar(r.id)}>Cancelar reserva</button>}
          {r.estado === 'Cancelada' && <button className="sec" onClick={() => eliminar(r.id)}>Eliminar</button>}
        </article>
      ))}
    </section>
  );
}
