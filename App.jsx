import { lazy, Suspense, useEffect, useState } from 'react';
import Acceso from './screens/Acceso';
import { cargar, guardar, ADMIN } from './services/db';
import { aplicarPrecios } from './utils/calculos';
const Admin = lazy(() => import('./screens/Admin'));
const Reservar = lazy(() => import('./screens/Reservar'));
const MisReservas = lazy(() => import('./screens/MisReservas'));

export default function App() {
  const [db, setDb] = useState(cargar);
  const [vista, setVista] = useState('Inicio');
  useEffect(() => guardar(db), [db]);
  aplicarPrecios(db.precios);
  const salir = () => { setDb({ ...db, sesion: null }); setVista('Inicio'); };
  if (db.sesion === ADMIN) return (
    <main>
      <header><h1>AquaCar Admin</h1><button className="sec" onClick={salir}>Cerrar sesión</button></header>
      <Suspense fallback={<p>Cargando...</p>}><Admin db={db} setDb={setDb} /></Suspense>
    </main>
  );
  const user = db.usuarios.find(u => u.correo === db.sesion);
  if (!user) return <main><h1>AquaCar</h1><Acceso db={db} setDb={setDb} /></main>;
  const mias = db.reservas.filter(x => x.usuario === user.correo);
  const validas = mias.filter(x => x.estado !== 'Cancelada').length;
  const prox = mias.filter(x => x.estado === 'Pendiente').sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
  const props = { db, setDb, user, mias, frecuente: validas >= 3, ir: setVista };
  return (
    <main>
      <header><h1>AquaCar</h1><button className="sec" onClick={() => { setDb({ ...db, sesion: null }); setVista('Inicio'); }}>Cerrar sesión</button></header>
      <Suspense fallback={<p>Cargando...</p>}>
        {vista === 'Inicio' && <section>
          <h2>Hola, {user.nombres}</h2>
          <p>{prox ? `Próxima cita: ${prox.fecha} a las ${prox.hora}` : 'No tienes citas pendientes.'}</p>
          <label>Avance al 10 % de descuento<progress max="3" value={validas} /></label>
          <button onClick={() => setVista('Reservar')}>Reservar un lavado</button>
        </section>}
        {vista === 'Reservar' && <Reservar {...props} />}
        {vista === 'Mis reservas' && <MisReservas {...props} />}
      </Suspense>
      <nav>{['Inicio', 'Reservar', 'Mis reservas'].map(v => <button key={v} aria-current={v === vista} onClick={() => setVista(v)}>{v}</button>)}</nav>
    </main>
  );
}
