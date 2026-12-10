import { Text as AppText } from '../../../shared/components/ui/Text';
import { View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { formatMoney } from '../../../shared/localization/money';
import type { CotizacionTransferencia } from '../../../shared/services/contract';
export function TransferReviewCard({
  recipient,
  entity,
  alias,
  amount,
  reason,
  quote,
}: {
  recipient: string;
  entity: string;
  alias: string;
  amount: number;
  reason: string;
  quote?: CotizacionTransferencia;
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
        <AppText className="text-sm text-muted">Monto a enviar</AppText>
        <AppText className="font-semibold text-foreground">
          {formatMoney(quote?.montoCentavos ?? amount)}
        </AppText>
      </View>
      <View className="flex-row justify-between">
        <AppText className="text-sm text-muted">Comisión</AppText>
        <AppText className="font-semibold text-foreground">
          {quote ? formatMoney(quote.comisionCentavos) : '—'}
        </AppText>
      </View>
      <View className="flex-row justify-between">
        <AppText className="text-sm text-muted">Total a debitar</AppText>
        <AppText className="text-lg font-bold text-foreground">
          {quote ? formatMoney(quote.totalCentavos) : '—'}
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
