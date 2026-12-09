import type {
  Cliente,
  Contacto,
  Cuenta,
  Movimiento,
  PedidoDePago,
  Reclamo,
  Seguridad,
  SolicitudAumentoLimite,
} from '../shared/types/domain';
import type { MockSolicitudAlta } from './services/onboarding';

const date = (days: number, hour: string) => {
  const value = new Date();
  value.setDate(value.getDate() + days);
  return `${value.toISOString().slice(0, 10)}T${hour}:00-03:00`;
};
const nextMonth = () => {
  const value = new Date();
  value.setMonth(value.getMonth() + 1, 1);
  return `${value.toISOString().slice(0, 10)}T00:00:00-03:00`;
};
const movement = (
  id: number,
  days: number,
  time: string,
  type: Movimiento['tipo'],
  status: Movimiento['estado'],
  amount: number,
  name: string,
  bank: string,
  reason: string | null,
  network: string,
): Movimiento => ({
  id: `m-${id}`,
  numero: `TRX-${id}`,
  fecha: date(-days, time),
  tipo: type,
  estado: status,
  montoCentavos: amount,
  comisionCentavos: 0,
  saldoPosteriorCentavos: null,
  contraparte: { nombre: name, entidad: bank, cuentaFinal: null },
  motivo: reason,
  referenciaRed: `${network}-${id}`,
  motivoRechazo: null,
});

export interface DemoDatabase {
  session: 'out' | '2fa' | 'in';
  twoFactorExpiresAt: number | null;
  password: string;
  client: Cliente;
  account: Cuenta;
  movements: Movimiento[];
  received: Movimiento[];
  contacts: Contacto[];
  requests: PedidoDePago[];
  claims: Reclamo[];
  limitRequests: SolicitudAumentoLimite[];
  security: Seguridad;
  onboarding: MockSolicitudAlta | null;
  idempotency: Map<string, Movimiento | PedidoDePago>;
  counter: number;
}

