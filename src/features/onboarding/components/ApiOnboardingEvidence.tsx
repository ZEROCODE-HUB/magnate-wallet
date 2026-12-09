import {
  Check,
  ChevronRight,
  CircleAlert,
  FileText,
  IdCard,
  Paperclip,
  User,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Card } from '../../../shared/components/ui/Card';
import { Text } from '../../../shared/components/ui/Text';
import { useMagnateTheme } from '../../../shared/theme';
import type { EvidenciaAlta } from '../schemas/api-onboarding.schema';
import type { ArchivoEvidencia } from '../services/api-onboarding.service';
import { EvidenceCapture } from './EvidenceCapture';

type Props = {
  documentos: EvidenciaAlta[];
  ocupado: boolean;
  correccionLista?: boolean;
  adjuntar: (requisito: string, archivo: ArchivoEvidencia) => Promise<void>;
};
const estados = {
  faltante: 'Pendiente',
  pendiente: 'Adjuntado',
  vigente: 'Aceptado',
  rechazado: 'Requiere corrección',
};
const titulos = {
  titular: 'Identidad del titular',
  representante: 'Identidad del representante legal',
  empresa: 'Documentación de la empresa',
};
const esUIF = (doc: EvidenciaAlta) => doc.tipo === 'alta_constancia_uif';

export function OnboardingEvidence({ documentos, ocupado, correccionLista, adjuntar }: Props) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const { colors } = useMagnateTheme();
  const actual = documentos.find((doc) => doc.tipo === abierto);
  const identidad = documentos.filter((doc) => !esUIF(doc));
  const constancia = documentos.find(esUIF);
  const soloConstancia =
    constancia &&
    constancia.estado === 'faltante' &&
    identidad.every((doc) => doc.estado === 'pendiente' || doc.estado === 'vigente');

  function fila(doc: EvidenciaAlta) {
    const Icon = doc.tipo.includes('_dni_')
      ? IdCard
      : doc.tipo.endsWith('_selfie')
        ? User
        : FileText;
    const adjunto = doc.estado === 'vigente' || doc.estado === 'pendiente';
    return (
      <Pressable
        key={doc.tipo}
        accessibilityRole="button"
        accessibilityLabel={`${adjunto || doc.estado === 'rechazado' ? 'Reemplazar' : 'Adjuntar'} ${doc.etiqueta}, ${estados[doc.estado]}`}
        accessibilityState={{ disabled: ocupado }}
        disabled={ocupado}
        onPress={() => setAbierto(doc.tipo)}
        className={`min-h-16 flex-row items-center gap-3 rounded-xl border px-4 py-3 ${doc.estado === 'rechazado' ? 'border-warning bg-warningSoft' : 'border-border bg-card'}`}
      >
        <Icon size={22} color={doc.estado === 'rechazado' ? colors.warning : colors.foreground} />
        <View className="flex-1 gap-1">
          <Text className="font-semibold">{doc.etiqueta}</Text>
          <View className="flex-row items-center gap-1.5">
            {adjunto ? <Check color={colors.success} size={15} /> : null}
            {doc.estado === 'rechazado' ? <CircleAlert color={colors.warning} size={15} /> : null}
            <Text className="flex-1 text-sm text-muted">
              {correccionLista && doc.reemplazado ? 'Archivo reemplazado' : estados[doc.estado]}
            </Text>
          </View>
          {doc.observacion ? <Text className="text-sm leading-5">{doc.observacion}</Text> : null}
        </View>
        {adjunto || doc.estado === 'rechazado' ? (
          <Text className="max-w-[32%] text-sm font-semibold text-primary">
            {doc.estado === 'rechazado' && !doc.permitePdf ? 'Reemplazar foto' : 'Reemplazar'}
          </Text>
        ) : (
          <ChevronRight size={19} color={colors.foreground} />
        )}
      </Pressable>
    );
  }
  return (
    <>
      {soloConstancia ? (
        <>
          <Card className="flex-row items-center gap-3">
            <Check size={22} color={colors.success} />
            <Text className="flex-1 font-semibold">DNI y selfie adjuntados</Text>
          </Card>
          <View className="gap-2">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Adjuntar constancia de inscripción UIF"
              disabled={ocupado}
              onPress={() => setAbierto(constancia.tipo)}
              className="min-h-28 items-center justify-center gap-2 rounded-2xl border border-dashed border-primary bg-card p-4"
            >
              <Paperclip size={28} color={colors.foreground} />
              <Text className="font-semibold text-primary">Adjuntar archivo</Text>
            </Pressable>
            <Text className="text-sm text-muted">Foto o PDF</Text>
          </View>
        </>
      ) : (
        <View className="gap-3">
          {Object.entries(titulos).map(([sujeto, titulo]) => {
            const grupo = documentos.filter((doc) => doc.sujeto === sujeto);
            if (!grupo.length) return null;
            return (
              <View key={sujeto} className="gap-2">
                {sujeto === 'titular' ? null : <Text className="font-semibold">{titulo}</Text>}
                {grupo.map(fila)}
              </View>
            );
          })}
        </View>
      )}
      {actual ? (
        <EvidenceCapture
          key={actual.tipo}
          selected={actual}
          documentos={documentos}
          choose={setAbierto}
          close={() => setAbierto(null)}
          attach={adjuntar}
        />
      ) : null}
    </>
  );
}
