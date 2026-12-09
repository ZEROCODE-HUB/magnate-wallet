/** Adaptaciones de validadores puros de magnate-mobile/utils/validators.ts. */
export function validateEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
export function validateDni(value: string) {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 8;
}
function cuitDigit(digits: string) {
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sum = weights.reduce((total, weight, index) => total + Number(digits[index]) * weight, 0);
  const remainder = sum % 11;
  return remainder === 0 ? 0 : remainder === 1 ? 9 : 11 - remainder;
}
export function validateCuit(value: string) {
  const digits = value.replace(/\D/g, '');
  return (
    digits.length === 11 &&
    ['20', '23', '24', '27', '30', '33', '34'].includes(digits.slice(0, 2)) &&
    Number(digits[10]) === cuitDigit(digits.slice(0, 10))
  );
}
export function getInitials(value: string) {
  const parts = value
    .trim()
    .split(/[\s.-]+/)
    .filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0])
      .join('') || '?'
  ).toUpperCase();
}
export function maskValue(value: string, visibleChars = 0) {
  return `${'•'.repeat(Math.max(0, value.length - visibleChars))}${visibleChars ? value.slice(-visibleChars) : ''}`;
}
