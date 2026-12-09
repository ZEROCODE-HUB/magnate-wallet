import { Text as AppText } from '../ui/Text';
import { View } from 'react-native';
export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <View className="items-center rounded-2xl border border-dashed border-border bg-card px-5 py-8">
      <AppText className="text-base font-semibold text-foreground">{title}</AppText>
      <AppText className="mt-2 text-center text-sm leading-5 text-muted">{description}</AppText>
    </View>
  );
}
