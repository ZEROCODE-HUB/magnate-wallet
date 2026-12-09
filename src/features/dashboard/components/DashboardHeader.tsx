import { Text as AppText } from '../../../shared/components/ui/Text';
import { Bell } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useMagnateTheme } from '../../../shared/theme';
export function DashboardHeader({ name, onAlerts }: { name: string; onAlerts: () => void }) {
  const { colors } = useMagnateTheme();
  const first = name.split(' ')[0] || 'cliente';
  return (
    <View className="flex-row items-center justify-between">
      <View className="flex-row items-center gap-3">
        <View className="h-11 w-11 items-center justify-center rounded-full bg-accentSoft">
          <AppText className="text-lg font-bold text-primary">{first[0].toUpperCase()}</AppText>
        </View>
        <View>
          <AppText className="text-sm text-muted">Hola,</AppText>
          <AppText className="text-lg font-bold text-foreground">{first}</AppText>
        </View>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Avisos"
        onPress={onAlerts}
        className="h-11 w-11 items-center justify-center rounded-full bg-card"
      >
        <Bell size={21} color={colors.foreground} />
      </Pressable>
    </View>
  );
}
