import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { FormProvider, useForm, type FieldPath } from 'react-hook-form';
import { Keyboard } from 'react-native';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { errorMessage } from '../../../shared/services/service-error';
import type { PasoDemoAlta, ResultadoDemoAlta } from '../services/api-onboarding.service';
import {
  formularioFisicaSchema,
  type DatosAlta,
  type ValoresAltaFisica,
} from '../schemas/api-onboarding.schema';
import { perfilFisicaInicial, prepararPerfilFisica } from '../schemas/persona-fisica.schema';
import { onboardingService } from '../services/onboarding.service';
import {
  DemoCode,
  EmailField,
  PhoneField,
  prefijoArgentina,
  type Prefijo,
} from './OnboardingContact';
import { ActivityFields, AddressFields, PersonalFields } from './OnboardingDataFields';
import { DeclarationFields, TermsFields } from './OnboardingDeclarations';
import { OnboardingFrame, OnboardingHeading } from './OnboardingFrame';

const pantallas = [
  'contacto',
  'correo',
  'celular',
  'persona',
  'domicilio',
  'actividad',
  'declaraciones',
  'terminos',
] as const;
const campos: Record<(typeof pantallas)[number], readonly FieldPath<ValoresAltaFisica>[]> = {
  contacto: ['email', 'perfilFisica.telefono'],
  correo: [],
  celular: [],
  persona: [
    'nombre',
    'cuit',
    'perfilFisica.dni',
    'perfilFisica.fechaNacimiento',
    'perfilFisica.nacionalidad',
    'perfilFisica.estadoCivil',
  ],
  domicilio: [
    'perfilFisica.domicilio.calle',
    'perfilFisica.domicilio.numero',
    'perfilFisica.domicilio.provincia',
    'perfilFisica.domicilio.localidad',
    'perfilFisica.domicilio.codigoPostal',
  ],
  actividad: [
    'perfilFisica.actividad',
    'perfilFisica.propositoCuenta',
    'perfilFisica.origenFondos',
    'perfilFisica.volumenMensualCobros',
    'perfilFisica.volumenMensualPagos',
  ],
  declaraciones: [
    'perfilFisica.declaraPep',
    'perfilFisica.declaraSujetoObligado',
    'perfilFisica.declaraFondosTerceros',
    'perfilFisica.declaraNoInclusionTerrorismo',
  ],
  terminos: ['perfilFisica.versionConsentimientos'],
};
const etapas = [1, 1, 1, 2, 2, 3, 3, 4];
const titulos = ['Enviar código', 'Verificar correo', 'Verificar celular'];

