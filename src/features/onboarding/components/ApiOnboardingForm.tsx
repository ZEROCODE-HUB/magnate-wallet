import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import type { z } from 'zod';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { Field } from '../../../shared/components/ui/Field';
import { formularioEmpresaSchema, type DatosAlta } from '../schemas/api-onboarding.schema';
import { OnboardingFrame, OnboardingHeading } from './OnboardingFrame';

type Valores = z.infer<typeof formularioEmpresaSchema>;
const campos: Array<TextInputProps & { name: keyof Valores; label: string }> = [
  { name: 'nombre', label: 'Razón social', placeholder: 'Ej. Empresa Demo S.A.' },
  {
    name: 'cuit',
    label: 'CUIT de la empresa',
    placeholder: 'Ej. 30-12345678-0',
    keyboardType: 'number-pad',
    maxLength: 16,
  },
  {
    name: 'email',
    label: 'Correo electrónico',
    placeholder: 'empresa@correo.example',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
  },
  { name: 'representanteNombre', label: 'Nombre del representante', placeholder: 'Ej. Ana Pérez' },
  {
    name: 'representanteCuit',
    label: 'CUIT o CUIL del representante',
    placeholder: 'Ej. 27-12345678-0',
    keyboardType: 'number-pad',
    maxLength: 16,
  },
];

export function OnboardingCompanyForm({
  enviar,
  ocupado,
  error,
  volver,
}: {
  enviar: (datos: DatosAlta) => void;
  ocupado: boolean;
  error?: string;
  volver: () => void;
}) {
  const { control, handleSubmit } = useForm<Valores>({
    resolver: zodResolver(formularioEmpresaSchema),
    defaultValues: {
      nombre: '',
      email: '',
      cuit: '',
      representanteNombre: '',
      representanteCuit: '',
    },
  });
  const submit = handleSubmit(({ nombre, email, cuit, representanteNombre, representanteCuit }) =>
    enviar({
      tipoPersona: 'juridica',
      nombre,
      email,
      cuit,
      representante: { nombre: representanteNombre, cuit: representanteCuit },
    }),
  );
  return (
    <OnboardingFrame
      onBack={volver}
      footer={<Button title="Comenzar alta" loading={ocupado} onPress={submit} />}
    >
      <OnboardingHeading title="Datos de la empresa" />
      {campos.map(({ name, ...props }) => (
        <Controller
          key={name}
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
      ))}
      {error ? <ErrorNotice message={error} /> : null}
    </OnboardingFrame>
  );
}
