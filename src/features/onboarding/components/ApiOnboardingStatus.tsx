import { Check, CircleAlert, Clock } from 'lucide-react-native';
import { View } from 'react-native';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { dataSource } from '../../../shared/config/env';
import { useMagnateTheme } from '../../../shared/theme';
import type { EstadoAlta } from '../schemas/api-onboarding.schema';
import type { ArchivoEvidencia } from '../services/api-onboarding.service';
import { OnboardingEvidence } from './ApiOnboardingEvidence';
import { OnboardingFrame, OnboardingHeading } from './OnboardingFrame';

const etapas = {
  identidad: {
    titulo: 'En revisión',
    detalle: 'Recibimos tu solicitud. Estamos verificando tu identidad.',
  },
  aprobacion: {
    titulo: 'En revisión',
    detalle: 'Recibimos tu solicitud. Podés volver a consultar el estado.',
  },
  firma: { titulo: 'Firmá tu solicitud', detalle: 'Revisá y firmá la documentación de apertura.' },
  cvu: {
    titulo: 'Pendiente de CVU',
    detalle: 'Registramos tu firma. Tu cuenta se habilitará después de la asignación del CVU.',
  },
  activa: { titulo: 'Cuenta activa', detalle: 'Ya podés consultar tu CVU y alias.' },
  solicitud: { titulo: 'Solicitud registrada', detalle: 'Podés volver a consultar el estado.' },
};

export function onboardingStatusTitle(alta: EstadoAlta) {
  if (alta.estado === 'rechazada') return 'Solicitud rechazada';
  if (alta.requiereCorreccion) return 'Tenés una observación';
  return alta.paso === 'solicitud' ? 'Documentación pendiente' : etapas[alta.paso].titulo;
}

export function OnboardingStatus({
  alta,
  ocupado,
  actualizando,
  firmaSolicitada,
  volver,
  enviar,
  firmar,
  actualizar,
  iniciarSesion,
  adjuntar,
  error,
}: {
  alta: EstadoAlta;
  ocupado: boolean;
  actualizando: boolean;
  firmaSolicitada: boolean;
  volver: () => void;
  enviar: () => void;
  firmar: () => void;
  actualizar: () => void;
  iniciarSesion: () => void;
  adjuntar: (tipo: string, archivo: ArchivoEvidencia) => Promise<void>;
  error?: string;
}) {
  const { colors } = useMagnateTheme();
  const rechazada = alta.estado === 'rechazada';
  if (alta.puedeAdjuntar && !rechazada) {
    const reenviar = alta.paso !== 'solicitud';
    const correccion = alta.requiereCorreccion;
    const pendientes = alta.evidencia.filter(
      (doc) => doc.estado === 'faltante' || doc.estado === 'rechazado',
    );
    const uif = pendientes.length === 1 && pendientes[0].tipo === 'alta_constancia_uif';
    const cambios = alta.evidencia.filter(
      (doc) => doc.estado === 'faltante' || doc.estado === 'rechazado' || doc.reemplazado,
    );
    const documentos = correccion && cambios.length ? cambios : alta.evidencia;
    const titulo = correccion
      ? alta.puedeEnviar
        ? 'Corrección lista'
        : 'Tenés una observación'
      : uif
        ? 'Adjuntá tu constancia UIF'
        : alta.puedeEnviar
          ? 'Documentación lista'
          : 'Verificá tu identidad';
    const detalle = correccion
      ? alta.puedeEnviar
        ? 'Revisá los archivos actualizados y reenviá la solicitud.'
        : 'Reemplazá los archivos marcados para reenviar tu solicitud.'
      : uif
        ? 'La necesitamos porque declaraste ser sujeto obligado.'
        : alta.puedeEnviar
          ? undefined
          : reenviar
            ? 'Completá los documentos pendientes.'
            : 'Prepará tu DNI y una selfie.';
    return (
      <OnboardingFrame
        step={correccion ? 6 : 5}
        onBack={volver}
        footer={
          <>
            {!alta.puedeEnviar && pendientes.length > 0 && !uif && !correccion ? (
              <Text className="text-center text-sm text-muted">
                Completá los requisitos pendientes.
              </Text>
            ) : null}
            <Button
              title={reenviar ? 'Reenviar a revisión' : 'Enviar a revisión'}
              disabled={!alta.puedeEnviar}
              loading={ocupado}
              onPress={enviar}
            />
          </>
        }
      >
        <OnboardingHeading title={titulo} detail={detalle} />
        <OnboardingEvidence
          documentos={documentos}
          ocupado={ocupado}
          correccionLista={correccion && alta.puedeEnviar}
          adjuntar={adjuntar}
        />
        {error ? <ErrorNotice message={error} /> : null}
      </OnboardingFrame>
    );
  }
  const etapa = etapas[alta.paso];
  const firma = alta.paso === 'firma' && !rechazada;
  const activa = alta.paso === 'activa' && alta.estado === 'activa';
  const Icon = rechazada ? CircleAlert : activa || firma ? Check : Clock;
  const paso = ['firma', 'cvu', 'activa'].includes(alta.paso) ? 7 : 6;
  const accion =
    firma && !firmaSolicitada ? (
      <Button title="Continuar a la firma" loading={ocupado} onPress={firmar} />
    ) : activa ? (
      <Button title="Ir a Inicio" loading={ocupado} onPress={iniciarSesion} />
    ) : rechazada ? (
      <Button title="Volver" onPress={volver} />
    ) : (
      <Button title="Actualizar estado" loading={ocupado || actualizando} onPress={actualizar} />
    );
  return (
    <OnboardingFrame step={paso} onBack={volver} footer={accion}>
      <Card className={`flex-grow gap-5 rounded-2xl px-5 py-8 ${firma ? '' : 'items-center'}`}>
        {firma ? null : (
          <Icon
            color={rechazada ? colors.danger : activa ? colors.success : colors.primary}
            size={50}
            strokeWidth={1.5}
          />
        )}
        <Text
          accessibilityRole="header"
          className={`text-2xl font-bold ${firma ? '' : 'text-center'}`}
        >
          {rechazada ? 'Solicitud rechazada' : etapa.titulo}
        </Text>
        {firma ? (
          <View className="flex-row items-center gap-2 border-b border-border pb-4">
            <Check color={colors.success} size={22} />
            <Text className="font-semibold">Revisión aprobada</Text>
          </View>
        ) : null}
        <Text className={`leading-6 text-muted ${firma ? '' : 'text-center'}`}>
          {rechazada
            ? 'La revisión de esta solicitud terminó.'
            : firmaSolicitada && firma
              ? 'Tu firma de prueba está en proceso.'
              : etapa.detalle}
        </Text>
        {alta.estado === 'trabada' ? (
          <Text className="text-sm text-warning">
            La revisión está demorando más de lo previsto.
          </Text>
        ) : null}
        {alta.paso === 'cvu' && dataSource === 'api' ? (
          <Text className="text-center text-sm text-muted">
            La asignación de CVU está pendiente de integración en este entorno.
          </Text>
        ) : null}
      </Card>
      {error ? <ErrorNotice message={error} /> : null}
    </OnboardingFrame>
  );
}
