import { describe, it, expect } from 'vitest';
import { tokenVigente } from './auth.js';

const jwt = (payload) => `h.${btoa(JSON.stringify(payload))}.s`;
const ahora = () => Math.floor(Date.now() / 1000);

describe('tokenVigente', () => {
  it('acepta un token que vence en el futuro', () => {
    expect(tokenVigente(jwt({ exp: ahora() + 3600 }))).toBe(true);
  });
  it('rechaza un token vencido', () => {
    expect(tokenVigente(jwt({ exp: ahora() - 10 }))).toBe(false);
  });
  it('rechaza un token que vence dentro del margen de 30 s', () => {
    expect(tokenVigente(jwt({ exp: ahora() + 10 }))).toBe(false);
  });
  it('rechaza basura', () => {
    expect(tokenVigente('no-es-un-jwt')).toBe(false);
  });
});
