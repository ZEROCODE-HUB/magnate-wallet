import { Text as AppText } from '../../../shared/components/ui/Text';
import { ArrowDownToLine, ArrowLeftRight, QrCode, ScanLine } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useMagnateTheme } from '../../../shared/theme';
const actions = [
  { label: 'Transferir', icon: ArrowLeftRight, key: 'transfer' },
  { label: 'Ingresar', icon: ArrowDownToLine, key: 'account' },
  { label: 'Pagar QR', icon: ScanLine, key: 'qr' },
  { label: 'Cobrar', icon: QrCode, key: 'collect' },
] as const;
export function QuickActions({
  onAction,
}: {
  onAction: (key: (typeof actions)[number]['key']) => void;
}) {
  const { colors } = useMagnateTheme();
  return (
    <View className="flex-row justify-between">
      {actions.map(({ label, icon: Icon, key }) => (
        <Pressable
          key={key}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={() => onAction(key)}
          className="w-[23%] items-center gap-2"
        >
          <View
            className={`h-12 w-12 items-center justify-center rounded-xl border ${key === 'transfer' ? 'border-primaryFill bg-primaryFill' : 'border-border bg-card'}`}
          >
            <Icon
              size={22}
              color={key === 'transfer' ? colors.primaryForeground : colors.primary}
            />
          </View>
          <AppText className="text-center text-xs font-semibold text-foreground">{label}</AppText>
        </Pressable>
      ))}
    </View>
  );
}
