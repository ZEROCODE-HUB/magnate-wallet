import { ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { Field } from '../../../shared/components/ui/Field';
import { BottomSheet } from '../../../shared/components/ui/OptionSheet';
import { Text } from '../../../shared/components/ui/Text';
import { useMagnateTheme } from '../../../shared/theme';

const prefijos = [
  ['AR', '+54', 'Argentina'],
  ['BO', '+591', 'Bolivia'],
  ['BR', '+55', 'Brasil'],
  ['CL', '+56', 'Chile'],
  ['CO', '+57', 'Colombia'],
  ['EC', '+593', 'Ecuador'],
  ['ES', '+34', 'España'],
  ['MX', '+52', 'México'],
  ['PY', '+595', 'Paraguay'],
  ['PE', '+51', 'Perú'],
  ['UY', '+598', 'Uruguay'],
  ['VE', '+58', 'Venezuela'],
] as const;
export type Prefijo = (typeof prefijos)[number];
export const prefijoArgentina = prefijos[0];

export function PhoneField({
  prefix,
  phone,
  setPrefix,
  setPhone,
  error,
}: {
  prefix: Prefijo;
  phone: string;
  setPrefix: (prefix: Prefijo) => void;
  setPhone: (phone: string) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const { colors, mode } = useMagnateTheme();
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold">Teléfono móvil</Text>
      <View
        className={`min-h-12 flex-row rounded-xl border bg-card ${error ? 'border-danger' : 'border-border'}`}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Prefijo, ${prefix[2]} ${prefix[1]}`}
          className="flex-row items-center gap-2 border-r border-border px-3"
          onPress={() => setOpen(true)}
        >
          <Text className="font-semibold">
            {prefix[0]} {prefix[1]}
          </Text>
          <ChevronDown size={16} color={colors.muted} />
        </Pressable>
        <TextInput
          accessibilityLabel="Teléfono móvil"
          keyboardType="phone-pad"
          autoComplete="tel-national"
          keyboardAppearance={mode}
          placeholderTextColor={colors.placeholder}
          placeholder={prefix[0] === 'AR' ? '9 11 2345 6789' : 'Número con código de área'}
          value={phone}
          onChangeText={(value) => setPhone(value.replace(/[^0-9 ()-]/g, ''))}
          maxLength={20}
          className="min-h-12 flex-1 px-3 text-base text-foreground"
        />
      </View>
      {error ? (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {error}
        </Text>
      ) : null}
      {open ? (
        <BottomSheet title="Elegí el prefijo" close={() => setOpen(false)}>
          <PrefixChoices
            prefix={prefix}
            select={(value) => {
              setPrefix(value);
              setOpen(false);
            }}
          />
        </BottomSheet>
      ) : null}
    </View>
  );
}

function PrefixChoices({ prefix, select }: { prefix: Prefijo; select: (p: Prefijo) => void }) {
  return (
    <ScrollView style={{ maxHeight: 320 }} keyboardShouldPersistTaps="handled">
      {prefijos.map((option) => (
        <Pressable
          key={option[0]}
          accessibilityRole="radio"
          accessibilityState={{ selected: prefix[0] === option[0] }}
          className="min-h-12 flex-row items-center justify-between gap-3 border-b border-border px-2 py-3"
          onPress={() => select(option)}
        >
          <Text className={prefix[0] === option[0] ? 'text-primary' : ''}>{option[2]}</Text>
          <Text className="text-muted">{option[1]}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

export function EmailField(props: {
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
}) {
  return (
    <Field
      label="Correo electrónico"
      placeholder="nombre@correo.example"
      keyboardType="email-address"
      autoComplete="email"
      autoCapitalize="none"
      autoCorrect={false}
      maxLength={254}
      {...props}
    />
  );
}

export function DemoCode({
  channel,
  destination,
  value,
  change,
  edit,
  reenviar,
}: {
  channel: 'correo' | 'celular';
  destination: string;
  value: string;
  change: (value: string) => void;
  edit: () => void;
  reenviar: () => Promise<boolean>;
}) {
  const { mode } = useMagnateTheme();
  const [focused, setFocused] = useState(false);
  const [resent, setResent] = useState(false);
  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text accessibilityRole="header" className="text-2xl font-bold">
          Verificá tu {channel}
        </Text>
        <Text className="leading-6 text-muted">
          {channel === 'correo'
            ? `Código de prueba para ${destination}.`
            : `Código SMS de prueba para el número terminado en ${destination}.`}
        </Text>
        <Text className="text-sm text-muted">Ingresá cualquier combinación de seis dígitos.</Text>
      </View>
      <View className="relative">
        <View
          className="flex-row gap-1.5"
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <View
              key={index}
              className={`min-h-12 flex-1 items-center justify-center rounded-xl border bg-card ${focused && index === value.length ? 'border-primary' : 'border-border'}`}
            >
              <Text className={`font-semibold ${value[index] ? 'text-foreground' : 'text-muted'}`}>
                {value[index] ?? '–'}
              </Text>
            </View>
          ))}
        </View>
        <TextInput
          accessibilityLabel={`Código de ${channel} de seis dígitos`}
          keyboardType="number-pad"
          keyboardAppearance={mode}
          caretHidden
          autoCorrect={false}
          value={value}
          onChangeText={(text) => change(text.replace(/\D/g, '').slice(0, 6))}
          autoComplete={channel === 'celular' ? 'sms-otp' : 'one-time-code'}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className="absolute inset-0"
          style={{ opacity: 0 }}
          selectionColor="transparent"
        />
      </View>
      <View className="items-center">
        <Pressable
          accessibilityRole="button"
          className="min-h-12 justify-center px-3"
          onPress={() => {
            void reenviar().then((aceptado) => {
              if (!aceptado) return;
              change('');
              setResent(true);
            });
          }}
        >
          <Text className="font-semibold text-primary underline">Reenviar código</Text>
        </Pressable>
        {resent ? (
          <Text accessibilityLiveRegion="polite" className="text-sm text-muted">
            Ingresá un código de prueba nuevo.
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          className="min-h-12 justify-center px-3"
          onPress={edit}
        >
          <Text className="font-semibold text-primary underline">
            {channel === 'correo' ? 'Cambiar correo' : 'Cambiar número'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
