const ars = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  minimumFractionDigits: 2,
});
export const formatMoney = (cents: number) => ars.format(cents / 100);
export const formatSignedMoney = (cents: number) =>
  `${cents > 0 ? '+' : cents < 0 ? '−' : ''} ${formatMoney(Math.abs(cents))}`;
export const parseMoney = (value: string) => {
  const input = value.trim();
  if (!/^\d+(?:[,.]\d{0,2})?$/.test(input)) return 0;
  const [whole, fraction = ''] = input.split(/[,.]/);
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : 0;
};
