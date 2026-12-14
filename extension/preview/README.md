# Visual harness

Vista local para revisar la interfaz de **YouTube Music Portraits Pro** sin depender de YouTube Music ni de Computer Use.

## Comandos

Desde la raíz del repo:

```powershell
npm run preview:generate --workspace extension
npm run preview:capture --workspace extension
```

`preview:generate` extrae `portraitStyles` desde `extension/src/styles.ts` y genera:

```text
extension/preview/index.html
```

`preview:capture` abre ese HTML con Brave/Chromium vía `playwright-core` y genera capturas para:

- `player`
- `queue`
- `portraits`
- `rich`
- `chapters`
- `lyrics`
- `reverb`

Salida:

```text
extension/preview/screenshots/
```

## Targets reales de YouTube Music

Los targets repetibles viven en:

```text
extension/preview/test-targets.json
```

Targets guardados:

- `desierto-babi` → validar letras, portadas y reproductor.
- `liquicity-yearmix-2015` → validar capítulos, timeline, loops y audio FX.

Para capturarlos con Brave aislado y la extensión cargada:

```powershell
npm run build --workspace extension
npm run preview:capture-targets --workspace extension
```

Salida:

```text
extension/preview/screenshots/targets/
```

Nota: el navegador aislado puede no reproducir por login/autoplay, pero sirve para abrir siempre los mismos enlaces y comparar layout.

### Validación de target

`preview:capture-targets` no acepta una captura solo por abrir la URL: espera que el overlay de la extensión muestre el título/artista esperado. Si no coincide, guarda `*-mismatch.png` y lo registra en `target-capture-report.json`.

Podés revisar el reporte en:

```text
extension/preview/screenshots/targets/target-capture-report.json
```

## Por qué existe

El overlay real depende de YouTube Music, Shadow DOM y estado dinámico. Este harness permite pulir layout, espaciados, overflow, tabs y jerarquía visual con datos mock, usando los estilos reales de la extensión.

Después de un cambio visual importante, validá así:

1. `npm run preview:capture --workspace extension`
2. Revisá las capturas generadas.
3. Recién después probá en YouTube Music real o con `preview:capture-targets`.
