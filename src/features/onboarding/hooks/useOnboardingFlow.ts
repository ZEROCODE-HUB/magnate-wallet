import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { DatosAlta, EstadoAlta } from '../schemas/api-onboarding.schema';
import { dataSource } from '../../../shared/config/env';
import type { ArchivoEvidencia } from '../services/api-onboarding.service';
import { onboardingService } from '../services/onboarding.service';

type Accion =
  | { tipo: 'iniciar'; datos: DatosAlta }
  | { tipo: 'adjuntar'; requisito: string; archivo: ArchivoEvidencia }
  | { tipo: 'enviarARevision' }
  | { tipo: 'solicitarFirma' }
  | { tipo: 'actualizar' }
  | { tipo: 'olvidar' };

const queryKey = ['onboarding', 'solicitud', dataSource] as const;

function requiereSeguimiento(alta: EstadoAlta | null | undefined) {
  return (
    (alta?.estado === 'en_curso' || (alta?.estado === 'trabada' && alta.paso === 'cvu')) &&
    !alta.requiereCorreccion &&
    ['identidad', 'aprobacion', 'firma', 'cvu'].includes(alta.paso)
  );
}

export function useOnboardingFlow() {
  const client = useQueryClient();
  const accion = useMutation({
    scope: { id: 'onboarding' },
    gcTime: 0,
    onMutate: () => client.cancelQueries({ queryKey }),
    mutationFn: async (accion: Accion) => {
      if (accion.tipo === 'iniciar') return onboardingService.iniciar(accion.datos);
      if (accion.tipo === 'adjuntar')
        return onboardingService.adjuntar(accion.requisito, accion.archivo);
      if (accion.tipo === 'olvidar') {
        await onboardingService.olvidar();
        return null;
      }
      return onboardingService[accion.tipo]();
    },
    onSuccess: async (alta) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData(queryKey, alta);
    },
  });
  const solicitud = useQuery({
    queryKey,
    queryFn: onboardingService.estado,
    retry: false,
    refetchOnMount: 'always',
    refetchInterval: (query) =>
      dataSource === 'api' &&
      !accion.isPending &&
      query.state.status === 'success' &&
      requiereSeguimiento(query.state.data)
        ? 4000
        : false,
  });
  async function guardarContrasena(nueva: string) {
    // No pasar la contraseña por las variables de una mutación, que quedan en caché.
    const alta = await onboardingService.crearContrasena(nueva);
    await client.cancelQueries({ queryKey });
    client.setQueryData(queryKey, alta);
  }
  return { solicitud, accion, guardarContrasena };
}
