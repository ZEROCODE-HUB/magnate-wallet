import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { Text as AppText } from '../../../shared/components/ui/Text';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { z } from 'zod';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Field } from '../../../shared/components/ui/Field';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { useAccount } from '../../accounts/hooks/useAccount';
import { services } from '../../../shared/services/services';
import { formatMoney, parseMoney } from '../../../shared/localization/money';
import { limitRequestSchema } from '../schemas/limits.schema';
import { queryKeys } from '../../../shared/services/query-keys';
import { dataSource } from '../../../shared/config/env';
import { formatDate } from '../../../shared/localization/dates';
type Values = z.infer<typeof limitRequestSchema>;
const requestStatus: Record<string, string> = {
  ingresada: 'Ingresada',
  en_revision: 'En revisión',
  aprobada: 'Aprobada',
  rechazada: 'Rechazada',
};
export function LimitsPage() {
  const showDialog = useAppDialog();
  const account = useAccount();
  const client = useQueryClient();
  const requests = useQuery({
    queryKey: queryKeys.limitRequests,
    queryFn: services.seguridad.solicitudesDeLimite,
    enabled: dataSource === 'mock',
    retry: dataSource === 'api' ? false : undefined,
  });
  const resolve = useMutation({
    mutationFn: services.seguridad.resolverSolicitudDeLimite,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: queryKeys.limitRequests });
      await client.invalidateQueries({ queryKey: queryKeys.account });
    },
  });
  const request = useMutation({
    mutationFn: services.seguridad.pedirAumentoDeLimites,
    onSuccess: async (value) => {
      if (dataSource === 'mock')
        await client.invalidateQueries({ queryKey: queryKeys.limitRequests });
      showDialog(
        'Solicitud registrada',
        `Número de seguimiento: ${value.numero}. La solicitud queda registrada para seguimiento.`,
      );
    },
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(limitRequestSchema),
    defaultValues: { income: '', comment: '' },
  });
  if (account.isLoading)
    return (
      <ScreenLayout>
        <ScreenHeader title="Límites" />
        <LoadingState />
      </ScreenLayout>
    );
  if (!account.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Límites" />
        <ErrorNotice message="No pudimos consultar tu límite." />
      </ScreenLayout>
    );
  const limits = account.data.limites;
  const percent =
    limits.mensualCentavos > 0
      ? Math.min(100, Math.round((limits.usadoMesCentavos / limits.mensualCentavos) * 100))
      : 0;
  const submit = handleSubmit((values) =>
    request.mutate({
      ingresoMensualCentavos: parseMoney(values.income),
      comentario: values.comment || undefined,
    }),
  );
  return (
    <ScreenLayout>
      <ScreenHeader title="Límite mensual" />
      <Card className="gap-3">
        <View className="flex-row justify-between">
          <AppText className="font-semibold text-foreground">Usado este mes</AppText>
          <AppText className="text-sm font-semibold text-primary">{percent}%</AppText>
        </View>
        <View className="h-2 overflow-hidden rounded-full bg-border">
          <View style={{ width: `${percent}%` }} className="h-full rounded-full bg-primary" />
        </View>
        <AppText className="text-sm text-muted">
          {formatMoney(limits.usadoMesCentavos)} de {formatMoney(limits.mensualCentavos)}
        </AppText>
        <AppText className="text-xs text-muted">
          El límite se renueva el {new Date(limits.renuevaEl).toLocaleDateString('es-AR')}.
        </AppText>
      </Card>
      <AppText className="text-lg font-bold text-foreground">Pedí un límite mayor</AppText>
      <AppText className="text-sm leading-5 text-muted">
        La solicitud se envía para revisión. El límite vigente no cambia hasta que el servicio
        confirme una actualización.
      </AppText>
      <Controller
        control={control}
        name="income"
        render={({ field }) => (
          <Field
            label="Ingreso mensual aproximado"
            keyboardType="decimal-pad"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.income?.message}
            placeholder="0,00"
          />
        )}
      />
      <Controller
        control={control}
        name="comment"
        render={({ field }) => (
          <Field
            label="Comentario (opcional)"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.comment?.message}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        )}
      />
      {request.error ? <ErrorNotice message={request.error.message} /> : null}
      <Button title="Enviar solicitud" loading={request.isPending} onPress={submit} />
      <View className="gap-3">
        <AppText className="text-lg font-bold text-foreground">Seguimiento de solicitudes</AppText>
        {requests.error ? <ErrorNotice message={requests.error.message} /> : null}
        {dataSource === 'api' ? (
          <Button
            title="Consultar solicitudes"
            variant="secondary"
            loading={requests.isFetching}
            onPress={() => void requests.refetch()}
          />
        ) : null}
        {requests.data?.map((item) => (
          <Card key={item.numero} className="gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <AppText className="font-semibold text-foreground">{item.numero}</AppText>
              <AppText className="text-sm font-semibold text-primary">
                {requestStatus[item.estado]}
              </AppText>
            </View>
            <AppText className="text-sm text-muted">
              Ingreso declarado: {formatMoney(item.ingresoMensualCentavos)} ·{' '}
              {formatDate(item.solicitadaEl)}
            </AppText>
            {item.comentario ? (
              <AppText className="text-sm text-muted">{item.comentario}</AppText>
            ) : null}
            {item.estado === 'ingresada' || item.estado === 'en_revision' ? (
              <Button
                title="Aplicar resultado de prueba"
                loading={resolve.isPending}
                onPress={() => resolve.mutate(item.numero)}
                variant="secondary"
              />
            ) : null}
          </Card>
        ))}
        {requests.data?.length === 0 ? (
          <AppText className="text-sm text-muted">Todavía no enviaste una solicitud.</AppText>
        ) : null}
        {resolve.error ? <ErrorNotice message={resolve.error.message} /> : null}
        {dataSource === 'mock' ? (
          <AppText className="text-xs leading-4 text-muted">
            Los estados de esta lista son sintéticos. Un resultado de prueba no modifica el límite
            vigente ni representa una decisión real.
          </AppText>
        ) : null}
      </View>
    </ScreenLayout>
  );
}
