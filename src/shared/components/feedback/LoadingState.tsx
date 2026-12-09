import { Text as AppText } from '../ui/Text';
import { ActivityIndicator, View } from 'react-native';
import { useMagnateTheme } from '../../theme';
export function LoadingState({ label = 'Cargando…' }: { label?: string }) {
  const { colors } = useMagnateTheme();
  return (
    <View className="min-h-40 items-center justify-center gap-3">
      <ActivityIndicator color={colors.primary} />
      <AppText className="text-sm text-muted">{label}</AppText>
    </View>
  );
}
