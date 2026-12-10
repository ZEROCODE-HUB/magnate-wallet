import { View } from 'react-native';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { formatMoney } from '../../../shared/localization/money';

export function QrPaymentSummary({
  merchant,
  amount,
  reason,
  busy,
  disabled,
  onPay,
}: {
  merchant: string;
  amount: number;
  reason: string;
  busy: boolean;
  disabled: boolean;
  onPay: () => void;
}) {
  return (
    <Card className="gap-3 p-4">
      <View className="flex-row items-center justify-between gap-2">
        <Text className="flex-1 text-sm font-bold">{merchant}</Text>
        <Text className="rounded-full bg-accentSoft px-2 py-1 text-xs font-semibold text-primary">
          QR detectado
        </Text>
      </View>
      <View className="items-center gap-1">
        <Text className="text-3xl font-bold">{formatMoney(amount)}</Text>
        <Text className="text-center text-sm">{reason}</Text>
        <Text className="text-center text-xs text-muted">
          Se paga con tu saldo · sin costo en la demo
        </Text>
      </View>
      <Button
        title={`Pagar ${formatMoney(amount)}`}
        loading={busy}
        disabled={disabled}
        onPress={onPay}
      />
    </Card>
  );
}
