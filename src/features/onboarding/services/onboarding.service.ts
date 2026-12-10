import { mockOnboarding } from '../../../mocks/services/onboarding';
import { dataSource } from '../../../shared/config/env';
import type { DatosAlta, EstadoAlta } from '../schemas/api-onboarding.schema';
import type { ConsentimientosAlta } from '../schemas/persona-fisica.schema';
import {
  apiOnboardingService,
  type ArchivoEvidencia,
  type PasoDemoAlta,
  type ResultadoDemoAlta,
} from './api-onboarding.service';

type OnboardingService = {
  consentimientos: () => Promise<ConsentimientosAlta>;
  registrarPaso: (paso: PasoDemoAlta, resultado: ResultadoDemoAlta) => Promise<void>;
  estado: () => Promise<EstadoAlta | null>;
  actualizar: () => Promise<EstadoAlta | null>;
  iniciar: (datos: DatosAlta) => Promise<EstadoAlta>;
  adjuntar: (tipo: string, archivo: ArchivoEvidencia) => Promise<EstadoAlta>;
  enviarARevision: () => Promise<EstadoAlta>;
  solicitarFirma: () => Promise<EstadoAlta>;
  crearContrasena: (nueva: string) => Promise<EstadoAlta>;
  olvidar: () => Promise<void>;
};

export const onboardingService: OnboardingService =
  dataSource === 'api'
    ? { ...apiOnboardingService, actualizar: apiOnboardingService.estado }
    : { ...mockOnboarding, registrarPaso: async () => {} };
