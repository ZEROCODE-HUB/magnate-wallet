import { Controller, useFormContext, useWatch, type FieldPathByValue } from 'react-hook-form';
import { useWindowDimensions, View, type TextInputProps } from 'react-native';
import { DateField } from '../../../shared/components/ui/DateField';
import { Field } from '../../../shared/components/ui/Field';
import { OptionField } from '../../../shared/components/ui/OptionSheet';
import { Text } from '../../../shared/components/ui/Text';
import { OnboardingHeading } from './OnboardingFrame';
import localidades from '../localidades-argentina.json';
import type { ValoresAltaFisica } from '../schemas/api-onboarding.schema';

type CampoTexto = FieldPathByValue<ValoresAltaFisica, string>;
const provincias = Object.keys(localidades);
const localidadesPorProvincia: Record<string, readonly string[]> = localidades;
const nacionalidades = [
  'Argentina',
  'Boliviana',
  'Brasileña',
  'Chilena',
  'Colombiana',
  'Ecuatoriana',
  'Española',
  'Mexicana',
  'Paraguaya',
  'Peruana',
  'Uruguaya',
  'Venezolana',
];
const estadosCiviles = [
  'Soltero/a',
  'Casado/a',
  'Divorciado/a',
  'Viudo/a',
  'Separado/a',
  'Unión convivencial',
];
const actividades = [
  'Administración',
  'Agricultura y ganadería',
  'Comercio',
  'Construcción',
  'Docencia',
  'Estudiante',
  'Industria',
  'Jubilado/a o pensionado/a',
  'Salud',
  'Servicios profesionales',
  'Tecnología',
  'Transporte',
];
const propositos = [
  'Cobros y gastos personales',
  'Cobrar ingresos laborales',
  'Cobrar por mi actividad',
  'Ahorrar',
  'Enviar y recibir transferencias',
];
const origenes = [
  'Sueldo',
  'Ingresos por actividad independiente',
  'Jubilación o pensión',
  'Ahorros',
  'Rentas o inversiones',
  'Ayuda familiar',
];

export function AltaTextField({
  name,
  ...props
}: TextInputProps & { name: CampoTexto; label: string; placeholder: string }) {
  const { control } = useFormContext<ValoresAltaFisica>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field
          {...props}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}

function AltaOptionField({
  name,
  onSelect,
  ...props
}: Omit<Parameters<typeof OptionField>[0], 'value' | 'change' | 'error'> & {
  name: CampoTexto;
  onSelect?: () => void;
}) {
  const { control } = useFormContext<ValoresAltaFisica>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <OptionField
          {...props}
          value={field.value}
          error={fieldState.error?.message}
          change={(value) => {
            if (value !== field.value) onSelect?.();
            field.onChange(value);
          }}
        />
      )}
    />
  );
}

export function PersonalFields() {
  const { control } = useFormContext<ValoresAltaFisica>();
  const { width, fontScale } = useWindowDimensions();
  return (
    <View className="gap-4">
      <OnboardingHeading
        title="Tus datos personales"
        detail="Completá tu información personal tal como figura en tu DNI."
      />
      <AltaTextField
        name="nombre"
        label="Nombre y apellido"
        placeholder="Ej. Ana Pérez"
        autoComplete="name"
        autoCapitalize="words"
        maxLength={200}
      />
      <View className={`gap-2 ${width >= 365 && fontScale <= 1.15 ? 'flex-row' : ''}`}>
        <View className="flex-1">
          <AltaTextField
            name="perfilFisica.dni"
            label="Número de DNI"
            placeholder="Ej. 12345678"
            keyboardType="number-pad"
            maxLength={8}
          />
        </View>
        <View className="flex-1">
          <Controller
            control={control}
            name="perfilFisica.fechaNacimiento"
            render={({ field, fieldState }) => (
              <DateField
                label="Fecha de nacimiento"
                value={field.value}
                change={field.onChange}
                error={fieldState.error?.message}
              />
            )}
          />
        </View>
      </View>
      <AltaTextField
        name="cuit"
        label="CUIT o CUIL"
        placeholder="Ej. 27-12345678-0"
        keyboardType="number-pad"
        maxLength={16}
      />
      <AltaOptionField
        name="perfilFisica.nacionalidad"
        label="Nacionalidad"
        placeholder="Elegí tu nacionalidad"
        options={nacionalidades}
        searchPlaceholder="Escribí una nacionalidad"
        allowCustom
      />
      <AltaOptionField
        name="perfilFisica.estadoCivil"
        label="Estado civil"
        placeholder="Elegí tu estado civil"
        options={estadosCiviles}
      />
    </View>
  );
}

