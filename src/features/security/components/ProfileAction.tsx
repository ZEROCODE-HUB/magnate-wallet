import { Text as AppText } from '../../../shared/components/ui/Text';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useMagnateTheme } from '../../../shared/theme';
export function ProfileAction({
  label,
  detail,
  onPress,
  danger = false,
}: {
  label: string;
  detail?: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const { colors } = useMagnateTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-14 flex-row items-center justify-between border-b border-border py-3"
    >
      <View className="flex-1">
        <AppText className={`font-medium ${danger ? 'text-danger' : 'text-foreground'}`}>
          {label}
        </AppText>
        {detail ? <AppText className="mt-1 text-xs text-muted">{detail}</AppText> : null}
      </View>
      <ChevronRight size={18} color={danger ? colors.danger : colors.muted} />
    </Pressable>
  );
}
