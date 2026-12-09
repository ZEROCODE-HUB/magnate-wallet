import { Text as AppText } from '../../../shared/components/ui/Text';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react-native';
import { useMagnateTheme } from '../../../shared/theme';
import { Pressable, View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
export function FaqItem({ question, answer }: { question: string; answer: string }) {
  const { colors } = useMagnateTheme();
  const [open, setOpen] = useState(false);
  return (
    <Card className="p-0">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="min-h-14 flex-row items-center justify-between px-4 py-3"
      >
        <AppText className="flex-1 pr-3 font-semibold text-foreground">{question}</AppText>
        <ChevronDown size={18} color={colors.muted} />
      </Pressable>
      {open ? (
        <View className="px-4 pb-4">
          <AppText className="text-sm leading-5 text-muted">{answer}</AppText>
        </View>
      ) : null}
    </Card>
  );
}
