# YouTube Music Portraits

Extensión para personalizar YouTube Music: reproductor con vinilo y espectro, cola y playlists rápidas, portadas propias por canción, álbum, artista o género, capítulos con loops, letras sincronizadas, reverb y sonidos de ambiente. Un companion local publica lo que suena en Discord Rich Presence y puede reconocer canciones por audio.

**Tecnologías:** TypeScript, esbuild, Shadow DOM, Native Messaging, Discord RPC, Zod, Vitest · **Tests:** 173 · Monorepo con npm workspaces

| Reproductor | Cola |
|---|---|
| ![Reproductor](docs/capturas/player.jpg) | ![Cola](docs/capturas/queue.jpg) |
| **Portadas** | **Capítulos** |
| ![Portadas](docs/capturas/portraits.jpg) | ![Capítulos](docs/capturas/chapters.jpg) |

![Reverb y espectro](docs/capturas/reverb.jpg)

<sub>Capturas generadas con `npm run preview:capture --workspace extension`, con datos de ejemplo y los estilos reales de la extensión.</sub>

## Estructura

- `extension/`: extensión Chromium Manifest V3 con TypeScript y esbuild.
- `companion/`: host local para Native Messaging.
- `packages/contracts/`: contratos compartidos y resolución de portraits.

## Estado actual: v1.0 estable

La v1 agrega orden manual de reglas, backups JSON versionados, control de almacenamiento,
validación de imágenes, asistente de instalación y detección resiliente de YouTube Music
con selectores alternativos y Media Session.

La portada original de YouTube Music se usa en Discord cuando no existe una imagen
personalizada, y los eventos de reproducción o búsqueda recalculan los timestamps sin
duplicar actualizaciones causadas por mutaciones del DOM.

- Detecta canción, artista, álbum, duración y posición desde YouTube Music.
- Inyecta una tarjeta y un drawer aislados mediante Shadow DOM dentro de YouTube Music.
- Incluye un editor completo de portraits por canción, álbum, artista, género o fallback.
- Incluye reglas automáticas por título, artista, álbum, género o cualquier campo.
- Las reglas sólo actúan cuando no existe una asignación explícita; el orden es asignación → regla → fallback.
- Mantiene un historial local de las últimas 200 reproducciones y el portrait utilizado.
- Incluye diagnóstico de Native Messaging y del modo de publicación de Discord.
- Importa enlaces de Spotify mediante oEmbed y abre la búsqueda equivalente en YouTube Music.
- Acepta imágenes locales para la interfaz y URL HTTPS/asset para Discord.
- En Discord Developer Portal intercepta la selección de assets para ofrecer recorte cuadrado,
  arrastre, zoom y vista previa local antes de confirmar la subida en Discord.
- Sincroniza los assets visibles del Discord Developer Portal para elegirlos desde el drawer incrustado.
- Guarda configuración y canción actual en `storage.local`.
- Envía `Listening` a Discord mediante RPC local y limpia la presencia al pausar.
- Incluye Native Messaging, empaquetado SEA para Windows e instalador para Chrome/Brave.

## Configuración de Discord

1. Creá una aplicación en [Discord Developer Portal](https://discord.com/developers/applications).
2. Copiá su **Application ID**.
3. Si usarás claves de assets, subí las imágenes en la sección Rich Presence de la aplicación.
   La extensión prepara un PNG de 1024×1024 dentro del portal sin acceder a credenciales.
4. Para imágenes variables también podés guardar una URL HTTPS en cada portrait.

El `clientId` es un identificador público; nunca guardes el Client Secret en este proyecto.

## Instalación local manual

La extensión funciona en cualquier sistema; el companion y su instalador están pensados para Windows.

```powershell
# 1. Generar extensión
npm run build --workspace @music-portraits/extension

# 2. Cargar extension/dist como extensión sin empaquetar en Brave o Chrome

# 3. Crear el executable del companion
npm run package --workspace @music-portraits/companion

# 4. Registrar Native Messaging (reemplazar valores)
.\companion\scripts\install-native-host.ps1 `
  -ExtensionId "ID_DE_LA_EXTENSION" `
  -DiscordClientId "APPLICATION_ID_DE_DISCORD" `
  -AcoustIdClientKey "CLIENT_KEY_REGISTRADA" `
  -FpcalcPath "C:\Tools\Chromaprint\fpcalc.exe" `
  -Browser Both
```

El reconocimiento gratuito requiere **uso no comercial**, registrar tu propia aplicación en
[AcoustID](https://acoustid.org/webservice), instalar `fpcalc` de Chromaprint y configurar su ruta.
El proyecto no descarga ni distribuye binarios no verificados y no incluye una client key compartida.
El WebM de 30 segundos se decodifica localmente con `fpcalc`: solo `duration` y el fingerprint
compacto se envían a AcoustID; el audio crudo no sale de tu equipo.

AudD sigue disponible como proveedor pago opcional. Para usarlo como único proveedor, ejecutá el
instalador solo con `-AuddApiToken`. Para permitirlo como fallback **explícito** de AcoustID, agregá
`-AuddApiToken "API_TOKEN_DE_AUDD" -EnableAuddFallback`. Sin ese switch no hay fallback pago.
El instalador conserva la configuración de reconocimiento existente cuando se vuelve a ejecutar sin
parámetros nuevos.

También podés configurar el companion exclusivamente mediante variables de entorno:

```powershell
$env:MUSIC_PORTRAITS_ACOUSTID_CLIENT_KEY = 'CLIENT_KEY_REGISTRADA'
$env:MUSIC_PORTRAITS_FPCALC_PATH = 'C:\Tools\Chromaprint\fpcalc.exe'

# Opcional y pago; solo habilita fallback cuando se define explícitamente:
$env:MUSIC_PORTRAITS_AUDD_API_TOKEN = 'API_TOKEN_DE_AUDD'
$env:MUSIC_PORTRAITS_RECOGNITION_FALLBACK = 'audd'
```

Las claves y rutas viven únicamente en el companion (`config.json`/entorno), nunca en storage ni en
los artefactos compilados de la extensión.
Después reiniciá Discord y el navegador.

## Comandos

```bash
npm install
npm test
npm run typecheck
npm run build --workspace @music-portraits/extension
npm run package --workspace @music-portraits/companion   # Windows
```

## Prioridad de portraits

La resolución es determinística:

```text
canción > álbum > artista > género > regla automática > predeterminado
```

Entre varias reglas se utiliza la primera coincidencia visible en la lista.

Una imagen local puede mostrarse dentro de YouTube Music. Para que Discord la publique, además debe tener una URL HTTPS o una clave de asset de la aplicación.

## Origen

Código reconstruido el 13/12/2026 a partir del historial de desarrollo con Codex, porque no se conservó la carpeta original. Pasan el typecheck y los 173 tests. No se recuperaron las capturas ni el `package-lock.json` original; `discord-api-types` se añadió a mano al companion. Algunos iconos de texto perdidos se restauraron desde el mismo historial.

## Licencia

[MIT](LICENSE).
