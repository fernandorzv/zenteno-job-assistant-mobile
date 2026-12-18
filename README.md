# Zenteno Job Assistant Mobile

App Android que recibe en tiempo real las acciones de empleo —entrevistas, pruebas técnicas, códigos de verificación, ofertas y mensajes de reclutadores— detectadas por Zenteno Job Assistant.

[![CI](https://github.com/fernandorzv/zenteno-job-assistant-mobile/actions/workflows/ci.yml/badge.svg)](https://github.com/fernandorzv/zenteno-job-assistant-mobile/actions/workflows/ci.yml)

## Arquitectura

```mermaid
flowchart LR
    Gmail --> Clasificador[Clasificador<br/>Google Apps Script]
    Clasificador --> Notificador[Notificador<br/>Apps Script]
    Notificador --> FCM[Firebase Cloud Messaging]
    FCM --> App[App móvil<br/>Expo]
    Notificador --> Acciones[Pestaña Acciones<br/>Google Sheets]
    Acciones --> Extension[Extensión ZJA<br/>Chrome, aviso en PC]
```

El clasificador procesa los correos de Gmail y determina si contienen una acción de empleo. El notificador envía los avisos a la app mediante Firebase Cloud Messaging y registra las acciones en la pestaña Acciones de Google Sheets. La extensión ZJA de Chrome usa esa pestaña para mostrar avisos en la PC.

## Funcionalidad actual

- Recepción de notificaciones push mediante Firebase Cloud Messaging (FCM), con el canal Android `acciones`.
- Lista local de acciones con estado `nueva` o `atendida`, guardada en AsyncStorage y limitada a las 100 acciones más recientes.
- Acceso al correo correspondiente en Gmail desde cada acción.
- Pantalla Ajustes con el token del dispositivo y un botón para copiarlo.

## Contrato del aviso FCM

Los campos se reciben dentro de `data`. Todos los valores se representan como cadenas; `pasos` contiene un arreglo serializado como JSON.

| Campo | Valor o formato |
| --- | --- |
| `v` | Versión del contrato: `"1"` |
| `id` | Identificador con formato `origen:número` |
| `tipo` | Uno de los tipos válidos indicados abajo |
| `motivo` | Motivo de la acción |
| `remitente` | Remitente del correo |
| `empresa` | Empresa asociada, si está disponible |
| `asunto` | Asunto del correo |
| `pasos` | Arreglo de cadenas codificado como JSON string |
| `enlace` | URL que comienza con `https://mail.google.com/` |
| `fecha` | Fecha de la acción |

Tipos válidos: `ENTREVISTA`, `PRUEBA_TECNICA`, `VERIFICACION`, `OFERTA`, `DOCUMENTOS`, `MENSAJE_RECLUTADOR` y `OTRO`. Los valores se definen y validan en [`apps/mobile/src/acciones.ts`](apps/mobile/src/acciones.ts).

## Stack

Versiones declaradas en [`apps/mobile/package.json`](apps/mobile/package.json):

- Expo SDK `~58.1.4` (development build con `expo-dev-client`).
- React Native `0.88.2` y TypeScript `~6.0.3`.
- Expo Router `~58.1.1`, Expo Notifications `~58.1.12` y AsyncStorage `2.2.0`.
- Jest con `jest-expo` `~58.0.17` y React Native Testing Library `^14.1.1`.
- ESLint `^9.0.0` y GitHub Actions para CI.

## Estructura del repositorio

- `apps/mobile/`: aplicación Android desarrollada con Expo.
- `services/` e `infra/`: espacios reservados para el backend en AWS.

## Cómo correr en Windows

La CI usa Node 22. Para compilar la app Android se requiere JDK 17 y Android SDK, que se puede instalar mediante las herramientas de línea de comandos del SDK. No es necesario instalar Android Studio.

1. Coloca tu propio `google-services.json` en `apps/mobile/`. El archivo está en `.gitignore` y no se versiona.
2. Desde PowerShell, instala dependencias:

   ```powershell
   cd apps/mobile
   npm install
   ```

3. Solo si cambias la configuración nativa, regenera Android:

   ```powershell
   npx expo prebuild --platform android --clean
   ```

4. Conecta un dispositivo por USB con depuración USB activada, o empareja y conecta por depuración inalámbrica con `adb pair` y `adb connect`. Luego ejecuta:

   ```powershell
   npx expo run:android
   ```

5. Para el uso diario después de instalar el development build, inicia Expo:

   ```powershell
   npx expo start
   ```

## Seguridad

`google-services.json`, las llaves de cuentas de servicio y los tokens no se versionan. El envío a FCM se realiza desde el servidor, con las credenciales guardadas en las propiedades del script.

## Roadmap

- Sincronizar el estado «Atendida» con el backend.
- Implementar el backend en AWS con SNS, Lambda con FastAPI, DynamoDB y SAM.
- Agregar capturas de pantalla.
