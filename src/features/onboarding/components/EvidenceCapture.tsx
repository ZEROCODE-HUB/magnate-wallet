import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { IdCard, Scan, User } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { Modal, Platform, View } from 'react-native';
import { ErrorNotice } from '../../../shared/components/feedback/ErrorNotice';
import { Button } from '../../../shared/components/ui/Button';
import { Text } from '../../../shared/components/ui/Text';
import { dataSource } from '../../../shared/config/env';
import { errorMessage } from '../../../shared/services/service-error';
import { useMagnateTheme } from '../../../shared/theme';
import type { EvidenciaAlta } from '../schemas/api-onboarding.schema';
import type { ArchivoEvidencia } from '../services/api-onboarding.service';
import { OnboardingFrame, OnboardingHeading } from './OnboardingFrame';

const imagen: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.75,
  preferredAssetRepresentationMode:
    ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
};
type Fuente = 'camara' | 'galeria' | 'archivo' | 'mock';

async function seleccionar(fuente: Fuente, selfie: boolean): Promise<ArchivoEvidencia | null> {
  if (fuente === 'mock') return { uri: 'mock://evidencia' };
  if (fuente === 'archivo') {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/jpeg', 'image/png'],
      copyToCacheDirectory: true,
    });
    return result.canceled ? null : result.assets[0];
  }
  if (fuente === 'camara') {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) throw new Error('Habilitá la cámara o elegí una imagen de la galería.');
  }
  const result =
    fuente === 'camara'
      ? await ImagePicker.launchCameraAsync({
          ...imagen,
          cameraType: selfie ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
        })
      : await ImagePicker.launchImageLibraryAsync(imagen);
  return result.canceled ? null : result.assets[0];
}

export function EvidenceCapture({
  selected,
  documentos,
  choose,
  close,
  attach,
}: {
  selected: EvidenciaAlta;
  documentos: EvidenciaAlta[];
  choose: (tipo: string) => void;
  close: () => void;
  attach: (tipo: string, archivo: ArchivoEvidencia) => Promise<void>;
}) {
  const { colors } = useMagnateTheme();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const lock = useRef(false);
  const selfie = selected.tipo.endsWith('_selfie');
  const dni = selected.tipo.includes('_dni_');
  const permitePdf = selected.permitePdf ?? selected.sujeto === 'empresa';
  const lados = dni
    ? documentos.filter((doc) => doc.sujeto === selected.sujeto && doc.tipo.includes('_dni_'))
    : [];
  const volver = () => {
    if (!lock.current) close();
  };

  async function cargar(fuente: Fuente) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(undefined);
    let archivo: ArchivoEvidencia | null = null;
    try {
      archivo = await seleccionar(fuente, selfie);
      if (!archivo) return;
      await attach(selected.tipo, archivo);
      close();
    } catch (err) {
      setError(errorMessage(err, 'No pudimos adjuntar el archivo.'));
    } finally {
      if (archivo && fuente === 'archivo' && Platform.OS !== 'web') {
        try {
          new File(archivo.uri).delete();
        } catch {
          /* El archivo era una copia temporal. */
        }
      }
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal visible animationType="slide" onRequestClose={volver}>
      <OnboardingFrame
        step={selected.estado === 'rechazado' ? 6 : 5}
        onBack={volver}
        footer={
          <>
            <Button
              title={permitePdf ? 'Adjuntar archivo' : selfie ? 'Empezar captura' : 'Tomar foto'}
              loading={busy}
              onPress={() => void cargar(permitePdf ? 'archivo' : 'camara')}
            />
            {!permitePdf ? (
              <Button
                title="Elegir de la galería"
                variant="ghost"
                disabled={busy}
                onPress={() => void cargar('galeria')}
              />
            ) : null}
            {dataSource === 'mock' ? (
              <Button
                title="Usar archivo de prueba"
                variant="ghost"
                disabled={busy}
                onPress={() => void cargar('mock')}
              />
            ) : null}
          </>
        }
      >
        <OnboardingHeading
          title={dni ? 'Capturá tu DNI' : selfie ? 'Tomá tu selfie' : selected.etiqueta}
          detail={
            selfie
              ? 'Centrá tu cara y seguí las indicaciones.'
              : permitePdf
                ? 'Elegí una foto o un PDF de prueba.'
                : undefined
          }
        />
        {lados.length ? (
          <View className="flex-row gap-2">
            {lados.map((doc) => (
              <Button
                key={doc.tipo}
                title={doc.tipo.endsWith('_frente') ? 'Frente' : 'Dorso'}
                accessibilityRole="radio"
                accessibilityState={{ selected: doc.tipo === selected.tipo }}
                className="flex-1"
                variant={doc.tipo === selected.tipo ? 'primary' : 'secondary'}
                disabled={busy}
                onPress={() => choose(doc.tipo)}
              />
            ))}
          </View>
        ) : null}
        {dni ? (
          <>
            <View className="min-h-52 items-center justify-center rounded-2xl bg-card">
              <Scan size={168} strokeWidth={1} color={colors.primary} />
              <View className="absolute">
                <IdCard size={92} strokeWidth={1} color={colors.foreground} />
              </View>
            </View>
            <Text className="text-center text-muted">Ubicá el documento dentro del marco.</Text>
          </>
        ) : null}
        {selfie ? (
          <View className="h-64 w-44 items-center justify-center self-center rounded-full border-2 border-primary bg-card">
            <User size={96} strokeWidth={1} color={colors.muted} />
          </View>
        ) : null}
        {error ? <ErrorNotice message={error} /> : null}
      </OnboardingFrame>
    </Modal>
  );
}
