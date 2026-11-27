export function relativeDate(value?: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Sin datos';
  const seconds = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 1000));
  if (seconds < 60) return 'Hace unos segundos';
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
  return new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(
    new Date(value),
  );
}
export function expiration(value?: string | null) {
  if (!value) return 'Sin vencimiento';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Fecha no disponible';
  return `${date.getTime() <= Date.now() ? 'Venció' : 'Hasta'} ${new Intl.DateTimeFormat('es-AR', { dateStyle: 'short', timeStyle: 'short' }).format(date)}`;
}
export function safePhoto(value?: string | null) {
  if (!value) return null;
  if (value.startsWith('/images/')) return value;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
