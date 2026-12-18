import { useMemo, useState } from 'react';
import { SERV, VEH, EXT, HORAS, dia, pasada, lleno, calcular } from '../utils/calculos';
export default function Reservar({ db, setDb, user, frecuente, ir }) {
  const [f, setF] = useState({ placa: '', veh: 'auto', serv: 'basico', ext: [], fecha: dia(1), hora: '11:00' });
  const [error, setError] = useState('');
  const c = useMemo(() => calcular(f, frecuente), [f, frecuente]);
  const set = (k, v) => { setF({ ...f, [k]: v }); setError(''); };
  const libre = h => !pasada(f.fecha, h) && !lleno(db.reservas, f.fecha, h);
  const sugerida = HORAS.find(libre);
  function confirmar(e) {
    e.preventDefault();
    if (!/^[A-Z0-9]{3}-[A-Z0-9]{3}$/.test(f.placa)) return setError('Formato de placa: ABC-123');
    if (!f.fecha || f.fecha < dia() || f.fecha > dia(30)) return setError('Elige una fecha entre hoy y 30 días');
    if (!libre(f.hora)) return setError(pasada(f.fecha, f.hora) ? 'Esa hora ya pasó' : 'Horario completo (2 de 2 bahías)');
    setDb({ ...db, reservas: [...db.reservas, { ...f, id: Date.now(), usuario: user.correo, total: c.total, estado: 'Pendiente' }] });
    ir('Mis reservas');
  }
  const lista = (k, texto, obj) => <label>{texto}<select value={f[k]} onChange={e => set(k, e.target.value)}>{Object.entries(obj).map(([id, o]) => <option key={id} value={id}>{o.n}</option>)}</select></label>;
  return (
    <form onSubmit={confirmar} noValidate>
      <h2>Reservar lavado</h2>
      <label>Placa<input value={f.placa} maxLength="7" onChange={e => set('placa', e.target.value.toUpperCase())} /></label>
      {lista('veh', 'Vehículo', VEH)}{lista('serv', 'Servicio', SERV)}
      <fieldset><legend>Extras</legend>{Object.entries(EXT).map(([id, o]) => <label key={id} className="check"><input type="checkbox" checked={f.ext.includes(id)} onChange={() => set('ext', f.ext.includes(id) ? f.ext.filter(x => x !== id) : [...f.ext, id])} />{o.n} (S/ {o.p})</label>)}</fieldset>
      <label>Fecha<input type="date" min={dia()} max={dia(30)} value={f.fecha} onChange={e => set('fecha', e.target.value)} /></label>
      <label>Hora<select value={f.hora} onChange={e => set('hora', e.target.value)}>{HORAS.map(h => <option key={h}>{h}</option>)}</select></label>
      {!libre(f.hora) && sugerida && <button type="button" className="sec" onClick={() => set('hora', sugerida)}>Hora libre sugerida: {sugerida}</button>}
      <div className="ticket">
        <p>Subtotal: S/ {c.sub.toFixed(2)}<br />Descuento: S/ {c.desc.toFixed(2)}<br />IGV incluido: S/ {c.igv.toFixed(2)}<br />Duración: {c.min} min</p>
        <strong>Total: S/ {c.total.toFixed(2)}</strong>
      </div>
      {error && <p role="alert">{error}</p>}
      <button>Confirmar reserva</button>
    </form>
  );
}