export function AddressFields() {
  const { control, resetField } = useFormContext<ValoresAltaFisica>();
  const provincia = useWatch({ control, name: 'perfilFisica.domicilio.provincia' });
  return (
    <View className="gap-4">
      <OnboardingHeading title="Domicilio real" detail="Ingresá tu domicilio en Argentina." />
      <View className="flex-row gap-2">
        <View className="flex-[2]">
          <AltaTextField
            name="perfilFisica.domicilio.calle"
            label="Calle"
            placeholder="Ej. San Martín"
            autoComplete="street-address"
            maxLength={160}
          />
        </View>
        <View className="flex-1">
          <AltaTextField
            name="perfilFisica.domicilio.numero"
            label="Número"
            placeholder="Ej. 1250"
            maxLength={20}
          />
        </View>
      </View>
      <AltaOptionField
        name="perfilFisica.domicilio.provincia"
        label="Provincia"
        placeholder="Elegí una provincia"
        options={provincias}
        searchPlaceholder="Escribí una provincia"
        onSelect={() => resetField('perfilFisica.domicilio.localidad')}
      />
      <AltaOptionField
        name="perfilFisica.domicilio.localidad"
        label="Localidad"
        placeholder={provincia ? 'Elegí una localidad' : 'Primero elegí una provincia'}
        options={localidadesPorProvincia[provincia] ?? []}
        disabled={!provincia}
        searchPlaceholder="Escribí una localidad"
        allowCustom
      />
      <AltaTextField
        name="perfilFisica.domicilio.codigoPostal"
        label="Código postal"
        placeholder="Ej. C1000ABC"
        autoCapitalize="characters"
        autoComplete="postal-code"
        maxLength={8}
      />
    </View>
  );
}

function Amount({ name, label, example }: { name: CampoTexto; label: string; example: string }) {
  return (
    <View className="relative">
      <AltaTextField
        name={name}
        label={label}
        placeholder={example}
        keyboardType="decimal-pad"
        maxLength={22}
        className="pl-[68px]"
      />
      <View pointerEvents="none" className="absolute left-4 top-9 border-r border-border pr-3">
        <Text className="text-sm text-muted">ARS</Text>
      </View>
    </View>
  );
}

export function ActivityFields() {
  return (
    <View className="gap-4">
      <OnboardingHeading
        title="Cómo vas a usar tu cuenta"
        detail="Contanos sobre tu actividad y el movimiento estimado de tu cuenta."
      />
      <AltaOptionField
        name="perfilFisica.actividad"
        label="Actividad laboral o profesional"
        placeholder="Buscá una actividad"
        options={actividades}
        searchPlaceholder="Escribí una actividad"
        allowCustom
      />
      <AltaOptionField
        name="perfilFisica.propositoCuenta"
        label="Propósito de la cuenta"
        placeholder="Elegí un propósito"
        options={propositos}
        searchPlaceholder="Buscá o escribí un propósito"
        allowCustom
      />
      <AltaOptionField
        name="perfilFisica.origenFondos"
        label="Origen de los fondos"
        placeholder="Elegí el origen"
        options={origenes}
        searchPlaceholder="Buscá o escribí un origen"
        allowCustom
      />
      <Amount
        name="perfilFisica.volumenMensualCobros"
        label="Cobros mensuales estimados"
        example="Ej. 150.000"
      />
      <Amount
        name="perfilFisica.volumenMensualPagos"
        label="Pagos mensuales estimados"
        example="Ej. 90.000"
      />
    </View>
  );
}