export function OnboardingPersonalFlow({
  back,
  submit,
  busy,
  error,
}: {
  back: () => void;
  submit: (data: DatosAlta) => void;
  busy: boolean;
  error?: string;
}) {
  const [index, setIndex] = useState(0);
  const [prefix, setPrefix] = useState<Prefijo>(prefijoArgentina);
  const [phone, setPhone] = useState('');
  const [codigo, setCodigo] = useState('');
  const [registrando, setRegistrando] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState<string>();
  const registrandoRef = useRef(false);
  const form = useForm<ValoresAltaFisica>({
    resolver: zodResolver(formularioFisicaSchema),
    defaultValues: { nombre: '', email: '', cuit: '', perfilFisica: perfilFisicaInicial },
  });
  const pantalla = pantallas[index];
  const terms = useQuery({
    queryKey: ['onboarding', 'consentimientos'],
    queryFn: onboardingService.consentimientos,
    enabled: pantalla === 'terminos',
    retry: false,
  });
  const values = form.watch(campos[pantalla]);
  const correo = form.watch('email');
  const verificacion = pantalla === 'correo' || pantalla === 'celular';
  const aceptado =
    pantalla !== 'terminos' ||
    (Boolean(terms.data) &&
      form.getValues('perfilFisica.versionConsentimientos') === terms.data?.version);
  const faltanCampos = values.some((value) => (typeof value === 'string' ? !value.trim() : !value));
  const disabled = verificacion
    ? codigo.length !== 6
    : faltanCampos || !aceptado || (pantalla === 'contacto' && phone.replace(/\D/g, '').length < 7);

  const ir = useCallback((step: number) => {
    Keyboard.dismiss();
    setCodigo('');
    setIndex(step);
  }, []);
  const volver = useCallback(() => {
    if (busy || registrandoRef.current) return;
    if (index === 0) back();
    else ir(index - 1);
  }, [back, busy, index, ir]);
  function actualizarTelefono(option: Prefijo, value: string) {
    setPrefix(option);
    setPhone(value);
    form.setValue('perfilFisica.telefono', value.trim() ? `${option[1]} ${value}` : '', {
      shouldValidate: Boolean(form.formState.errors.perfilFisica?.telefono),
    });
  }

  async function registrar(paso: PasoDemoAlta, resultado: ResultadoDemoAlta) {
    if (registrandoRef.current) return false;
    registrandoRef.current = true;
    setRegistrando(true);
    setErrorRegistro(undefined);
    try {
      await onboardingService.registrarPaso(paso, resultado);
      return true;
    } catch (e) {
      setErrorRegistro(errorMessage(e, 'No pudimos registrar el paso. Intentá nuevamente.'));
      return false;
    } finally {
      registrandoRef.current = false;
      setRegistrando(false);
    }
  }

  async function continuar() {
    if (busy || disabled || registrandoRef.current) return;
    if (pantalla === 'terminos') {
      await form.handleSubmit(
        (data) => {
          Keyboard.dismiss();
          submit({
            ...data,
            tipoPersona: 'fisica',
            perfilFisica: prepararPerfilFisica(data.perfilFisica),
          });
        },
        () => registrar('consentimiento', 'fallido'),
      )();
      return;
    }
    const valido = verificacion || (await form.trigger(campos[pantalla]));
    if ((await registrar(pantalla, valido ? 'completado' : 'fallido')) && valido) ir(index + 1);
  }

  const correoError = form.formState.errors.email?.message;
  const telefonoError = form.formState.errors.perfilFisica?.telefono?.message;
  const vista = {
    contacto: (
      <>
        <OnboardingHeading
          title="Confirmá tu contacto"
          detail="Ingresá tu correo y número de celular."
        />
        <EmailField
          value={correo}
          onChangeText={(value) =>
            form.setValue('email', value, { shouldValidate: Boolean(correoError) })
          }
          error={correoError}
        />
        <PhoneField
          prefix={prefix}
          phone={phone}
          setPrefix={(value) => actualizarTelefono(value, phone)}
          setPhone={(value) => actualizarTelefono(prefix, value)}
          error={telefonoError}
        />
      </>
    ),
    correo: (
      <DemoCode
        key="correo"
        channel="correo"
        destination={correo.trim().replace(/^(.).*?(@.*)$/, '$1•••$2')}
        value={codigo}
        change={setCodigo}
        edit={() => {
          if (!registrandoRef.current) ir(0);
        }}
        reenviar={() => registrar('correo', 'solicitado')}
      />
    ),
    celular: (
      <DemoCode
        key="celular"
        channel="celular"
        destination={phone.replace(/\D/g, '').slice(-4)}
        value={codigo}
        change={setCodigo}
        edit={() => {
          if (!registrandoRef.current) ir(0);
        }}
        reenviar={() => registrar('celular', 'solicitado')}
      />
    ),
    persona: <PersonalFields />,
    domicilio: <AddressFields />,
    actividad: <ActivityFields />,
    declaraciones: <DeclarationFields />,
    terminos: (
      <TermsFields
        terms={terms.data}
        loading={terms.isFetching}
        error={terms.error?.message}
        retry={() => void terms.refetch()}
      />
    ),
  }[pantalla];

  return (
    <FormProvider {...form}>
      <OnboardingFrame
        key={pantalla}
        step={etapas[index]}
        onBack={volver}
        footer={
          <Button
            title={titulos[index] ?? 'Continuar'}
            disabled={disabled}
            loading={busy || registrando}
            onPress={() => void continuar()}
          />
        }
      >
        {vista}
        {errorRegistro ? <ErrorNotice message={errorRegistro} /> : null}
        {pantalla === 'terminos' && error ? <ErrorNotice message={error} /> : null}
      </OnboardingFrame>
    </FormProvider>
  );
}
