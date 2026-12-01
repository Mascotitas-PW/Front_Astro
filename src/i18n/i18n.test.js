import { describe, it, expect, afterEach } from 'vitest';
import { t, setLocale, getLocale, estatus } from './index.js';

afterEach(() => setLocale('es'));

describe('i18n', () => {
  it('traduce en español por defecto', () => {
    expect(getLocale()).toBe('es');
    expect(t('cancelar')).toBe('Cancelar');
  });
  it('cambia a inglés y reemplaza variables', () => {
    setLocale('en');
    expect(t('cancelar')).toBe('Cancel');
    expect(t('dias', { n: 3 })).toBe('3 days');
  });
  it('devuelve el texto tal cual si no hay clave', () => {
    expect(t('Texto libre sin clave')).toBe('Texto libre sin clave');
  });
  it('traduce estatus de pedido', () => {
    setLocale('en');
    expect(estatus('Pagado (PayPal)')).toBe('Paid (PayPal)');
  });
});
