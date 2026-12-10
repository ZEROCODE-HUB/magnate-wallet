import type {
  Cliente,
  Contacto,
  Cuenta,
  DestinoConsultado,
  FiltrosMovimientos,
  Movimiento,
  Pagina,
  PedidoDePago,
  Reclamo,
  ResultadoIniciar,
  ResumenInicio,
  Seguridad,
  Sesion,
  SolicitudAumentoLimite,
} from '../types/domain';

export type CotizacionTransferencia = {
  montoCentavos: number;
  comisionCentavos: number;
  totalCentavos: number;
};

export interface MobileServices {
  sesion: {
    iniciar(email: string, contrasena: string): Promise<ResultadoIniciar>;
    verificar(codigo: string): Promise<Sesion>;
    yo(): Promise<Sesion | null>;
    cerrar(): Promise<null>;
    recuperar(email: string): Promise<null>;
  };
  cuenta: { activa(): Promise<Cuenta> };
  inicio: { resumen(): Promise<ResumenInicio> };
  movimientos: {
    listar(filtros: FiltrosMovimientos, cursor?: string): Promise<Pagina<Movimiento>>;
    detalle(id: string): Promise<Movimiento>;
  };
  transferencias: {
    contactos(): Promise<Contacto[]>;
    consultarDestino(aliasOCvu: string): Promise<DestinoConsultado>;
    cotizar(montoCentavos: number): Promise<CotizacionTransferencia>;
    agregarContacto(datos: { aliasOCvu: string; apodo?: string }): Promise<Contacto>;
    enviar(datos: {
      contactoId: string;
      montoCentavos: number;
      motivo?: string;
      idempotencia: string;
    }): Promise<Movimiento>;
  };
  cobros: {
    qrDeLaCuenta(): Promise<{ qr: string }>;
    pedidos(): Promise<PedidoDePago[]>;
    crearPedido(datos: {
      montoCentavos: number;
      motivo: string;
      idempotencia: string;
    }): Promise<PedidoDePago>;
    anularPedido(id: string): Promise<null>;
    recibidos(cursor?: string): Promise<Pagina<Movimiento>>;
    simularPago(pedidoId: string): Promise<Movimiento>;
  };
  seguridad: {
    configuracion(): Promise<Seguridad>;
    cambiarAvisos(activos: boolean): Promise<Seguridad>;
    cambiarBiometria(activos: boolean): Promise<Seguridad>;
    cerrarSesionDeDispositivo(id: string): Promise<Seguridad>;
    pedirAumentoDeLimites(datos: {
      ingresoMensualCentavos: number;
      comentario?: string;
    }): Promise<{ numero: string }>;
    solicitudesDeLimite(): Promise<SolicitudAumentoLimite[]>;
    resolverSolicitudDeLimite(numero: string): Promise<SolicitudAumentoLimite>;
    bloquearCuenta(): Promise<Cuenta>;
  };
  ayuda: {
    reclamos(): Promise<Reclamo[]>;
    reclamo(id: string): Promise<Reclamo>;
    crearReclamo(datos: {
      categoria: string;
      movimientoId?: string;
      mensaje: string;
    }): Promise<Reclamo>;
  };
  qr: {
    resolver(
      contenido: string,
    ): Promise<{ comercio: string; montoCentavos: number; motivo: string; codigo: string }>;
    pagar(datos: {
      codigo: string;
      comercio: string;
      montoCentavos: number;
      motivo?: string;
      idempotencia: string;
    }): Promise<Movimiento>;
  };
  cliente: { yo(): Promise<Cliente> };
}
