import { Delete } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { Text } from '../../../shared/components/ui/Text';
import { useMagnateTheme } from '../../../shared/theme';

const rows = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  [',', '0', 'delete'],
];

export function AmountKeypad({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const { colors } = useMagnateTheme();
  const press = (key: string) => {
    if (key === 'delete') {
      onChange(value.slice(0, -1));
      return;
    }
    const next = key === ',' && !value ? '0,' : value === '0' && key !== ',' ? key : value + key;
    if (/^\d{1,12}(?:,\d{0,2})?$/.test(next)) onChange(next);
  };

  return (
    <View className="gap-2" accessibilityLabel="Teclado de monto">
      {rows.map((row) => (
        <View className="flex-row gap-2" key={row[0]}>
          {row.map((key) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={
                key === 'delete' ? 'Borrar dígito' : key === ',' ? 'Coma decimal' : key
              }
              onPress={() => press(key)}
              className="min-h-12 flex-1 items-center justify-center rounded-xl border border-border bg-card active:bg-accentSoft"
            >
              {key === 'delete' ? (
                <Delete color={colors.muted} size={20} />
              ) : (
                <Text className="text-lg font-semibold">{key}</Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
