import { useAppDialog } from '../../../shared/components/ui/AppDialog';
import { ChevronRight, Circle, CircleDot, Store, User } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { LoadingState } from '../../../shared/components/feedback/LoadingState';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { Text } from '../../../shared/components/ui/Text';
import { useRootNavigation } from '../../../navigation/useRootNavigation';
import { mockOnboarding } from '../../../mocks/services/onboarding';
import { dataSource } from '../../../shared/config/env';
import { services } from '../../../shared/services/services';
import { errorMessage } from '../../../shared/services/service-error';
import { useMagnateTheme } from '../../../shared/theme';
import { useSessionStore } from '../../../stores/session.store';
import { OnboardingCompanyForm } from '../components/ApiOnboardingForm';
import { OnboardingStatus, onboardingStatusTitle } from '../components/ApiOnboardingStatus';
import { OnboardingFrame, OnboardingHeading } from '../components/OnboardingFrame';
import { OnboardingPassword } from '../components/OnboardingPassword';
import { OnboardingPersonalFlow } from '../components/OnboardingPersonalFlow';
import { useOnboardingFlow } from '../hooks/useOnboardingFlow';
import { onboardingService } from '../services/onboarding.service';
import type { DatosAlta, EstadoAlta } from '../schemas/api-onboarding.schema';

type Vista = 'entrada' | 'formulario' | 'retomar' | 'estado';
const tipos = [
  {
    tipo: 'fisica',
    titulo: 'Persona física',
    detalle: 'Para vos, como persona individual.',
    icon: User,
  },
  {
    tipo: 'juridica',
    titulo: 'Persona jurídica',
    detalle: 'Para empresas, comercios u organizaciones.',
    icon: Store,
  },
] as const;

