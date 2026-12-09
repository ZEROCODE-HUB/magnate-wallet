import { ChevronDown, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMagnateTheme } from '../../theme';
import { Field } from './Field';
import { Text } from './Text';

export function BottomSheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const { colors } = useMagnateTheme();
  return (
    <Modal visible transparent animationType="slide" onRequestClose={close}>
      <SafeAreaView edges={['top', 'bottom']} className="flex-1 justify-end bg-black/60">
        <Pressable className="flex-1" onPress={close} accessible={false} />
        <View
          accessibilityViewIsModal
          className="max-h-[90%] gap-3 rounded-t-3xl border border-border bg-card px-5 pb-4 pt-3"
        >
          <View className="h-1 w-10 self-center rounded-full bg-muted" />
          <View className="flex-row items-center justify-between gap-2">
            <Text accessibilityRole="header" className="flex-1 text-xl font-bold">
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar"
              className="h-12 w-12 items-center justify-center"
              onPress={close}
            >
              <X color={colors.foreground} size={22} />
            </Pressable>
          </View>
          {children}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

export function PickerField({
  label,
  value,
  placeholder,
  icon,
  open,
  disabled,
  error,
}: {
  label: string;
  value: string;
  placeholder: string;
  icon?: ReactNode;
  open: () => void;
  disabled?: boolean;
  error?: string;
}) {
  const { colors } = useMagnateTheme();
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold">{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value || placeholder}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={open}
        className={`min-h-12 flex-row items-center gap-2 rounded-xl border bg-card px-4 py-2 ${error ? 'border-danger' : 'border-border'} ${disabled ? 'opacity-60' : ''}`}
      >
        <Text className={`flex-1 text-base ${value ? 'text-foreground' : 'text-muted'}`}>
          {value || placeholder}
        </Text>
        {icon ?? <ChevronDown color={colors.muted} size={18} />}
      </Pressable>
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const normalizar = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export function OptionField({
  options,
  change,
  searchPlaceholder,
  allowCustom = false,
  ...field
}: Omit<Parameters<typeof PickerField>[0], 'open' | 'icon'> & {
  options: readonly string[];
  change: (value: string) => void;
  searchPlaceholder?: string;
  allowCustom?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { colors } = useMagnateTheme();
  const query = normalizar(search.trim());
  const items = options
    .filter((option) => !query || normalizar(option).includes(query))
    .map((value) => ({ value, label: value }));
  if (allowCustom && query.length >= 2 && !options.some((o) => normalizar(o) === query))
    items.push({ value: search.trim(), label: `Usar «${search.trim()}»` });
  return (
    <>
      <PickerField
        {...field}
        open={() => {
          setSearch('');
          setOpen(true);
        }}
      />
      {open ? (
        <BottomSheet title={field.placeholder} close={() => setOpen(false)}>
          {searchPlaceholder ? (
            <Field
              label="Buscar"
              value={search}
              placeholder={searchPlaceholder}
              onChangeText={setSearch}
              maxLength={100}
            />
          ) : null}
          <FlatList
            style={{ flexGrow: 0 }}
            keyboardShouldPersistTaps="handled"
            data={items}
            keyExtractor={(item) => item.value}
            ListEmptyComponent={<Text className="py-4 text-muted">Sin resultados.</Text>}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: field.value === item.value }}
                className="min-h-12 flex-row items-center justify-between gap-2 border-b border-border px-2 py-3"
                onPress={() => {
                  change(item.value);
                  setOpen(false);
                }}
              >
                <Text
                  className={
                    field.value === item.value ? 'flex-1 font-semibold text-primary' : 'flex-1'
                  }
                >
                  {item.label}
                </Text>
                {field.value === item.value ? (
                  <Text style={{ color: colors.primary }}>✓</Text>
                ) : null}
              </Pressable>
            )}
          />
        </BottomSheet>
      ) : null}
    </>
  );
}
