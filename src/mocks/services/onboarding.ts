import type {
  DatosAlta,
  EstadoAlta,
  EvidenciaAlta,
} from '../../features/onboarding/schemas/api-onboarding.schema';
import type { ConsentimientosAlta } from '../../features/onboarding/schemas/persona-fisica.schema';
import { errorContrasena } from '../../features/onboarding/schemas/onboarding-password';
import { ServiceError } from '../../shared/services/service-error';
import { getOnboardingScenario } from '../scenarios';
import { db, respond } from '../runtime';

export interface MockSolicitudAlta {
  datos: DatosAlta;
  alta: EstadoAlta;
  observar: boolean;
}

const textos: ConsentimientosAlta = {
  version: 'alta-fisica-demo-1',
  textos: {
    terminos: 'Acepto participar en la prueba del flujo de alta de Magnate con datos sintéticos.',
    privacidad: 'Los datos ingresados quedan en la sesión local de demostración.',
    aviso: 'Esta alta de prueba no habilita una cuenta real.',
  },
};

function expediente() {
  const item = db().onboarding;
  if (!item) throw new ServiceError('Primero iniciá el alta.', 'conflicto');
  return item;
}

function documento(
  tipo: string,
  etiqueta: string,
  sujeto: EvidenciaAlta['sujeto'],
  permitePdf = false,
): EvidenciaAlta {
  return {
    tipo,
    etiqueta,
    sujeto,
    permitePdf,
    documentoId: null,
    estado: 'faltante',
    observacion: null,
  };
}

function requisitos(data: DatosAlta): EvidenciaAlta[] {
  const esEmpresa = data.tipoPersona === 'juridica';
  const sujeto = esEmpresa ? 'representante' : 'titular';
  const prefijo = esEmpresa ? 'alta_representante' : 'alta';
  const lista = [
    documento(prefijo + '_dni_frente', 'DNI frente', sujeto),
    documento(prefijo + '_dni_dorso', 'DNI dorso', sujeto),
    documento(prefijo + '_selfie', 'Selfie', sujeto),
  ];
  if (esEmpresa)
    return [
      ...lista,
      documento('alta_empresa_constancia_cuit', 'Constancia de CUIT', 'empresa', true),
      documento('alta_empresa_estatuto', 'Estatuto o contrato social', 'empresa', true),
      documento(
        'alta_empresa_acreditacion_representacion',
        'Acta de designación o poder',
        'empresa',
        true,
      ),
    ];
  if (data.perfilFisica.declaraSujetoObligado) {
    lista.push(documento('alta_constancia_uif', 'Constancia de inscripción UIF', 'titular', true));
  }
  return lista;
}

