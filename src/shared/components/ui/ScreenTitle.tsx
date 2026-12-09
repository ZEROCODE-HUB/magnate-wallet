import { Text as AppText } from './Text';
import { View } from 'react-native';
export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View className="gap-1">
      <AppText className="text-2xl font-bold text-foreground">{title}</AppText>
      {subtitle ? <AppText className="text-sm leading-5 text-muted">{subtitle}</AppText> : null}
    </View>
  );
}
