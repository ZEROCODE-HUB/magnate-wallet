import { Text as AppText } from './Text';
import { View } from 'react-native';
export function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <AppText className="text-lg font-bold text-foreground">{title}</AppText>
      {action}
    </View>
  );
}