export const mockOnboarding = {
  consentimientos: () => respond(() => textos),
  estado: () => respond(() => db().onboarding?.alta ?? null),
  iniciar: (datos: DatosAlta) =>
    respond(() => {
      const data = db();
      if (data.onboarding) return data.onboarding.alta;
      const alta: EstadoAlta = {
        id: 'alta-' + data.counter++,
        tipoPersona: datos.tipoPersona,
        paso: 'solicitud',
        estado: 'en_curso',
        requiereCorreccion: false,
        puedeAdjuntar: true,
        puedeEnviar: false,
        evidencia: requisitos(datos),
      };
      data.onboarding = { datos, alta, observar: getOnboardingScenario() === 'observed' };
      return alta;
    }),
  adjuntar: (tipo: string) =>
    respond(() => {
      const { alta } = expediente();
      if (!alta.puedeAdjuntar)
        throw new ServiceError('La solicitud está en revisión.', 'conflicto');
      const doc = alta.evidencia.find((item) => item.tipo === tipo);
      if (!doc)
        throw new ServiceError('El documento no corresponde a esta solicitud.', 'validacion');
      if (doc.estado === 'rechazado') doc.reemplazado = true;
      doc.documentoId = 'documento-' + db().counter++;
      doc.estado = 'pendiente';
      doc.observacion = null;
      alta.puedeEnviar = alta.evidencia.every((item) =>
        ['pendiente', 'vigente'].includes(item.estado),
      );
      return alta;
    }),
  enviarARevision: () =>
    respond(() => {
      const { alta } = expediente();
      if (!alta.puedeEnviar)
        throw new ServiceError('Completá la documentación requerida.', 'validacion');
      alta.paso = 'aprobacion';
      alta.requiereCorreccion = false;
      alta.puedeAdjuntar = false;
      alta.puedeEnviar = false;
      return alta;
    }),
  actualizar: () =>
    respond(() => {
      const item = db().onboarding;
      if (!item) return null;
      const { alta } = item;
      if (alta.paso === 'aprobacion' && !alta.requiereCorreccion) {
        const dorso = alta.evidencia.find((doc) => doc.tipo.endsWith('_dni_dorso'));
        if (item.observar && dorso) {
          item.observar = false;
          alta.requiereCorreccion = true;
          alta.puedeAdjuntar = true;
          alta.evidencia.forEach((doc) => {
            doc.estado = 'vigente';
          });
          dorso.estado = 'rechazado';
          dorso.reemplazado = false;
          dorso.observacion = 'La foto está borrosa. Volvé a adjuntarla.';
        } else {
          alta.paso = 'firma';
          alta.evidencia.forEach((doc) => {
            doc.estado = 'vigente';
          });
        }
      } else if (alta.paso === 'cvu') {
        alta.paso = 'activa';
        alta.estado = 'activa';
        alta.requiereContrasena = true;
      }
      return alta;
    }),
  solicitarFirma: () =>
    respond(() => {
      const { alta } = expediente();
      if (alta.paso === 'firma') alta.paso = 'cvu';
      return alta;
    }),
  crearContrasena: (nueva: string) =>
    respond(() => {
      const { alta, datos } = expediente();
      if (alta.paso !== 'activa' || alta.estado !== 'activa' || !alta.requiereContrasena)
        throw new ServiceError('La solicitud no admite crear una contraseña.', 'conflicto');
      const error = errorContrasena(nueva);
      if (error) throw new ServiceError(error, 'validacion');
      const email = datos.email.trim().toLowerCase();
      const usuario = email.split('@')[0] ?? '';
      const minuscula = nueva.toLowerCase();
      if (minuscula === email || (usuario.length >= 4 && minuscula.includes(usuario)))
        throw new ServiceError('La contraseña no puede contener tu email.', 'validacion');
      alta.requiereContrasena = false;
      return alta;
    }),
  async olvidar() {
    await respond(() => {
      db().onboarding = null;
      return null;
    });
  },
  entrar: () =>
    respond(() => {
      const { alta, datos } = expediente();
      if (alta.paso !== 'activa' || alta.requiereContrasena)
        throw new ServiceError('Tu cuenta todavía no está activa.', 'conflicto');
      const data = db();
      if (data.client.id !== alta.id) {
        data.client = {
          id: alta.id,
          nombre: datos.nombre,
          email: datos.email,
          documento: datos.cuit,
          verificado: true,
        };
        data.account = {
          id: 'cuenta-' + alta.id,
          titular: datos.nombre,
          alias: 'alta.magnate.demo',
          cvu: '0000000000000000000002',
          estado: 'activa',
          disponibleCentavos: 0,
          pendienteCentavos: 0,
          ingresoEnRevisionCentavos: 0,
          limites: { ...data.account.limites, usadoMesCentavos: 0 },
        };
        data.movements = [];
        data.received = [];
        data.contacts = [];
        data.requests = [];
        data.claims = [];
        data.limitRequests = [];
        data.idempotency.clear();
        data.security = {
          ...data.security,
          avisosActivos: true,
          biometriaActiva: false,
          dispositivos: [],
        };
      }
      data.session = 'in';
      return { cliente: data.client, cuenta: data.account };
    }),
};
