import { Text as AppText } from '../../../shared/components/ui/Text';
import { Pressable, View } from 'react-native';
type Filter = 'all' | 'in' | 'out';
export function MovementFilters({
  value,
  onChange,
}: {
  value: Filter;
  onChange: (value: Filter) => void;
}) {
  const items: { key: Filter; label: string }[] = [
    { key: 'all', label: 'Todos' },
    { key: 'in', label: 'Ingresos' },
    { key: 'out', label: 'Egresos' },
  ];
  return (
    <View className="flex-row gap-2">
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          onPress={() => onChange(item.key)}
          className={`rounded-full border px-4 py-2 ${value === item.key ? 'border-primary bg-accentSoft' : 'border-border bg-card'}`}
        >
          <AppText
            className={`text-sm font-semibold ${value === item.key ? 'text-primary' : 'text-muted'}`}
          >
            {item.label}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}
