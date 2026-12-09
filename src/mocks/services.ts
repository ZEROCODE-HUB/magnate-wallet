import type { MobileServices } from '../shared/services/contract';
import { mockSession } from './services/session';
import { mockClient } from './services/client';
import { mockAccounts } from './services/accounts';
import { mockDashboard } from './services/dashboard';
import { mockMovements } from './services/movements';
import { mockTransfers } from './services/transfers';
import { mockCollections } from './services/collections';
import { mockSecurity } from './services/security';
import { mockHelp } from './services/help';
import { mockQr } from './services/qr';
export { cancelPendingMockRequests } from './runtime';

export const mockServices: MobileServices = {
  sesion: mockSession.sesion,
  cliente: mockClient.cliente,
  cuenta: mockAccounts.cuenta,
  inicio: mockDashboard.inicio,
  movimientos: mockMovements.movimientos,
  transferencias: mockTransfers.transferencias,
  cobros: mockCollections.cobros,
  seguridad: mockSecurity.seguridad,
  ayuda: mockHelp.ayuda,
  qr: mockQr.qr,
};
