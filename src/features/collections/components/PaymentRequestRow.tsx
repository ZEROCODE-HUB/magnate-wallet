import { Text as AppText } from '../../../shared/components/ui/Text';
import { Pressable, View } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import type { PedidoDePago } from '../../../shared/types/domain';
import { Card } from '../../../shared/components/ui/Card';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
import { formatMoney } from '../../../shared/localization/money';
import { useMagnateTheme } from '../../../shared/theme';
export function PaymentRequestRow({ item, onPress }: { item: PedidoDePago; onPress: () => void }) {
  const { colors } = useMagnateTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card className="flex-row items-center justify-between">
        <View className="flex-1 gap-1">
          <AppText className="font-semibold text-foreground">{item.motivo}</AppText>
          <AppText className="text-sm text-muted">{formatMoney(item.montoCentavos)}</AppText>
          <StatusBadge status={item.estado} />
        </View>
        <ChevronRight size={18} color={colors.muted} />
      </Card>
    </Pressable>
  );
}
