const zone = 'America/Argentina/Buenos_Aires';
const full = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeZone: zone });
const time = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: zone,
  hour12: false,
});
export const formatDate = (value: string) => full.format(new Date(value));
export const formatDateTime = (value: string) =>
  `${formatDate(value)} · ${time.format(new Date(value))}`;
