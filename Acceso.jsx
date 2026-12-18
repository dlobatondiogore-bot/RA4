import { useState } from 'react';
import { cifrar, ADMIN } from '../services/db';
const reglas = {
  nombres: [/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]{3,}$/, 'Solo letras, mínimo 3'],
  dni: [/^\d{8}$/, 'Debe tener 8 dígitos'],
  celular: [/^9\d{8}$/, '9 dígitos que empiezan con 9'],
  correo: [/^\S+@\S+\.\S+$/, 'Ejemplo: nombre@correo.com'],
  password: [/^(?=.*\d).{6,}$/, 'Mínimo 6 caracteres y un número'],
};
export default function Acceso({ db, setDb }) {
  const [nuevo, setNuevo] = useState(false);
  const [error, setError] = useState('');
  async function enviar(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    if (Object.values(f).some(v => !v.trim())) return setError('Campo obligatorio: completa todos los datos');
    const correo = f.correo.toLowerCase();
    const u = db.usuarios.find(x => x.correo === correo);
    if (!nuevo) {
      if (correo === ADMIN && f.password === 'admin123') return setDb({ ...db, sesion: correo });
      const ok = u && (u.demo ? f.password === 'demo123' : u.password === await cifrar(f.password));
      return ok ? setDb({ ...db, sesion: correo }) : setError('Correo o contraseña incorrectos');
    }
    const mal = Object.keys(reglas).find(k => !reglas[k][0].test(f[k]));
    if (mal) return setError(`${mal}: ${reglas[mal][1]}`);
    if (f.password !== f.repetir) return setError('Las contraseñas no coinciden');
    if (u || correo === ADMIN || db.usuarios.some(x => x.dni === f.dni)) return setError('El correo o DNI ya está registrado');
    const { repetir, ...datos } = f;
    setDb({ ...db, sesion: correo, usuarios: [...db.usuarios, { ...datos, correo, password: await cifrar(f.password) }] });
  }
  const campo = (name, texto, type = 'text') => <label>{texto}<input name={name} type={type} /></label>;
  return (
    <form onSubmit={enviar} noValidate>
      <h2>{nuevo ? 'Crear cuenta' : 'Iniciar sesión'}</h2>
      {nuevo && <>{campo('nombres', 'Nombres y apellidos')}{campo('dni', 'DNI')}{campo('celular', 'Celular')}</>}
      {campo('correo', 'Correo', 'email')}{campo('password', 'Contraseña', 'password')}
      {nuevo && campo('repetir', 'Repetir contraseña', 'password')}
      {error && <p role="alert">{error}</p>}
      <button>{nuevo ? 'Crear cuenta' : 'Iniciar sesión'}</button>
      <button type="button" className="sec" onClick={() => { setNuevo(!nuevo); setError(''); }}>{nuevo ? 'Ya tengo cuenta' : 'Crear una cuenta'}</button>
      {!nuevo && <small>Cliente: demo@aquacar.pe / demo123. Admin: admin@aquacar.pe / admin123</small>}
    </form>
  );
}
