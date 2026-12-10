import { Check, Eye, EyeOff } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { errorMessage } from '../../../shared/services/service-error';
import { useMagnateTheme } from '../../../shared/theme';
import { errorContrasena, minimoContrasena } from '../schemas/onboarding-password';
import { OnboardingFrame } from './OnboardingFrame';

function PasswordField({
  label,
  placeholder,
  value,
  onChangeText,
  editable,
  onBlur,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (value: string) => void;
  editable: boolean;
  onBlur?: () => void;
}) {
  const { colors, mode } = useMagnateTheme();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <View className="gap-2">
      <Text className="text-lg font-semibold">{label}</Text>
      <View
        className="min-h-[52px] flex-row items-center rounded-xl border-2"
        style={{
          borderColor: focused ? colors.accent : mode === 'dark' ? '#587387' : colors.border,
        }}
      >
        <TextInput
          accessibilityLabel={label}
          className="min-h-[48px] flex-1 px-4 py-2.5 font-sans text-base text-foreground"
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={!visible}
          keyboardAppearance={mode}
          selectionColor={colors.primary}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="new-password"
          editable={editable}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visible ? 'Ocultar' : 'Mostrar'} ${label.toLowerCase()}`}
          className="min-h-12 min-w-12 items-center justify-center"
          disabled={!editable}
          onPress={() => setVisible(!visible)}
        >
          <Icon size={24} color={colors.foreground} />
        </Pressable>
      </View>
    </View>
  );
}

function PasswordFeedback({
  children,
  valid,
  invalid,
}: {
  children: string;
  valid?: boolean;
  invalid?: boolean;
}) {
  const { colors, mode } = useMagnateTheme();
  const secondary = mode === 'dark' ? '#BDDAF0' : colors.muted;
  return (
    <View className="flex-row items-center gap-2">
      {valid ? (
        <View
          className="h-6 w-6 items-center justify-center rounded-full"
          style={{ backgroundColor: mode === 'dark' ? '#4CE4BC' : colors.success }}
        >
          <Check size={16} strokeWidth={2.5} color="#102A35" />
        </View>
      ) : null}
      <Text
        accessibilityLiveRegion="polite"
        className="flex-shrink text-base"
        style={{ color: invalid ? colors.danger : secondary }}
      >
        {children}
      </Text>
    </View>
  );
}

export function OnboardingPassword({
  volver,
  guardar,
}: {
  volver: () => void;
  guardar: (nueva: string) => Promise<void>;
}) {
  const { colors, mode } = useMagnateTheme();
  const [nueva, setNueva] = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [confirmacionTocada, setConfirmacionTocada] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string>();
  const enCurso = useRef(false);
  const regla = errorContrasena(nueva);
  const coinciden = confirmacion.length > 0 && nueva === confirmacion;
  const mostrarDiferencia = confirmacionTocada && confirmacion.length > 0 && !coinciden;
  const puedeGuardar = !regla && coinciden;

  async function confirmar() {
    if (!puedeGuardar || enCurso.current) return;
    enCurso.current = true;
    setGuardando(true);
    setError(undefined);
    Keyboard.dismiss();
    try {
      await guardar(nueva);
    } catch (err) {
      setError(errorMessage(err, 'No pudimos guardar tu contraseña. Intentá nuevamente.'));
    } finally {
      enCurso.current = false;
      setGuardando(false);
    }
  }

  return (
    <OnboardingFrame
      step={7}
      onBack={() => {
        if (!enCurso.current) volver();
      }}
      footer={
        <Button
          title="Guardar contraseña"
          className="min-h-[52px]"
          disabled={!puedeGuardar}
          loading={guardando}
          onPress={() => void confirmar()}
        />
      }
    >
      <Card className="flex-grow gap-7 rounded-2xl px-4 py-5">
        <View className="gap-2">
          <Text accessibilityRole="header" className="text-[28px] font-bold leading-9">
            Creá tu contraseña
          </Text>
          <Text className="text-lg" style={{ color: mode === 'dark' ? '#BDDAF0' : colors.muted }}>
            Usala para ingresar a tu cuenta.
          </Text>
        </View>
        <View className="gap-2">
          <PasswordField
            label="Contraseña"
            placeholder="Ingresá tu contraseña"
            editable={!guardando}
            value={nueva}
            onChangeText={(valor) => {
              setNueva(valor);
              setError(undefined);
            }}
          />
          <PasswordFeedback valid={nueva.length >= minimoContrasena}>
            {nueva.length > 0 && nueva.length < minimoContrasena
              ? `Al menos ${minimoContrasena} caracteres (${nueva.length}/${minimoContrasena})`
              : `Al menos ${minimoContrasena} caracteres`}
          </PasswordFeedback>
          <PasswordFeedback valid={/\p{L}/u.test(nueva)}>
            Debe contener al menos una letra
          </PasswordFeedback>
          {regla &&
          nueva.length >= minimoContrasena &&
          regla !== 'Debe contener al menos una letra' ? (
            <PasswordFeedback invalid>{regla}</PasswordFeedback>
          ) : null}
        </View>
        <View className="gap-2">
          <PasswordField
            label="Confirmá tu contraseña"
            placeholder="Repetí tu contraseña"
            editable={!guardando}
            value={confirmacion}
            onChangeText={(valor) => {
              setConfirmacion(valor);
              setError(undefined);
            }}
            onBlur={() => setConfirmacionTocada(true)}
          />
          {coinciden || mostrarDiferencia ? (
            <PasswordFeedback valid={coinciden} invalid={mostrarDiferencia}>
              {coinciden ? 'Las contraseñas coinciden' : 'Las contraseñas no coinciden'}
            </PasswordFeedback>
          ) : null}
        </View>
        {error ? <ErrorNotice message={error} /> : null}
      </Card>
    </OnboardingFrame>
  );
}