export function createInitialDatabase(): DemoDatabase {
  const client: Cliente = {
    id: 'cliente-maria',
    nombre: 'María Torres',
    email: 'maria@magnate.demo',
    documento: '27-27998402-3',
    verificado: true,
  };
  const account: Cuenta = {
    id: 'cuenta-maria',
    titular: client.nombre,
    alias: 'maria.torres.psp',
    cvu: '0000003100044100012345',
    estado: 'activa',
    disponibleCentavos: 124050000,
    pendienteCentavos: 0,
    ingresoEnRevisionCentavos: 9000000,
    limites: {
      porOperacionCentavos: 50000000,
      diarioCentavos: 80000000,
      mensualCentavos: 150000000,
      usadoMesCentavos: 124500000,
      renuevaEl: nextMonth(),
    },
  };
  const movements = [
    movement(
      88212,
      0,
      '09:12',
      'transferencia_entrante',
      'en_revision',
      9000000,
      'Ramiro Díaz',
      'Mercado Pago',
      'Ingreso',
      'COE',
    ),
    movement(
      88204,
      1,
      '19:40',
      'pago_qr',
      'ejecutada',
      -385000,
      'Bar La Esquina',
      'Pago con QR',
      'Consumo',
      'QR',
    ),
    movement(
      88199,
      1,
      '12:05',
      'transferencia_saliente',
      'ejecutada',
      -4800000,
      'Juan Pérez',
      'Banco Nación',
      'Varios',
      'COE',
    ),
    movement(
      88121,
      3,
      '16:30',
      'transferencia_entrante',
      'ejecutada',
      12000000,
      'Sala Norte SRL',
      'Cuenta Magnate',
      'Premio mensual',
      'MAG',
    ),
    movement(
      88077,
      4,
      '11:02',
      'pago_qr',
      'ejecutada',
      -1240000,
      'Farmacia Sur',
      'Pago con QR',
      null,
      'QR',
    ),
    movement(
      88051,
      6,
      '09:48',
      'transferencia_entrante',
      'ejecutada',
      40000000,
      'Santander · cuenta propia',
      'Santander',
      null,
      'COE',
    ),
    movement(
      88036,
      7,
      '18:15',
      'transferencia_saliente',
      'ejecutada',
      -2500000,
      'Lucía Varela',
      'Brubank',
      'Varios',
      'COE',
    ),
    movement(
      87991,
      9,
      '20:40',
      'pago_qr',
      'ejecutada',
      -230000,
      'Kiosco Central',
      'Pago con QR',
      null,
      'QR',
    ),
    movement(
      87952,
      12,
      '10:12',
      'transferencia_entrante',
      'ejecutada',
      1000000,
      'Marta Torres',
      'Santander',
      null,
      'COE',
    ),
    movement(
      87801,
      15,
      '13:30',
      'transferencia_saliente',
      'ejecutada',
      -32000000,
      'Rodolfo García',
      'Galicia',
      'Alquiler',
      'COE',
    ),
  ];
  const contacts: Contacto[] = [
    {
      id: 'contacto-juan',
      nombre: 'Juan Pérez',
      apodo: null,
      alias: 'juan.perez.psp',
      cvu: '0110599520000001238821',
      entidad: 'Banco Nación',
      cantidadTransferencias: 6,
    },
    {
      id: 'contacto-sala',
      nombre: 'Sala Norte SRL',
      apodo: null,
      alias: 'salanorte.cobros',
      cvu: '0000003100055500014477',
      entidad: 'Cuenta Magnate',
      cantidadTransferencias: 3,
    },
    {
      id: 'contacto-lucia',
      nombre: 'Lucía Varela',
      apodo: null,
      alias: 'lucia.varela.psp',
      cvu: '1430001713000000001190',
      entidad: 'Brubank',
      cantidadTransferencias: 2,
    },
    {
      id: 'contacto-mama',
      nombre: 'Marta Torres',
      apodo: 'Mamá',
      alias: 'mama.torres.psp',
      cvu: '0720000788000000030452',
      entidad: 'Santander',
      cantidadTransferencias: 2,
    },
    {
      id: 'contacto-garcia',
      nombre: 'Rodolfo García',
      apodo: 'Alquiler',
      alias: 'garcia.alquileres',
      cvu: '0070000030004000117720',
      entidad: 'Galicia',
      cantidadTransferencias: 5,
    },
  ];
  const security: Seguridad = {
    segundoFactor: { activo: true, metodo: 'app_de_codigos' },
    avisosActivos: true,
    biometriaActiva: false,
    contrasenaCambiadaEl: date(-40, '10:00'),
    dispositivos: [
      {
        id: 'device-iphone',
        descripcion: 'iPhone de María',
        plataforma: 'ios',
        confiable: true,
        actual: true,
        ultimoAcceso: date(0, '08:41'),
        pais: 'Argentina',
      },
      {
        id: 'device-samsung',
        descripcion: 'Samsung Galaxy S24',
        plataforma: 'android',
        confiable: false,
        actual: false,
        ultimoAcceso: date(-1, '18:22'),
        pais: 'Argentina',
      },
    ],
  };
  return {
    session: 'out',
    twoFactorExpiresAt: null,
    password: 'magnate2026',
    client,
    account,
    movements,
    received: [
      movement(
        88140,
        2,
        '20:15',
        'cobro_qr',
        'ejecutada',
        1200000,
        'Lucía Varela',
        'Brubank',
        'Clase de inglés',
        'QR',
      ),
    ],
    contacts,
    requests: [
      {
        id: 'pedido-9k2x',
        montoCentavos: 2500000,
        motivo: 'Cena del sábado',
        url: 'https://pago.magnate.demo/p/9k2x',
        qr: 'magnate://cobrar?alias=maria.torres.psp&codigo=9k2x',
        venceEl: date(5, '21:00'),
        creadoEl: date(-2, '21:00'),
        estado: 'vigente',
      },
      {
        id: 'pedido-vencido-3d1p',
        montoCentavos: 850000,
        motivo: 'Pedido de prueba vencido',
        url: 'https://pago.magnate.demo/p/3d1p',
        qr: 'magnate://cobrar?alias=maria.torres.psp&codigo=3d1p',
        venceEl: date(-1, '18:00'),
        creadoEl: date(-8, '18:00'),
        estado: 'vigente',
      },
    ],
    claims: [
      {
        id: 'reclamo-1041',
        numero: 'REC-001041',
        ingresadoEl: date(-1, '19:40'),
        categoria: 'Transferencia no acreditada',
        asunto: 'Transferencia a Juan Pérez · TRX-88199',
        detalle: 'La transferencia aún no aparece en la cuenta de destino.',
        movimientoId: 'm-88199',
        estado: 'en_analisis',
        plazoRespuesta: date(3, '19:40'),
        respuesta: null,
        respondidoEl: null,
      },
    ],
    limitRequests: [],
    security,
    onboarding: null,
    idempotency: new Map(),
    counter: 88213,
  };
}

export const mockDatabase = {
  data: createInitialDatabase(),
  generation: 0,
  reset() {
    this.generation += 1;
    this.data = createInitialDatabase();
  },
};
