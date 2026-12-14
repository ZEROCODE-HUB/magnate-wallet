# Magnate Mobile (nuevo)

Aplicación móvil nueva de Magnate, construida sobre React Native y Expo. Las pantallas toman como referencia la sección «App del usuario» de la maqueta del cliente. Las piezas reutilizadas del proyecto anterior se adaptan al tema y a los contratos actuales.

## Ejecutar con datos de prueba

Desde la raíz del repositorio, entrá en la carpeta de la app.

```powershell
cd magnate-backoffice/magnate-mobile-new
npm install
npm run start
```

También se puede iniciar directamente en un dispositivo o emulador con `npm run android`. La primera apertura muestra el acceso de prueba.

| Campo | Dato de demostración |
| --- | --- |
| Correo | `maria@magnate.demo` |
| Contraseña | `magnate2026` |
| Código de verificación | `123456` |

Todo el flujo inicial usa `EXPO_PUBLIC_DATA_SOURCE=mock` por defecto. Los datos viven en memoria local, son sintéticos y se pueden reiniciar desde **Vos → Escenarios de demostración**. No se consultan ni modifican bases de datos. Los archivos capturados durante el alta tampoco se suben.

## Verificar el proyecto

```powershell
npm run typecheck
npx expo install --check
```

NativeWind 4 usa Tailwind CSS 3.4. El tema, los tokens de navegación y los estilos NativeWind comparten la paleta documentada en `documents/magnate-mobile/ui/styles/palete.md`. Inter se carga desde los paquetes de Expo Google Fonts.

## Probar la app con el backend local

Desde la raíz del repositorio, abrí una terminal para levantar el gateway y los contenedores. Si es la primera ejecución, instalá antes las dependencias de cada proyecto con `npm ci`.

```powershell
cd magnate-backoffice
npm run contenedores -- --demo --demo-mobile
```

Esperá el mensaje `Todo arriba` con el gateway en `http://127.0.0.1:3100`. El lanzador crea un PostgreSQL temporal desde las migraciones existentes, carga datos sintéticos, muestra dos cuentas de prueba y configura los proveedores en modo simulador. Conservá el proceso abierto mientras probás. Al reiniciar el lanzador se genera una base nueva y se reinician las sesiones y operaciones de prueba.

Con el emulador Android abierto, usá una segunda terminal desde la raíz. El puerto `3100` es el gateway y `8081` es Metro.

```powershell
adb reverse tcp:3100 tcp:3100
adb reverse tcp:8081 tcp:8081
cd magnate-backoffice/magnate-mobile-new
npm run start:api-local
```

