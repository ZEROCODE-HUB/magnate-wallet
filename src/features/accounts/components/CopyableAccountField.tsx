import { Text as AppText } from '../../../shared/components/ui/Text';
import { Copy } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { useMagnateTheme } from '../../../shared/theme';
export function CopyableAccountField({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy: () => void;
}) {
  const { colors } = useMagnateTheme();
  return (
    <Card className="flex-row items-center justify-between">
      <View className="flex-1">
        <AppText className="text-xs text-muted">{label}</AppText>
        <AppText selectable className="mt-1 text-base font-semibold text-foreground">
          {value}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Copiar ${label}`}
        onPress={onCopy}
        className="h-11 w-11 items-center justify-center"
      >
        <Copy size={19} color={colors.primary} />
      </Pressable>
    </Card>
  );
}
