import type { Movimiento } from '../shared/types/domain';
import { ServiceError } from '../shared/services/service-error';
import { mockDatabase } from './database';

const pending = new Map<ReturnType<typeof setTimeout>, (reason: Error) => void>();

export function respond<T>(operation: () => T): Promise<T> {
  const generation = mockDatabase.generation;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(timer);
      if (generation !== mockDatabase.generation) {
        reject(new ServiceError('La demo se reinició. Volvé a intentar la acción.', 'conflicto'));
        return;
      }
      try {
        resolve(JSON.parse(JSON.stringify(operation())) as T);
      } catch (error) {
        reject(error);
      }
    }, 160);
    pending.set(timer, reject);
  });
}

export function cancelPendingMockRequests() {
  pending.forEach((reject, timer) => {
    clearTimeout(timer);
    reject(new ServiceError('La demo se reinició.', 'conflicto'));
  });
  pending.clear();
}

export const db = () => mockDatabase.data;
export const currentSession = () => ({ cliente: db().client, cuenta: db().account });

export function requireSignedIn() {
  if (db().session !== 'in') throw new ServiceError('Iniciá sesión para continuar.', 'sin_sesion');
}

export const now = () => new Date().toISOString();

export function dailyDebits() {
  const today = new Date().toISOString().slice(0, 10);
  return db().movements.reduce((total, item) => {
    if (
      item.fecha.slice(0, 10) !== today ||
      item.montoCentavos >= 0 ||
      item.estado === 'rechazada' ||
      item.estado === 'revertida'
    )
      return total;
    return total + Math.abs(item.montoCentavos);
  }, 0);
}

export function expireRequests() {
  const timestamp = Date.now();
  for (const item of db().requests) {
    if (item.estado === 'vigente' && Date.parse(item.venceEl) <= timestamp) item.estado = 'vencido';
  }
}

export function paged<T>(items: T[], cursor?: string) {
  const start = Number(cursor) || 0;
  const page = items.slice(start, start + 8);
  return {
    items: page,
    siguiente: start + page.length < items.length ? String(start + page.length) : null,
  };
}

export function findContact(id: string) {
  const contact = db().contacts.find((item) => item.id === id);
  if (!contact) throw new ServiceError('No encontramos este contacto.', 'no_encontrado');
  return contact;
}

export function resolveDestination(value: string) {
  const normalized = value.trim().toLowerCase();
  if (normalized === db().account.alias || normalized === db().account.cvu)
    throw new ServiceError('Ese alias pertenece a tu cuenta.', 'destino_invalido');
  const known = db().contacts.find((item) => item.alias === normalized || item.cvu === normalized);
  if (known)
    return {
      nombre: known.nombre,
      cuit: '20-30111222-7',
      entidad: known.entidad,
      cvu: known.cvu,
      alias: known.alias,
    };
  if (/^\d{22}$/.test(normalized))
    return {
      nombre: 'Titular de la cuenta',
      cuit: '20-28456789-3',
      entidad: normalized.startsWith('000') ? 'Cuenta de pago' : 'Banco',
      cvu: normalized,
      alias: null,
    };
  if (/^[a-z0-9.-]{6,30}$/.test(normalized))
    return {
      nombre: normalized
        .split(/[.-]/)
        .filter(Boolean)
        .map((part) => part[0].toUpperCase() + part.slice(1))
        .join(' '),
      cuit: '27-31222333-4',
      entidad: 'Cuenta de pago',
      cvu: `00000031000${String(normalized.length).padStart(2, '0')}0004321`.slice(0, 22),
      alias: normalized,
    };
  throw new ServiceError('No encontramos una cuenta con ese alias o CVU.', 'destino_invalido');
}

export function nextMovement(data: Omit<Movimiento, 'id' | 'numero' | 'fecha'>): Movimiento {
  const number = db().counter++;
  return { ...data, id: `m-${number}`, numero: `TRX-${number}`, fecha: now() };
}
