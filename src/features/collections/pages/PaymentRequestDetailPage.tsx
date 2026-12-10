import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Share } from 'react-native';
import { useCollections } from '../hooks/useCollections';
import { OwnQrCard } from '../components/OwnQrCard';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { formatMoney } from '../../../shared/localization/money';
import { formatDate } from '../../../shared/localization/dates';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { dataSource, isLocalApiDemo } from '../../../shared/config/env';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/types';
export function PaymentRequestDetailPage({
  route,
}: NativeStackScreenProps<AppStackParamList, 'PaymentRequestDetail'>) {
  const showDialog = useAppDialog();
  const query = useCollections();
  const client = useQueryClient();
  const request = query.data?.find((item) => item.id === route.params.paymentId);
  const update = useMutation({
    mutationFn: services.cobros.anularPedido,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.requests }),
  });
  const simulate = useMutation({
    mutationFn: services.cobros.simularPago,
    onSuccess: async () => {
      await Promise.all([
        client.invalidateQueries({ queryKey: queryKeys.requests }),
        client.invalidateQueries({ queryKey: queryKeys.dashboard }),
        client.invalidateQueries({ queryKey: queryKeys.account }),
        client.invalidateQueries({ queryKey: queryKeys.movements }),
        client.invalidateQueries({ queryKey: queryKeys.receivedPayments }),
      ]);
      showDialog('Cobro de prueba registrado', 'El saldo y los movimientos se actualizaron.');
    },
  });
  if (query.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Pedido de pago" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!request)
    return (
      <ScreenLayout>
        <ScreenHeader title="Pedido de pago" />
        <ErrorNotice message={query.error?.message ?? 'No encontramos este pedido.'} />
      </ScreenLayout>
    );
  const share = () =>
    void Share.share({
      message: `Pedido de pago Magnate\n${formatMoney(request.montoCentavos)} · ${request.motivo}\n${request.url}`,
    });
  return (
    <ScreenLayout>
      <ScreenHeader
        title="Pedido de pago"
        action={
          <AppText onPress={share} className="text-sm font-semibold text-primary">
            Compartir
          </AppText>
        }
      />
      <Card className="items-center gap-2">
        <AppText className="text-xs text-muted">Monto solicitado</AppText>
        <AppText className="text-3xl font-bold text-foreground">
          {formatMoney(request.montoCentavos)}
        </AppText>
        <AppText className="text-sm text-muted">{request.motivo}</AppText>
        <StatusBadge status={request.estado} />
      </Card>
      <OwnQrCard value={request.qr} alias={request.url} />
      <Card className="gap-2">
        <AppText className="text-xs text-muted">Vence el</AppText>
        <AppText className="font-semibold text-foreground">{formatDate(request.venceEl)}</AppText>
        <AppText selectable className="mt-2 text-xs text-muted">
          {request.url}
        </AppText>
      </Card>
      {update.error ? <ErrorNotice message={update.error.message} /> : null}
      {simulate.error ? <ErrorNotice message={simulate.error.message} /> : null}
      {request.estado === 'vigente' ? (
        <>
          <Button title="Compartir pedido" variant="secondary" onPress={share} />
          <Button
            title="Actualizar estado"
            variant="ghost"
            loading={query.isFetching}
            onPress={() => void query.refetch()}
          />
          <Button
            title="Anular pedido"
            variant="ghost"
            loading={update.isPending}
            disabled={simulate.isPending}
            onPress={() =>
              showDialog('Anular pedido', 'El pedido dejará de estar vigente.', [
                { text: 'Volver', style: 'cancel' },
                { text: 'Anular', style: 'destructive', onPress: () => update.mutate(request.id) },
              ])
            }
          />
          {dataSource === 'mock' || isLocalApiDemo ? (
            <Button
              title="Simular pago recibido"
              loading={simulate.isPending}
              disabled={update.isPending}
              onPress={() => simulate.mutate(request.id)}
            />
          ) : null}
        </>
      ) : null}
      <AppText className="text-center text-xs leading-4 text-muted">
        {dataSource === 'mock' || isLocalApiDemo
          ? 'QR y enlace de prueba. Podés acreditar el pedido con el simulador de este entorno.'
          : 'Mostrá este QR para que te paguen desde la app Magnate.'}
      </AppText>
    </ScreenLayout>
  );
}
