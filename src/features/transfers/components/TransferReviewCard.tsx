import { Text as AppText } from '../../../shared/components/ui/Text';
import { View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { formatMoney } from '../../../shared/localization/money';
export function TransferReviewCard({
  recipient,
  entity,
  alias,
  amount,
  reason,
  demo,
}: {
  recipient: string;
  entity: string;
  alias: string;
  amount: number;
  reason: string;
  demo: boolean;
}) {
  return (
    <Card className="gap-4">
      <View>
        <AppText className="text-xs text-muted">Destinatario</AppText>
        <AppText className="mt-1 text-base font-semibold text-foreground">{recipient}</AppText>
        <AppText className="mt-1 text-sm text-muted">
          {entity} · {alias}
        </AppText>
      </View>
      <View className="h-px bg-border" />
      <View className="flex-row justify-between">
        <AppText className="text-sm text-muted">Monto</AppText>
        <AppText className="font-semibold text-foreground">{formatMoney(amount)}</AppText>
      </View>
      <View className="flex-row justify-between">
        <AppText className="text-sm text-muted">Costo</AppText>
        <AppText className={`font-semibold ${demo ? 'text-success' : 'text-warning'}`}>
          {demo ? 'Sin costo' : 'No informado por la API'}
        </AppText>
      </View>
      <View className="flex-row justify-between">
        <AppText className="text-sm text-muted">Total</AppText>
        <AppText className="text-lg font-bold text-foreground">
          {demo ? formatMoney(amount) : 'Se confirma con el servidor'}
        </AppText>
      </View>
      <View className="h-px bg-border" />
      <View>
        <AppText className="text-xs text-muted">Motivo</AppText>
        <AppText className="mt-1 text-sm text-foreground">{reason || 'Varios'}</AppText>
      </View>
    </Card>
  );
}
