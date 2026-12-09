import { Pressable, View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { formatDate } from '../../../shared/localization/dates';
import { formatMoney } from '../../../shared/localization/money';
import type { Cuenta } from '../../../shared/types/domain';

export function MonthlyLimitCard({
  limits,
  onRequest,
}: {
  limits: Cuenta['limites'];
  onRequest: () => void;
}) {
  const percent =
    limits.mensualCentavos > 0
      ? Math.min(100, Math.round((limits.usadoMesCentavos / limits.mensualCentavos) * 100))
      : 0;
  return (
    <Card className="gap-2 p-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-xs font-bold uppercase tracking-wide text-muted">
          Límite mensual
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onRequest}
          className="min-h-11 justify-center rounded-xl bg-accentSoft px-3"
        >
          <Text className="text-xs font-semibold text-primary">Pedir más</Text>
        </Pressable>
      </View>
      <View className="flex-row flex-wrap items-baseline justify-between gap-1">
        <Text className="text-xs text-muted">Usado</Text>
        <Text className="text-xs font-semibold">
          {formatMoney(limits.usadoMesCentavos)} de {formatMoney(limits.mensualCentavos)}
        </Text>
      </View>
      <View
        accessibilityRole="progressbar"
        accessibilityLabel="Límite mensual utilizado"
        accessibilityValue={{ min: 0, max: 100, now: percent }}
        className="h-2 overflow-hidden rounded-full bg-border"
      >
        <View className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </View>
      <Text className="text-xs text-muted">
        {percent}% utilizado · Se renueva el {formatDate(limits.renuevaEl)}.
      </Text>
    </Card>
  );
}
