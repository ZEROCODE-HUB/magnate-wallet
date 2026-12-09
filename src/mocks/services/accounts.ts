import type { MobileServices } from '../../shared/services/contract';
import { db, requireSignedIn, respond } from '../runtime';

export const mockAccounts: Pick<MobileServices, 'cuenta'> = {
  cuenta: {
    activa: () =>
      respond(() => {
        requireSignedIn();
        return db().account;
      }),
  },
};
