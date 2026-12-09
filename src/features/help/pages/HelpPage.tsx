import { Text as AppText } from '../../../shared/components/ui/Text';

import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { EmptyState } from '../../../shared/components/feedback/EmptyState';
import { SectionTitle } from '../../../shared/components/ui/SectionTitle';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { FaqItem } from '../components/FaqItem';
import { useClaims } from '../hooks/useClaims';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
import { formatDate } from '../../../shared/localization/dates';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
export function HelpPage() {
  const navigation = useAppNavigation();
  const claims = useClaims();
  return (
    <ScreenLayout>
      <ScreenHeader title="Ayuda y reclamos" />
      <AppText className="leading-5 text-muted">
        Encontrá información y consultá el estado de tus solicitudes.
      </AppText>
      <SectionTitle title="Preguntas frecuentes" />
      <FaqItem
        question="¿Por qué un ingreso figura en revisión?"
        answer="Un ingreso puede quedar pendiente de revisión antes de estar disponible. El estado y la disponibilidad deben confirmarse en el detalle de cada movimiento."
      />
      <FaqItem
        question="¿Cómo comparto mis datos para recibir dinero?"
        answer="Compartí el alias o CVU que aparece en Datos de cuenta. Verificá siempre el titular antes de enviar una transferencia."
      />
      <FaqItem
        question="¿Qué hago si no reconozco un movimiento?"
        answer="Abrí su comprobante y elegí Hacer un reclamo. El identificador del movimiento se adjunta para ayudar con el seguimiento."
      />
      <Button title="Crear un reclamo" onPress={() => navigation.navigate('ClaimForm')} />
      <SectionTitle title="Mis reclamos" />
      {claims.isLoading ? (
        <LoadingState />
      ) : claims.error ? (
        <ErrorNotice message={claims.error.message} />
      ) : claims.data?.length ? (
        claims.data.map((claim) => (
          <Card key={claim.id} className="gap-2">
            <AppText
              onPress={() => navigation.navigate('ClaimDetail', { claimId: claim.id })}
              className="font-semibold text-primary"
            >
              {claim.numero} · {claim.asunto}
            </AppText>
            <AppText className="text-xs text-muted">
              Ingresado {formatDate(claim.ingresadoEl)}
            </AppText>
            <StatusBadge status={claim.estado} />
          </Card>
        ))
      ) : (
        <EmptyState
          title="No tenés reclamos"
          description="Si necesitás ayuda con una operación, podés iniciar un reclamo desde su comprobante."
        />
      )}
    </ScreenLayout>
  );
}
