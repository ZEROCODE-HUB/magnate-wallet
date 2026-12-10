export const minimoContrasena = 12;
const maximoContrasena = 128;

export function errorContrasena(contrasena: string): string | undefined {
  if (contrasena.length < minimoContrasena) return `Al menos ${minimoContrasena} caracteres`;
  if (contrasena.length > maximoContrasena) return `Hasta ${maximoContrasena} caracteres`;
  if (!/\p{L}/u.test(contrasena)) return 'Debe contener al menos una letra';
  if (new Set(contrasena).size < 5) return 'Usá al menos 5 caracteres distintos';
}
