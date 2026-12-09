import { Text as AppText } from '../../../shared/components/ui/Text';
import { CheckCircle2, Clock3, XCircle } from 'lucide-react-native';
import { View } from 'react-native';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { formatMoney } from '../../../shared/localization/money';
import { useMagnateTheme } from '../../../shared/theme';
import { useMovement } from '../../movements/hooks/useMovements';
import { useAppNavigation } from '../../../navigation/useRootNavigation';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AppStackParamList } from '../../../navigation/types';
export function TransferResultPage({
  route,
}: NativeStackScreenProps<AppStackParamList, 'TransferResult'>) {
  const { colors } = useMagnateTheme();
  const movement = useMovement(route.params.movementId);
  const navigation = useAppNavigation();
  if (movement.isLoading)
    return (
      <ScreenLayout>
        <LoadingState label="Consultando el resultado…" />
      </ScreenLayout>
    );
  if (!movement.data)
    return (
      <ScreenLayout>
        <ScreenHeader title="Resultado" />
        <AppText className="text-muted">No encontramos el movimiento.</AppText>
      </ScreenLayout>
    );
  const status = movement.data.estado;
  const Icon = status === 'ejecutada' ? CheckCircle2 : status === 'rechazada' ? XCircle : Clock3;
  const color =
    status === 'ejecutada' ? colors.success : status === 'rechazada' ? colors.danger : colors.info;
  return (
    <ScreenLayout contentClassName="flex-grow justify-center">
      <View className="items-center gap-4">
        <View className="h-20 w-20 items-center justify-center rounded-full bg-accentSoft">
          <Icon size={40} color={color} />
        </View>
        <AppText className="text-center text-2xl font-bold text-foreground">
          {status === 'ejecutada'
            ? 'Transferencia enviada'
            : status === 'rechazada'
              ? 'No pudimos completar el envío'
              : 'Transferencia en proceso'}
        </AppText>
        <StatusBadge status={status} />
        <AppText className="text-3xl font-bold text-foreground">
          {formatMoney(Math.abs(movement.data.montoCentavos))}
        </AppText>
        <AppText className="text-center text-muted">
          {movement.data.contraparte.nombre} · {movement.data.contraparte.entidad}
        </AppText>
      </View>
      <Card className="gap-2">
        <AppText className="text-xs text-muted">Número de operación</AppText>
        <AppText className="font-semibold text-foreground">{movement.data.numero}</AppText>
        {movement.data.motivoRechazo ? (
          <AppText className="mt-2 text-sm text-danger">{movement.data.motivoRechazo}</AppText>
        ) : null}
        <AppText className="mt-2 text-xs leading-4 text-muted">
          Estado de prueba generado por el escenario local.
        </AppText>
      </Card>
      <Button
        title="Ver comprobante"
        onPress={() => navigation.replace('MovementDetail', { movementId: movement.data!.id })}
      />
      <Button
        title="Volver al inicio"
        variant="secondary"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Inicio' })}
      />
    </ScreenLayout>
  );
}
