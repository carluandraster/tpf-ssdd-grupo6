import { isValidCalendarDateOrIso8601 } from './is-calendar-date-or-iso8601.validator';

describe('isValidCalendarDateOrIso8601', () => {
  it('acepta fechas reales en formato YYYY-MM-DD e ISO 8601 válido', () => {
    expect(isValidCalendarDateOrIso8601('2022-05-14')).toBe(true);
    expect(isValidCalendarDateOrIso8601('2024-02-29')).toBe(true);
    expect(isValidCalendarDateOrIso8601('2000-02-29')).toBe(true);
    expect(isValidCalendarDateOrIso8601('2024-02-29T12:30:00Z')).toBe(true);
    expect(isValidCalendarDateOrIso8601('2024-02-29T23:59:59.999-03:00')).toBe(true);
  });

  it('rechaza fechas imposibles en el calendario o con hora/formato inválido', () => {
    expect(isValidCalendarDateOrIso8601('2026-02-30')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2025-02-29')).toBe(false);
    expect(isValidCalendarDateOrIso8601('1900-02-29')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2026-04-31')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2026-13-01')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2026-00-10')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2024-02-29T24:00:00Z')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2024-02-29T12:60:00Z')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2024-02-29T12:00:00+25:00')).toBe(false);
    expect(isValidCalendarDateOrIso8601('2025-02-29T10:00:00Z')).toBe(false);
    expect(isValidCalendarDateOrIso8601('')).toBe(false);
    expect(isValidCalendarDateOrIso8601('no-es-fecha')).toBe(false);
    expect(isValidCalendarDateOrIso8601(12345)).toBe(false);
  });
});
