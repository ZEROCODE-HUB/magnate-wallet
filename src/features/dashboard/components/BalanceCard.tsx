import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Text } from '../../../shared/components/ui/Text';
import type { Cuenta } from '../../../shared/types/domain';
import { formatMoney } from '../../../shared/localization/money';
import { Card } from '../../../shared/components/ui/Card';
import { useMagnateTheme } from '../../../shared/theme';

export function BalanceCard({
  account,
  onCopy,
  onShare,
}: {
  account: Cuenta;
  onCopy: () => void;
  onShare: () => void;
}) {
  const { colors } = useMagnateTheme();
  const [hidden, setHidden] = useState(false);
  const amount = (value: number) => (hidden ? '••••••' : formatMoney(value));
  const reviewedIncome = account.ingresoEnRevisionCentavos ?? 0;
  return (
    <Card className="gap-1.5 p-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-xs font-semibold uppercase tracking-wide text-muted">Disponible</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={10}
          accessibilityLabel={hidden ? 'Mostrar saldo' : 'Ocultar saldo'}
          onPress={() => setHidden(!hidden)}
        >
          {hidden ? (
            <Eye size={19} color={colors.muted} />
          ) : (
            <EyeOff size={19} color={colors.muted} />
          )}
        </Pressable>
      </View>
      <Text adjustsFontSizeToFit numberOfLines={1} className="text-4xl font-bold text-brandInk">
        {amount(account.disponibleCentavos)}
      </Text>
      {reviewedIncome > 0 ? (
        <Text className="text-xs leading-4 text-muted">
          <Text className="font-semibold">{amount(reviewedIncome)} en camino</Text> · Se acredita
          después de la revisión.
        </Text>
      ) : null}
      {account.pendienteCentavos > 0 ? (
        <Text className="text-xs leading-4 text-muted">
          Saldo reservado · {amount(account.pendienteCentavos)}
        </Text>
      ) : null}
      {account.alias ? (
        <View className="mt-2 flex-row flex-wrap items-center gap-x-3 rounded-xl bg-accentSoft px-3">
          <Text className="text-xs text-muted">Alias</Text>
          <Text className="flex-1 text-sm font-semibold text-brandInk">{account.alias}</Text>
          <Pressable
            onPress={onCopy}
            accessibilityRole="button"
            className="min-h-11 justify-center"
          >
            <Text className="text-xs font-semibold text-primary">Copiar</Text>
          </Pressable>
          <Pressable
            onPress={onShare}
            accessibilityRole="button"
            className="min-h-11 justify-center"
          >
            <Text className="text-xs font-semibold text-primary">Compartir</Text>
          </Pressable>
        </View>
      ) : null}
    </Card>
  );
}
