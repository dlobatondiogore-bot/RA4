import { expect, test } from 'vitest';
import { calcular, lleno } from './calculos';
test('SUV completo con aspirado y descuento', () => {
  const r = calcular({ serv: 'completo', veh: 'suv', ext: ['aspirado'] }, true);
  expect(r.total).toBeCloseTo(45);
  expect(r.igv).toBeCloseTo(6.86, 2);
  expect(r.min).toBe(65);
});
test('dos reservas llenan el horario', () => {
  const r = { estado: 'Pendiente', fecha: 'f', hora: 'h' };
  expect(lleno([r], 'f', 'h')).toBe(false);
  expect(lleno([r, r], 'f', 'h')).toBe(true);
});
