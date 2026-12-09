import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { CheckCircle2, ChevronDown } from 'lucide-react-native';
import { z } from 'zod';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Field } from '../../../shared/components/ui/Field';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { services } from '../../../shared/services/services';
import { useContacts } from '../hooks/useContacts';
import { AmountKeypad } from '../components/AmountKeypad';
import { transferSchema } from '../schemas/transfer.schema';
import { parseMoney, formatMoney } from '../../../shared/localization/money';
import { useUiStore } from '../../../stores/ui.store';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { useAccount } from '../../accounts/hooks/useAccount';
import { dataSource } from '../../../shared/config/env';
import { useMagnateTheme } from '../../../shared/theme';
import { createOperationId } from '../../../shared/utils/operation-id';

type Values = z.infer<typeof transferSchema>;
const normalize = (value: string) => value.trim().toLowerCase();

export function TransferPage() {
  const { colors } = useMagnateTheme();
  const navigation = useAppNavigation();
  const contacts = useContacts();
  const account = useAccount();
  const setDraft = useUiStore((state) => state.setDraft);
  const [editing, setEditing] = useState(dataSource !== 'mock');
  const [localError, setLocalError] = useState('');
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    getValues,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      recipient: '',
      amount: dataSource === 'mock' ? '48000' : '',
      reason: 'Varios',
    },
  });
  const resolve = useMutation({
    mutationFn: services.transferencias.consultarDestino,
    onSuccess: (_, submitted) => {
      if (normalize(submitted) === normalize(getValues('recipient'))) {
        setEditing(false);
        setLocalError('');
      }
    },
    onError: () => setEditing(true),
  });
  const { mutate: findRecipient } = resolve;
  const selected = watch('recipient');
  const amount = watch('amount');
  const demoContact = dataSource === 'mock' ? contacts.data?.[0] : undefined;
  useEffect(() => {
    if (editing || getValues('recipient') || !demoContact) return;
    const value = demoContact.alias ?? demoContact.cvu;
    setValue('recipient', value);
    findRecipient(value);
  }, [demoContact, editing, findRecipient, getValues, setValue]);

  const target =
    normalize(resolve.variables ?? '') === normalize(selected) ? resolve.data : undefined;
  const contact = target && contacts.data?.find((item) => item.cvu === target.cvu);
  const submit = handleSubmit((values) => {
    if (!target || editing) {
      setLocalError('Buscá y confirmá los datos del destinatario.');
      return;
    }
    const amount = parseMoney(values.amount);
    const previous = useUiStore.getState().transferDraft;
    const same =
      previous?.destino?.cvu === target.cvu &&
      previous.montoCentavos === amount &&
      previous.motivo === values.reason;
    setDraft({
      contactoId: contact?.id,
      aliasOCvu: target.alias ?? target.cvu,
      destino: target,
      montoCentavos: amount,
      motivo: values.reason,
      idempotencia: same ? previous.idempotencia : createOperationId(),
    });
    navigation.navigate('TransferReview');
  });

  return (
    <ScreenLayout contentClassName="flex-grow gap-3">
      <ScreenHeader title="Transferir" align="left" />
      <View className="gap-2">
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted">A quién</Text>
        {!editing && target ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cambiar destinatario"
            onPress={() => setEditing(true)}
            className="min-h-14 flex-row items-center gap-3 rounded-xl border border-border bg-card p-3"
          >
            <View className="h-9 w-9 items-center justify-center rounded-full bg-accentSoft">
              <Text className="font-bold text-primary">{target.nombre[0]}</Text>
            </View>
            <View className="flex-1">
              <Text className="font-semibold">{target.alias ?? target.cvu}</Text>
              <Text className="text-xs text-success">
                {target.nombre} · {target.entidad}
              </Text>
            </View>
            <CheckCircle2 size={17} color={colors.success} />
          </Pressable>
        ) : (
          <>
            <Controller
              control={control}
              name="recipient"
              render={({ field }) => (
                <Field
                  label="Alias o CVU/CBU"
                  placeholder="Ej. juan.perez.psp"
                  autoCapitalize="none"
                  value={field.value}
                  onChangeText={field.onChange}
                  error={errors.recipient?.message}
                />
              )}
            />
            {contacts.data?.length ? (
              <View className="flex-row flex-wrap gap-2">
                {contacts.data.slice(0, 4).map((item) => (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => {
                      const value = item.alias ?? item.cvu;
                      setValue('recipient', value);
                      findRecipient(value);
                    }}
                    className="rounded-full border border-border bg-card px-3 py-2"
                  >
                    <Text className="text-xs font-semibold">{item.apodo ?? item.nombre}</Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
            <Button
              title="Buscar destinatario"
              variant="secondary"
              loading={resolve.isPending}
              onPress={() => findRecipient(selected)}
            />
            {resolve.error ? <ErrorNotice message={resolve.error.message} /> : null}
          </>
        )}
      </View>
      <View className="items-center gap-1 py-4">
        <Text
          className="text-center text-4xl font-bold"
          accessibilityLabel="Monto de transferencia"
        >
          {formatMoney(parseMoney(amount))}
        </Text>
        <Text className="text-center text-xs text-muted">
          Disponible {account.data ? formatMoney(account.data.disponibleCentavos) : '—'}
          {dataSource === 'mock' ? ' · sin costo en la demo' : ' · costo previo no informado'}
        </Text>
        {errors.amount ? (
          <Text className="text-sm text-danger">{errors.amount.message}</Text>
        ) : null}
      </View>
      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <Field
            label="Motivo (opcional)"
            placeholder="Varios"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.reason?.message}
          />
        )}
      />
      <AmountKeypad
        value={amount}
        onChange={(value) => setValue('amount', value, { shouldValidate: !!errors.amount })}
      />
      {localError ? <ErrorNotice message={localError} /> : null}
      <View className="mt-auto gap-2 pt-2">
        <Button title="Revisar transferencia" onPress={submit} disabled={resolve.isPending} />
        {target && !contact ? (
          <Card className="flex-row items-center gap-2 bg-accentSoft p-3">
            <ChevronDown size={16} color={colors.primary} />
            <Text className="flex-1 text-xs text-muted">
              Es un destinatario nuevo. Verificá su titular y entidad antes de enviar.
            </Text>
          </Card>
        ) : null}
      </View>
    </ScreenLayout>
  );
}
