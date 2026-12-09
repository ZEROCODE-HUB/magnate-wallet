import { Text as AppText } from '../../../shared/components/ui/Text';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { z } from 'zod';
import { Button } from '../../../shared/components/ui/Button';
import { Field } from '../../../shared/components/ui/Field';
import { Card } from '../../../shared/components/ui/Card';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { claimSchema } from '../schemas/claim.schema';
import { services } from '../../../shared/services/services';
import { queryKeys } from '../../../shared/services/query-keys';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import { useMovement } from '../../movements/hooks/useMovements';
import { formatMoney } from '../../../shared/localization/money';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/types';
type Values = z.infer<typeof claimSchema>;
const categories = [
  'Transferencia no acreditada',
  'Pago no reconocido',
  'Cobro duplicado',
  'Otro problema',
];
export function ClaimFormPage({ route }: NativeStackScreenProps<AppStackParamList, 'ClaimForm'>) {
  const movementId = route.params?.movementId;
  const movement = useMovement(movementId ?? '');
  const navigation = useAppNavigation();
  const client = useQueryClient();
  const claim = useMutation({
    mutationFn: services.ayuda.crearReclamo,
    onSuccess: async (value) => {
      await client.invalidateQueries({ queryKey: queryKeys.claims });
      navigation.replace('ClaimDetail', { claimId: value.id });
    },
  });
  const {
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(claimSchema),
    defaultValues: { category: '', message: '' },
  });
  const category = watch('category');
  const submit = handleSubmit((values) =>
    claim.mutate({ categoria: values.category, mensaje: values.message, movimientoId: movementId }),
  );
  return (
    <ScreenLayout>
      <ScreenHeader title="Nuevo reclamo" />
      <AppText className="leading-5 text-muted">
        Describí el problema. Te vamos a mostrar el número y el estado para que puedas seguirlo.
      </AppText>
      {movementId && movement.data ? (
        <Card className="gap-1">
          <AppText className="text-xs text-muted">Movimiento relacionado</AppText>
          <AppText className="font-semibold text-foreground">
            {movement.data.numero} · {movement.data.contraparte.nombre}
          </AppText>
          <AppText className="text-sm text-muted">
            {formatMoney(Math.abs(movement.data.montoCentavos))}
          </AppText>
        </Card>
      ) : null}
      <AppText className="font-semibold text-foreground">Motivo</AppText>
      <View className="gap-2">
        {categories.map((item) => (
          <Pressable
            key={item}
            accessibilityRole="radio"
            accessibilityState={{ checked: category === item }}
            onPress={() => setValue('category', item, { shouldValidate: true })}
            className={`rounded-xl border px-4 py-3 ${category === item ? 'border-primary bg-accentSoft' : 'border-border bg-card'}`}
          >
            <AppText className="text-sm font-medium text-foreground">{item}</AppText>
          </Pressable>
        ))}
      </View>
      {errors.category ? (
        <AppText className="text-sm text-danger">{errors.category.message}</AppText>
      ) : null}
      <Controller
        control={control}
        name="message"
        render={({ field }) => (
          <Field
            label="¿Qué pasó?"
            placeholder="Contanos cuándo ocurrió y qué necesitás resolver."
            multiline
            numberOfLines={5}
            textAlignVertical="top"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.message?.message}
          />
        )}
      />
      {claim.error ? <ErrorNotice message={claim.error.message} /> : null}
      <Button title="Enviar reclamo" loading={claim.isPending} onPress={submit} />
      <AppText className="text-xs leading-4 text-muted">
        La fecha y el plazo que se muestren dependen de la respuesta del servicio seleccionado.
      </AppText>
    </ScreenLayout>
  );
}