Abrí la compilación Android de desarrollo instalada. Si aún falta instalarla, ejecutá `npm run android -- --no-bundler` en otra terminal desde `magnate-mobile-new` mientras Metro está arriba. Si ya tenías una carpeta `android/` generada antes del traslado, aplicá la [actualización de Gradle para Windows](#actualizar-el-proyecto-android-existente-en-windows). La pantalla de ingreso debe mostrar el aviso **Backend local**.

Para probar **Magnate Mobile conectado al backend local**, usá estas cuentas de prueba.

| Cuenta | Correo | Contraseña | Segundo factor |
| --- | --- | --- | --- |
| Principal | `hotel.puerto.madry@correo.example` | `solo-desarrollo-demo-2026` | Sí, código temporal |
| Secundaria | `logistica.rio.brav@correo.example` | `solo-desarrollo-demo-2026` | No |

Si configuraste `DEMO_CONTRASENA`, usá ese valor para ambas cuentas.

Para obtener el código vigente de la cuenta principal, ejecutá este comando desde `magnate-backoffice`.

```powershell
npm run api:codigo -- hotel.puerto.madry@correo.example
```

El perfil local habilita **Simular pago recibido** para acreditar pedidos y revisar su estado, saldo e historial con el banco simulado. `npm run start` conserva el modo mock predeterminado. Para otro backend de pruebas, configurá `EXPO_PUBLIC_DATA_SOURCE=api` y `EXPO_PUBLIC_API_URL` a partir de `.env.example` y dejá `EXPO_PUBLIC_LOCAL_API_DEMO=0`.

### Prueba del contrato local

Con Node 24, el gateway demo levantado y una base recién iniciada, reemplazá los marcadores por el correo secundario y el alias principal que imprimió el lanzador.

```powershell
npm run check:api-local -- <correo-secundario> <alias-principal>
```

La prueba crea operaciones sintéticas y valida el resultado contra los esquemas de la app. Pasá `--bloquear` al final para verificar también la restricción de débitos de la cuenta secundaria. Reiniciá el entorno entre ejecuciones para volver al mismo estado inicial.

El backend local cubre ingreso, sesión, cuenta, Inicio, movimientos, comprobantes, contactos, transferencias, QR propio, pedidos, cobros recibidos, reclamos, preferencias, revocación, aumentos, bloqueo y la documentación del alta de prueba. La recuperación de contraseña, el pago QR interoperable y el seguimiento de aumentos siguen sujetos a un contrato de cliente. La biometría actúa como verificación local y el reconocimiento de dispositivos aún responde al contrato web. Complif, ZapSign y notificaciones push reales quedan para el entorno de integración con proveedores.

Al intentar una operación pendiente, como pagar con QR o recuperar una contraseña, la app muestra «Esta operación todavía no está disponible en la API». Los recorridos completos de demostración se pueden probar en modo `mock`.

### Probar el alta de clientes

1. Tocá **Abrir una cuenta** en el ingreso y elegí **Persona física**. Ingresá correo y celular. Los dos códigos de prueba admiten cualquier combinación de seis dígitos (por ejemplo, `123456`). Completá datos personales, domicilio, uso de la cuenta y declaraciones, y aceptá los textos de prueba. El modo API local usa el esquema vigente con `0023_legajo_alta_persona_fisica.sql`.
2. Adjuntá imágenes de prueba del frente y dorso del DNI y la selfie. Si declaraste ser sujeto obligado, adjuntá la constancia UIF en foto o PDF. **Enviar a revisión** se habilita cuando todos los archivos obligatorios están cargados. El formulario de **Persona jurídica** pide los datos del representante y el checklist incluye su identificación, constancia de CUIT, estatuto o contrato y acta de designación o poder.
3. Cuando responda Complif simulado, abrí la solicitud en **Compliance → Altas** en el backoffice local. Elegí **Observar** junto a uno o más documentos y escribí qué necesita corregir el solicitante.
4. Actualizá el estado en la app. Leé las observaciones, reemplazá los documentos marcados y tocá **Reenviar a revisión**.
5. Aprobá la solicitud en Compliance una vez que vuelva a revisión. En la app, tocá **Continuar a la firma**. ZapSign simulado lleva el alta a **Pendiente de CVU**.

En modo `mock` podés usar **Usar archivo de prueba** en la captura. **Actualizar estado** simula la revisión y, después de la firma de prueba, la provisión del CVU. Con `EXPO_PUBLIC_MOCK_ONBOARDING_SCENARIO=observed` al iniciar Expo, la primera revisión pide reemplazar el dorso del DNI. Los borradores y las solicitudes mock viven en la sesión local de la app.

El selector de localidades usa una copia local del [catálogo público Georef](https://www.argentina.gob.ar/georef/descarga-de-la-base-completa), agrupada por provincia.

Si usás un APK de desarrollo que ya estaba instalado, reconstruí la app con `npm run android` desde esta carpeta para incorporar el selector nativo de PDF. Reiniciá el backend local para cargar las rutas de evidencia.

Al volver a **Abrir una cuenta** en el mismo dispositivo, la app recupera la solicitud con su clave guardada en SecureStore. También podés usar **Actualizar estado** para ver cambios. El teléfono conserva una sola solicitud por dirección de API. **Olvidar solicitud en este dispositivo** borra el acceso local y conserva el registro en el backend. La asignación de CVU y la activación de credenciales quedan pendientes.

### Actualizar el proyecto Android existente en Windows

Si moviste una carpeta `android/` que ya estaba generada, ejecutá una vez este comando desde la carpeta de la app. Expo aplicará la configuración que mueve los archivos intermedios de C++ de la app a un directorio temporal más corto para evitar el límite de rutas de Ninja.

```powershell
npx expo prebuild --platform android --no-install
```

## Builds con EAS desde GitHub Actions

Las builds se compilan en EAS y se lanzan manualmente desde **Actions** en GitHub.

| Workflow | Qué hace | Perfil de `eas.json` |
| --- | --- | --- |
| **Android · APK (EAS)** | Compila un APK de distribución interna. Por defecto espera a que termine y lo adjunta a la ejecución. | `preview` |
| **iOS · TestFlight (EAS)** | Compila la versión de iOS y la envía a TestFlight automáticamente al terminar. | `production` |

Los números de build (`versionCode` y `buildNumber`) los administra EAS y suben solos en cada build. La versión visible sigue saliendo de `version` en `app.json`.

### Configuración inicial (una sola vez)

1. **Vincular el proyecto con EAS.** Desde la carpeta de la app, ejecutá `npx eas-cli login` y después `npx eas-cli init`. Eso agrega `extra.eas.projectId` y `owner` en `app.json`. Commiteá ese cambio: los workflows fallan con un aviso claro si falta.
2. **Crear el token de Expo.** En expo.dev → Account settings → Access tokens, creá un token y guardalo en GitHub como secreto del repositorio `EXPO_TOKEN`.
3. **Preparar las credenciales de iOS.** Ejecutá una vez `npx eas-cli build --platform ios --profile production` en una terminal y aceptá que EAS genere el certificado de distribución y el perfil de aprovisionamiento con la cuenta de Apple Developer. Después ejecutá `npx eas-cli submit --platform ios --latest` y dejá que EAS configure la API key de App Store Connect para los envíos. Los envíos no interactivos no pueden crear esa key.
4. **Indicar la app de App Store Connect.** Creá la app en App Store Connect con el identificador `com.magnate.mobile` y copiá su **Apple ID** numérico en `submit.production.ios.ascAppId` de `eas.json`.
5. **Definir las variables de la app.** En expo.dev → proyecto → Environment variables, cargá `EXPO_PUBLIC_DATA_SOURCE`, `EXPO_PUBLIC_API_URL` y `EXPO_PUBLIC_LOCAL_API_DEMO` en los entornos **preview** y **production**. Sin ellas, la app compilada arranca en modo `mock`.

### Secretos opcionales para iOS

Si el certificado o el perfil de aprovisionamiento vencen, la build no interactiva falla. Para que EAS los renueve solo, cargá estos secretos con una API key de **equipo** de App Store Connect con rol Admin:

| Secreto | Contenido |
| --- | --- |
| `ASC_API_KEY_P8` | Contenido completo del archivo `.p8` |
| `ASC_KEY_ID` | Key ID de la API key |
| `ASC_ISSUER_ID` | Issuer ID |
| `APPLE_TEAM_ID` | Team ID de Apple Developer |

Si la cuenta de Apple no es de organización, definí la variable del repositorio `APPLE_TEAM_TYPE` con `INDIVIDUAL`.

## Reutilización aplicada

- Se adaptó el isotipo de la app anterior.
- Se trasladaron utilidades puras de email, DNI/CUIT, iniciales y enmascarado desde `magnate-mobile/utils/validators.ts`.
- Las primitivas visuales, la navegación y los formularios se reescribieron para NativeWind, React Navigation y el contrato de la nueva API.
- Los servicios ligados a Supabase, sus credenciales, migraciones, sesiones y funciones anteriores no se conectan desde este proyecto.

La especificación de producto, arquitectura y pantalla permanece en [`documents/magnate-mobile/`](../../documents/magnate-mobile/).
