import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcularMulta } from '../../src/biblioteca.js';

test('devolver el mismo día no genera multa', () => {
  const hoy = new Date('2026-11-10T10:00:00Z');
  assert.equal(calcularMulta(hoy, hoy), 0);
});

test('devolver a los 3 días no genera multa', () => {
  const prestamo = new Date('2026-11-10T10:00:00Z');
  const devolucion = new Date('2026-11-13T10:00:00Z');
  assert.equal(calcularMulta(prestamo, devolucion), 0);
});

test('devolver a los 10 días cobra 3 días de atraso ($15)', () => {
  const prestamo = new Date('2026-11-10T10:00:00Z');
  const devolucion = new Date('2026-11-20T10:00:00Z');
  assert.equal(calcularMulta(prestamo, devolucion), 15);
});
