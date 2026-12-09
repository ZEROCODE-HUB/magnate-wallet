import { Text as AppText } from '../../../shared/components/ui/Text';

import { Card } from '../../../shared/components/ui/Card';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useClaim } from '../hooks/useClaims';
import { formatDate } from '../../../shared/localization/dates';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/types';
export function ClaimDetailPage({
  route,
}: NativeStackScreenProps<AppStackParamList, 'ClaimDetail'>) {
  const query = useClaim(route.params.claimId);
  if (query.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Seguimiento" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!query.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Seguimiento" />
        <ErrorNotice message="No encontramos este reclamo." />
      </ScreenLayout>
    );
  const claim = query.data;
  return (
    <ScreenLayout>
      <ScreenHeader title="Seguimiento" />
      <Card className="gap-2">
        <AppText className="text-xs text-muted">Número de reclamo</AppText>
        <AppText selectable className="text-xl font-bold text-foreground">
          {claim.numero}
        </AppText>
        <StatusBadge status={claim.estado} />
        <AppText className="mt-2 font-semibold text-foreground">{claim.asunto}</AppText>
        <AppText className="text-sm leading-5 text-muted">{claim.detalle}</AppText>
      </Card>
      <Card className="gap-2">
        <AppText className="text-xs text-muted">Ingresado el</AppText>
        <AppText className="font-medium text-foreground">{formatDate(claim.ingresadoEl)}</AppText>
        <AppText className="mt-2 text-xs text-muted">Plazo de respuesta informado</AppText>
        <AppText className="font-medium text-foreground">
          {formatDate(claim.plazoRespuesta)}
        </AppText>
      </Card>
      {claim.respuesta ? (
        <Card className="gap-2">
          <AppText className="font-semibold text-foreground">Respuesta</AppText>
          <AppText className="text-sm leading-5 text-muted">{claim.respuesta}</AppText>
        </Card>
      ) : (
        <Card className="bg-accentSoft">
          <AppText className="text-sm leading-5 text-info">
            El equipo todavía no respondió. Podés volver más adelante para consultar el estado.
          </AppText>
        </Card>
      )}
    </ScreenLayout>
  );
}
