import { Text as AppText } from '../../../shared/components/ui/Text';

import { Card } from '../../../shared/components/ui/Card';
import { ScreenHeader } from '../../../shared/layouts/ScreenHeader';
import { ScreenLayout } from '../../../shared/layouts/ScreenLayout';
export function TermsPage() {
  return (
    <ScreenLayout>
      <ScreenHeader title="Términos y derechos" />
      <Card className="gap-2 bg-accentSoft">
        <AppText className="font-semibold text-info">Contenido informativo de la demo</AppText>
        <AppText className="text-sm leading-5 text-foreground">
          Esta pantalla no reemplaza los términos legales ni la información de costos aprobada por
          Magnate. El contenido definitivo debe entregarse desde el producto y validarse antes de
          una publicación.
        </AppText>
      </Card>
      <AppText className="text-lg font-bold text-foreground">Costos</AppText>
      <AppText className="leading-6 text-muted">
        La demostración muestra costo cero en las operaciones incluidas. En una integración real,
        las comisiones deben mostrarse a partir de la cotización y la respuesta del servicio.
      </AppText>
      <AppText className="text-lg font-bold text-foreground">Tus derechos</AppText>
      <AppText className="leading-6 text-muted">
        Desde Ayuda y reclamos podés consultar movimientos y enviar una solicitud asociada a una
        operación. Los plazos definitivos dependen de las políticas aprobadas y de la respuesta del
        servicio.
      </AppText>
      <AppText className="text-xs leading-5 text-muted">
        Revisado: entorno local de demostración · No constituye un documento contractual.
      </AppText>
    </ScreenLayout>
  );
}
