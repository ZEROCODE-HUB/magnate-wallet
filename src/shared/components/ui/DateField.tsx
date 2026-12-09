import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useMagnateTheme } from '../../theme';
import { Button } from './Button';
import { BottomSheet, PickerField } from './OptionSheet';
import { Text } from './Text';

const meses = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];
const dias = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const pad = (n: number) => String(n).padStart(2, '0');
const fechaISO = (year: number, month: number, day: number) =>
  `${year}-${pad(month + 1)}-${pad(day)}`;

function CalendarSheet({
  label,
  value,
  close,
  change,
}: {
  label: string;
  value: string;
  close: () => void;
  change: (value: string) => void;
}) {
  const { colors } = useMagnateTheme();
  const now = new Date();
  const currentYear = now.getFullYear();
  const latest = fechaISO(currentYear, now.getMonth(), now.getDate());
  const [year, setYear] = useState(value ? Number(value.slice(0, 4)) : currentYear);
  const [month, setMonth] = useState(value ? Number(value.slice(5, 7)) - 1 : now.getMonth());
  const [selected, setSelected] = useState(value);
  const [listing, setListing] = useState<'year' | 'month' | null>(null);
  const first = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  const years = Array.from({ length: currentYear - 1899 }, (_, i) => currentYear - i);
  const atStart = year === 1900 && month === 0;
  const atEnd = year === currentYear && month === now.getMonth();

  function changeMonth(delta: number) {
    const next = new Date(year, month + delta, 1);
    setYear(next.getFullYear());
    setMonth(next.getMonth());
  }

  return (
    <BottomSheet title={label} close={close}>
      <View className="flex-row items-center justify-between">
        {listing ? null : (
          <Pressable
            className="h-11 w-10 items-center justify-center"
            disabled={atStart}
            accessibilityRole="button"
            accessibilityLabel="Mes anterior"
            accessibilityState={{ disabled: atStart }}
            onPress={() => changeMonth(-1)}
          >
            <ChevronLeft size={21} color={atStart ? colors.muted : colors.foreground} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Elegir mes, ${meses[month]}`}
          className="min-h-11 flex-row items-center gap-2 rounded-lg px-2"
          onPress={() => setListing(listing === 'month' ? null : 'month')}
        >
          <Text>{meses[month]}</Text>
          <ChevronDown size={16} color={colors.primary} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Elegir año, ${year}`}
          className="min-h-11 flex-row items-center gap-2 rounded-lg px-2"
          onPress={() => setListing(listing === 'year' ? null : 'year')}
        >
          <Text>{year}</Text>
          <ChevronDown size={16} color={colors.primary} />
        </Pressable>
        {listing ? null : (
          <Pressable
            className="h-11 w-10 items-center justify-center"
            disabled={atEnd}
            accessibilityRole="button"
            accessibilityLabel="Mes siguiente"
            accessibilityState={{ disabled: atEnd }}
            onPress={() => changeMonth(1)}
          >
            <ChevronRight size={21} color={atEnd ? colors.muted : colors.foreground} />
          </Pressable>
        )}
      </View>
      {listing ? (
        <ScrollView style={{ maxHeight: 290 }} keyboardShouldPersistTaps="handled">
          {listing === 'year'
            ? years.map((y) => (
                <Pressable
                  key={y}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: year === y }}
                  className="min-h-12 justify-center border-b border-border px-3"
                  onPress={() => {
                    setYear(y);
                    if (y === currentYear) setMonth(Math.min(month, now.getMonth()));
                    setListing(null);
                  }}
                >
                  <Text>{y}</Text>
                </Pressable>
              ))
            : meses.slice(0, year === currentYear ? now.getMonth() + 1 : 12).map((name, index) => (
                <Pressable
                  key={name}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: month === index }}
                  className="min-h-12 justify-center border-b border-border px-3"
                  onPress={() => {
                    setMonth(index);
                    setListing(null);
                  }}
                >
                  <Text>{name}</Text>
                </Pressable>
              ))}
        </ScrollView>
      ) : (
        <>
          <View className="flex-row">
            {dias.map((dia) => (
              <Text key={dia} className="flex-1 text-center text-sm text-muted">
                {dia}
              </Text>
            ))}
          </View>
          <View className="flex-row flex-wrap">
            {Array.from({ length: Math.ceil((first + length) / 7) * 7 }, (_, i) => {
              const day = i - first + 1;
              if (day < 1 || day > length) return <View key={i} style={{ width: '14.2857%' }} />;
              const date = fechaISO(year, month, day);
              const disabled = date >= latest;
              const active = date === selected;
              return (
                <Pressable
                  key={i}
                  style={{ width: '14.2857%' }}
                  disabled={disabled}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active, disabled }}
                  accessibilityLabel={`${day} de ${meses[month]} de ${year}`}
                  className={`h-10 items-center justify-center rounded-lg ${active ? 'bg-primaryFill' : ''}`}
                  onPress={() => setSelected(date)}
                >
                  <Text
                    className={
                      active
                        ? 'font-semibold text-primaryForeground'
                        : disabled
                          ? 'text-muted opacity-50'
                          : ''
                    }
                  >
                    {day}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Button
            title="Confirmar fecha"
            disabled={!selected}
            onPress={() => {
              change(selected);
              close();
            }}
          />
        </>
      )}
    </BottomSheet>
  );
}

export function DateField({
  label,
  value,
  error,
  change,
}: {
  label: string;
  value: string;
  error?: string;
  change: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { colors } = useMagnateTheme();
  return (
    <>
      <PickerField
        label={label}
        value={value.split('-').reverse().join('/')}
        placeholder="DD/MM/AAAA"
        error={error}
        icon={<CalendarDays color={colors.foreground} size={19} />}
        open={() => setOpen(true)}
      />
      {open ? (
        <CalendarSheet label={label} value={value} close={() => setOpen(false)} change={change} />
      ) : null}
    </>
  );
}
