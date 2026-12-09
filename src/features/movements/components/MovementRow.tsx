import { Text as AppText } from '../../../shared/components/ui/Text';
import { Pressable, View } from 'react-native';
import { ArrowDownLeft, ArrowUpRight, ChevronRight } from 'lucide-react-native';
import type { Movimiento } from '../../../shared/types/domain';
import { formatSignedMoney } from '../../../shared/localization/money';
import { formatDateTime } from '../../../shared/localization/dates';
import { movementKind, movementTitle } from '../../../shared/localization/movement';
import { useMagnateTheme } from '../../../shared/theme';
import { StatusBadge } from '../../../shared/components/ui/StatusBadge';
export function MovementRow({
  item,
  onPress,
  compact = false,
}: {
  item: Movimiento;
  onPress: () => void;
  compact?: boolean;
}) {
  const { colors } = useMagnateTheme();
  const incoming = item.montoCentavos > 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`flex-row items-center gap-2 border-b border-border active:opacity-70 ${compact ? 'py-2.5' : 'py-3'}`}
    >
      <View
        className={`h-10 w-10 items-center justify-center rounded-full ${incoming ? 'bg-successSoft' : 'bg-accentSoft'}`}
      >
        {compact ? (
          <AppText className="font-bold text-primary">
            {item.contraparte.nombre[0]?.toUpperCase()}
          </AppText>
        ) : incoming ? (
          <ArrowDownLeft size={19} color={colors.success} />
        ) : (
          <ArrowUpRight size={19} color={colors.primary} />
        )}
      </View>
      <View className="flex-1 gap-1">
        <AppText numberOfLines={1} className="font-semibold text-foreground">
          {movementTitle(item)}
        </AppText>
        <AppText numberOfLines={1} className="text-xs text-muted">
          {compact ? item.contraparte.entidad || movementKind(item) : movementKind(item)} ·{' '}
          {formatDateTime(item.fecha)}
        </AppText>
        {!compact && item.estado !== 'ejecutada' ? <StatusBadge status={item.estado} /> : null}
      </View>
      <View className="items-end gap-1">
        <AppText className={`font-bold ${incoming ? 'text-success' : 'text-foreground'}`}>
          {formatSignedMoney(item.montoCentavos)}
        </AppText>
        {compact ? (
          item.estado !== 'ejecutada' ? (
            <StatusBadge status={item.estado} />
          ) : null
        ) : (
          <ChevronRight size={16} color={colors.muted} />
        )}
      </View>
    </Pressable>
  );
}
