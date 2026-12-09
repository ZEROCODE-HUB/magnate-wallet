import { ArrowRight, Check } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, ScrollView, View } from 'react-native';
import { Controller, useFormContext } from 'react-hook-form';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { BottomSheet } from '../../../shared/components/ui/OptionSheet';
import { Text } from '../../../shared/components/ui/Text';
import { useMagnateTheme } from '../../../shared/theme';
import type { ValoresAltaFisica } from '../schemas/api-onboarding.schema';
import type { ConsentimientosAlta } from '../schemas/persona-fisica.schema';
import { OnboardingHeading } from './OnboardingFrame';

const preguntas = [
  ['declaraPep', '¿Sos una persona expuesta políticamente (PEP)?'],
  ['declaraSujetoObligado', '¿Sos sujeto obligado ante la UIF?'],
  ['declaraFondosTerceros', '¿Vas a operar con fondos de terceros?'],
] as const;

function Checkbox({
  label,
  checked,
  change,
  children,
}: {
  label: string;
  checked: boolean;
  change: (checked: boolean) => void;
  children: ReactNode;
}) {
  const { colors } = useMagnateTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      className="min-h-12 flex-row items-start gap-3 py-2"
      onPress={() => change(!checked)}
    >
      <View
        className={`mt-0.5 h-6 w-6 items-center justify-center rounded border ${checked ? 'border-primaryFill bg-primaryFill' : 'border-muted'}`}
      >
        {checked ? <Check size={17} color={colors.primaryForeground} /> : null}
      </View>
      <View className="flex-1">{children}</View>
    </Pressable>
  );
}

export function DeclarationFields() {
  const { control } = useFormContext<ValoresAltaFisica>();
  const [pep, setPep] = useState(false);
  const [linkError, setLinkError] = useState(false);
  return (
    <View className="gap-4">
      <OnboardingHeading title="Declaraciones de cumplimiento" />
      {preguntas.map(([name, label]) => (
        <Controller
          key={name}
          control={control}
          name={`perfilFisica.${name}`}
          render={({ field, fieldState }) => (
            <View className="gap-2">
              <Text className="font-semibold">{label}</Text>
              {name === 'declaraPep' ? (
                <Pressable
                  onPress={() => {
                    setLinkError(false);
                    setPep(true);
                  }}
                  className="min-h-9 justify-center"
                  accessibilityRole="button"
                >
                  <Text className="text-primary underline">Ver quiénes se consideran PEP</Text>
                </Pressable>
              ) : null}
              <View className="flex-row gap-2">
                {(['si', 'no'] as const).map((answer) => (
                  <Button
                    key={answer}
                    title={answer === 'si' ? 'Sí' : 'No'}
                    className="flex-1"
                    accessibilityRole="radio"
                    accessibilityLabel={`${label} ${answer === 'si' ? 'Sí' : 'No'}`}
                    accessibilityState={{ selected: field.value === answer }}
                    variant={field.value === answer ? 'primary' : 'secondary'}
                    onPress={() => field.onChange(answer)}
                  />
                ))}
              </View>
              {fieldState.error ? (
                <Text accessibilityRole="alert" className="text-sm text-danger">
                  {fieldState.error.message}
                </Text>
              ) : null}
              {name === 'declaraSujetoObligado' && field.value === 'si' ? (
                <Text className="text-sm text-muted">
                  Te vamos a pedir la constancia de inscripción UIF.
                </Text>
              ) : null}
            </View>
          )}
        />
      ))}
      <Controller
        control={control}
        name="perfilFisica.declaraNoInclusionTerrorismo"
        render={({ field }) => (
          <Checkbox
            label="Declaro no estar incluido en listas de terrorismo."
            checked={field.value}
            change={field.onChange}
          >
            <Text>Declaro no estar incluido en listas de terrorismo.</Text>
          </Checkbox>
        )}
      />
      {pep ? (
        <BottomSheet title="Personas expuestas políticamente" close={() => setPep(false)}>
          <Text className="leading-6 text-muted">
            Consultá la nómina oficial antes de responder la declaración.
          </Text>
          {linkError ? <ErrorNotice message="No pudimos abrir la página de la UIF." /> : null}
          <Button
            title="Abrir la nómina de la UIF"
            onPress={() =>
              void Linking.openURL(
                'https://www.argentina.gob.ar/uif/personas-expuestas-politicamente',
              ).catch(() => setLinkError(true))
            }
          />
        </BottomSheet>
      ) : null}
    </View>
  );
}

const documentos = [
  ['terminos', 'Términos y Condiciones'],
  ['privacidad', 'Política de Privacidad'],
] as const;

export function TermsFields({
  terms,
  retry,
  error,
  loading,
}: {
  terms?: ConsentimientosAlta;
  retry: () => void;
  error?: string;
  loading: boolean;
}) {
  const { control } = useFormContext<ValoresAltaFisica>();
  const { colors } = useMagnateTheme();
  const [doc, setDoc] = useState<(typeof documentos)[number] | null>(null);
  return (
    <View className="gap-4">
      <OnboardingHeading title="Términos y privacidad" />
      {loading ? (
        <Text accessibilityLiveRegion="polite" className="text-muted">
          Cargando los textos de prueba…
        </Text>
      ) : null}
      {error ? (
        <>
          <ErrorNotice message={error} />
          <Button title="Reintentar" variant="secondary" onPress={retry} />
        </>
      ) : null}
      {terms ? (
        <>
          {documentos.map((item) => (
            <Pressable
              key={item[0]}
              accessibilityRole="button"
              onPress={() => setDoc(item)}
              className="min-h-12 flex-row items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3"
            >
              <Text className="flex-1 font-semibold text-primary">{item[1]}</Text>
              <ArrowRight size={20} color={colors.primary} />
            </Pressable>
          ))}
          <Text className="leading-6 text-muted">{terms.textos.aviso}</Text>
          <Controller
            control={control}
            name="perfilFisica.versionConsentimientos"
            render={({ field, fieldState }) => (
              <>
                <Checkbox
                  label="Acepto los Términos y Condiciones y confirmo que leí la Política de Privacidad."
                  checked={field.value === terms.version}
                  change={(accept) => field.onChange(accept ? terms.version : '')}
                >
                  <Text className="leading-6">
                    Acepto los <Text className="text-primary">Términos y Condiciones</Text> y
                    confirmo que leí la <Text className="text-primary">Política de Privacidad</Text>
                    .
                  </Text>
                </Checkbox>
                {fieldState.error ? (
                  <Text accessibilityRole="alert" className="text-sm text-danger">
                    {fieldState.error.message}
                  </Text>
                ) : null}
              </>
            )}
          />
          {doc ? (
            <BottomSheet title={doc[1]} close={() => setDoc(null)}>
              <ScrollView style={{ maxHeight: 360 }}>
                <Text className="leading-6 text-muted">{terms.textos[doc[0]]}</Text>
              </ScrollView>
              <Button title="Cerrar" variant="secondary" onPress={() => setDoc(null)} />
            </BottomSheet>
          ) : null}
        </>
      ) : null}
    </View>
  );
}