function Retomar({
  alta,
  back,
  consult,
  forget,
  busy,
  error,
}: {
  alta?: EstadoAlta | null;
  back: () => void;
  consult: () => void;
  forget: () => void;
  busy: boolean;
  error?: string;
}) {
  const { colors } = useMagnateTheme();
  const tipo = tipos.find((item) => item.tipo === alta?.tipoPersona);
  return (
    <OnboardingFrame
      onBack={back}
      footer={
        alta ? (
          <>
            <Button title="Consultar estado" loading={busy} onPress={consult} />
            <Button
              title="Olvidar solicitud en este dispositivo"
              variant="ghost"
              disabled={busy}
              onPress={forget}
            />
          </>
        ) : (
          <Button title="Volver al inicio del alta" onPress={back} />
        )
      }
    >
      <OnboardingHeading
        title="Retomá tu solicitud"
        detail={
          alta
            ? 'Consultá el alta guardada en este dispositivo.'
            : 'No encontramos una solicitud guardada en este dispositivo.'
        }
      />
      {alta && tipo ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Consultar solicitud de ${tipo.titulo.toLowerCase()}`}
          className="min-h-16 flex-row items-center gap-3 rounded-2xl border border-border bg-card px-4 py-4"
          disabled={busy}
          onPress={consult}
        >
          <tipo.icon color={colors.primary} size={25} />
          <View className="flex-1 gap-1">
            <Text className="font-semibold">{tipo.titulo}</Text>
            <Text className="text-sm text-muted">{onboardingStatusTitle(alta)}</Text>
          </View>
          <ChevronRight size={20} color={colors.foreground} />
        </Pressable>
      ) : null}
      {error ? <ErrorNotice message={error} /> : null}
    </OnboardingFrame>
  );
}

export function OnboardingPage() {
  const showDialog = useAppDialog();
  const { solicitud, accion, guardarContrasena } = useOnboardingFlow();
  const navigation = useRootNavigation();
  const { colors } = useMagnateTheme();
  const signIn = useSessionStore((state) => state.signIn);
  const [vista, setVista] = useState<Vista>('entrada');
  const [tipo, setTipo] = useState<DatosAlta['tipoPersona']>('fisica');
  const [entrando, setEntrando] = useState(false);
  const [preparando, setPreparando] = useState(false);
  const [errorIngreso, setErrorIngreso] = useState<string>();
  const inicio = useCallback(() => setVista('entrada'), []);
  const submission = useRef(false);
  const alta = solicitud.data;
  const error = accion.variables?.tipo === 'adjuntar' ? undefined : accion.error?.message;
  const ocupado = accion.isPending || entrando;

  function iniciar(datos: DatosAlta) {
    if (submission.current || ocupado) return;
    submission.current = true;
    accion.mutate(
      { tipo: 'iniciar', datos },
      {
        onSuccess: () => setVista('estado'),
        onSettled: () => {
          submission.current = false;
        },
      },
    );
  }

  function consultar() {
    if (ocupado) return;
    accion.reset();
    setVista('estado');
    void solicitud.refetch();
  }

  async function comenzarFormulario() {
    if (submission.current) return;
    accion.reset();
    if (alta) {
      setVista('retomar');
      return;
    }
    submission.current = true;
    setPreparando(true);
    try {
      // Una nueva apertura usa otra clave. El intento anterior queda en el historial.
      if (dataSource === 'api') {
        const actual = await solicitud.refetch({ throwOnError: true });
        if (actual.data) {
          setVista('retomar');
          return;
        }
        await onboardingService.olvidar();
      }
      setVista('formulario');
    } catch (err) {
      showDialog('No pudimos iniciar el alta', errorMessage(err, 'Intentá nuevamente.'));
    } finally {
      submission.current = false;
      setPreparando(false);
    }
  }

  function olvidar() {
    showDialog(
      'Olvidar solicitud',
      'La solicitud dejará de aparecer en este dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Olvidar',
          style: 'destructive',
          onPress: () => accion.mutate({ tipo: 'olvidar' }, { onSuccess: inicio }),
        },
      ],
      'trash',
    );
  }

  async function entrar() {
    setEntrando(true);
    setErrorIngreso(undefined);
    try {
      const session =
        dataSource === 'mock' ? await mockOnboarding.entrar() : await services.sesion.yo();
      if (session) signIn(session);
      else navigation.navigate('AuthFlow', { screen: 'SignIn' });
    } catch (err) {
      setErrorIngreso(errorMessage(err, 'No pudimos ingresar a tu cuenta.'));
    } finally {
      setEntrando(false);
    }
  }

  if (solicitud.isPending)
    return (
      <OnboardingFrame>
        <LoadingState label="Buscando tu solicitud…" />
      </OnboardingFrame>
    );
  if (solicitud.isError && alta === undefined) {
    return (
      <OnboardingFrame
        footer={<Button title="Reintentar consulta" onPress={() => void solicitud.refetch()} />}
      >
        <ErrorNotice message={solicitud.error.message} />
      </OnboardingFrame>
    );
  }
  if (vista === 'estado' && alta) {
    if (alta.paso === 'activa' && alta.estado === 'activa' && alta.requiereContrasena) {
      return (
        <OnboardingPassword
          key={alta.id}
          volver={() => setVista('retomar')}
          guardar={guardarContrasena}
        />
      );
    }
    return (
      <OnboardingStatus
        alta={alta}
        ocupado={ocupado}
        actualizando={solicitud.isFetching}
        firmaSolicitada={accion.isSuccess && accion.variables?.tipo === 'solicitarFirma'}
        volver={() => setVista('retomar')}
        enviar={() => accion.mutate({ tipo: 'enviarARevision' })}
        firmar={() => accion.mutate({ tipo: 'solicitarFirma' })}
        actualizar={() => accion.mutate({ tipo: 'actualizar' })}
        iniciarSesion={() => void entrar()}
        adjuntar={async (requisito, archivo) => {
          try {
            await accion.mutateAsync({ tipo: 'adjuntar', requisito, archivo });
          } finally {
            accion.reset();
          }
        }}
        error={errorIngreso ?? error ?? solicitud.error?.message}
      />
    );
  }
  if (vista === 'retomar' || vista === 'estado') {
    return (
      <Retomar
        alta={alta}
        back={inicio}
        consult={consultar}
        forget={olvidar}
        busy={ocupado}
        error={error}
      />
    );
  }
  if (vista === 'formulario') {
    return tipo === 'fisica' ? (
      <OnboardingPersonalFlow back={inicio} submit={iniciar} busy={ocupado} error={error} />
    ) : (
      <OnboardingCompanyForm volver={inicio} enviar={iniciar} ocupado={ocupado} error={error} />
    );
  }

  return (
    <OnboardingFrame
      footer={
        <>
          <Button
            title="Continuar"
            loading={preparando}
            onPress={() => void comenzarFormulario()}
          />
          <Button
            title="Retomar solicitud"
            variant="ghost"
            disabled={preparando}
            onPress={() => {
              accion.reset();
              setVista('retomar');
            }}
          />
        </>
      }
    >
      <Text className="text-sm text-muted">Usá solo datos de prueba.</Text>
      <OnboardingHeading title="Elegí el tipo de persona" />
      {tipos.map((opcion) => {
        const selected = opcion.tipo === tipo;
        const Radio = selected ? CircleDot : Circle;
        return (
          <Pressable
            key={opcion.tipo}
            accessibilityRole="radio"
            accessibilityState={{ selected, checked: selected }}
            onPress={() => setTipo(opcion.tipo)}
            className={`min-h-[84px] flex-row items-center gap-4 rounded-2xl border bg-card px-4 py-3 ${selected ? 'border-primary' : 'border-border'}`}
          >
            <opcion.icon color={selected ? colors.primary : colors.muted} size={28} />
            <View className="flex-1 gap-1">
              <Text className="font-bold">{opcion.titulo}</Text>
              <Text className="text-sm leading-5 text-muted">{opcion.detalle}</Text>
            </View>
            <Radio color={selected ? colors.primary : colors.muted} size={22} />
          </Pressable>
        );
      })}
    </OnboardingFrame>
  );
}
