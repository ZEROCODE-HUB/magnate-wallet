import { Text as AppText } from '../../../shared/components/ui/Text';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { useRef } from 'react';
import { z } from 'zod';
import { Button } from '../../../shared/components/ui/Button';
import { Field } from '../../../shared/components/ui/Field';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { parseMoney } from '../../../shared/localization/money';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { paymentRequestSchema } from '../schemas/payment-request.schema';
import { createOperationId } from '../../../shared/utils/operation-id';
import { dataSource } from '../../../shared/config/env';
type Values = z.infer<typeof paymentRequestSchema>;
export function CreatePaymentRequestPage() {
  const navigation = useAppNavigation();
  const client = useQueryClient();
  const intent = useRef<{ amount: number; reason: string; id: string }>(null);
  const request = useMutation({
    mutationFn: services.cobros.crearPedido,
    onSuccess: async (value) => {
      await client.invalidateQueries({ queryKey: queryKeys.requests });
      navigation.replace('PaymentRequestDetail', { paymentId: value.id });
    },
  });
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(paymentRequestSchema),
    defaultValues: { amount: '', reason: '' },
  });
  const submit = handleSubmit(({ amount, reason }) => {
    const cents = parseMoney(amount);
    if (intent.current?.amount !== cents || intent.current?.reason !== reason)
      intent.current = { amount: cents, reason, id: createOperationId() };
    request.mutate({
      montoCentavos: cents,
      motivo: reason,
      idempotencia: intent.current.id,
    });
  });
  return (
    <ScreenLayout>
      <ScreenHeader title="Pedir un pago" />
      <AppText className="leading-5 text-muted">
        Compartí el monto y el concepto con quien te va a pagar.
      </AppText>
      <Controller
        control={control}
        name="amount"
        render={({ field }) => (
          <Field
            label="Monto en pesos"
            keyboardType="decimal-pad"
            placeholder="0,00"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.amount?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <Field
            label="Concepto"
            placeholder="Ej. Cena del sábado"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.reason?.message}
          />
        )}
      />
      {dataSource === 'mock' ? (
        <AppText className="text-sm text-muted">El pedido de prueba vence en 7 días.</AppText>
      ) : null}
      {request.error ? <ErrorNotice message={request.error.message} /> : null}
      <Button title="Generar pedido" loading={request.isPending} onPress={submit} />
    </ScreenLayout>
  );
}
