# Restaurant QR Demo: contexto completo

Documento de traspaso para seguir este proyecto en Claude Code. Resume todo lo decidido en el chat donde se armó la demo (7–8 dic 2026). Leelo antes de tocar `site/index.html`.

## Qué es

Demo de venta de un **sistema de fidelización y pedidos con QR para restaurantes**, pensado como módulo "Restó" del CRM v3 de Workflowers. El comensal escanea el QR de la mesa y recorre un circuito que lo hace pedir más, pagar desde la mesa, dejar reseña y volver.

Origen: un reel de @TELOTREE ("Restaurant automation system", restó ficticio "Bella Casa") que muestra el circuito QR → oferta → código → menú con IA → reseña → recordatorios → puntos → referidos. La demo copia la idea del flujo, no el diseño ni la marca.

## Dónde está cada cosa

| Qué | Dónde |
| --- | --- |
| Demo (un solo HTML, sin build) | `site/index.html` |
| Modelos 3D descargados | `site/models/*.glb` |
| Modelos para la cámara AR (uno por plato, en metros) | `site/models/ar/<id>.glb` |
| Cabeceras para Cloudflare Pages | `site/_headers` |
| Deploy | Proyecto `resto-qr-workflowers` de Cloudflare Pages, https://resto-qr-workflowers.pages.dev, **conectado a GitHub**: cada push a `claude/friendly-mendel-t9zpm0` (su rama de producción) publica `restaurant-qr-demo/site` sin build. El nombre `restaurant-qr-demo` ya lo usa otra cuenta de Cloudflare. `.github/workflows/deploy-restaurant-demo.yml` queda como alternativa por wrangler (necesita los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`, que hoy no están). |
| Artefacto en inglés (público) | https://claude.ai/artifact/F5A3t2ydByjas8Xw8sawhV |
| Artefacto en español (versión vieja, sin pedido a cocina, sin pago ni AR) | https://claude.ai/artifact/StNGCeX7XkjsJPGXsyarE7 |
| Whiteboard con el plan (en español) | https://claude.ai/artifact/1nqZDT7yAwgxRGZP4a12jh |

`site/index.html` es la versión más nueva. Es la misma demo que el artefacto en inglés, más el botón de cámara AR real (ver abajo). El artefacto carga los modelos desde URLs `/_blob/...`; este archivo los carga desde `models/`.

## Cómo correrla

```bash
cd restaurant-qr-demo/site
python3 -m http.server 8080   # o cualquier servidor estático
```

Abrí http://localhost:8080. Hace falta un servidor porque los `.glb` se cargan por fetch (con `file://` no anda). Librerías por CDN: three.js r128 (cdnjs), `GLTFLoader` y `RoomEnvironment` de `three@0.128.0/examples/js` (jsDelivr), y `<model-viewer>` 4.0.0 (ajax.googleapis.com), que se carga recién al abrir la vista AR.

## Flujo del comensal (11 pasos, chips arriba)

1. **Escaneo**: tent de mesa con QR (mesa 7).
2. **Home de la mesa**: la primera pantalla después de escanear. Cabecera bordó de Nonna Lia y accesos a la carta (con 3D y la IA), el **Wi‑Fi** (un toque copia la contraseña, `WIFI` en el código), la **tarjeta de fidelidad** ("Add to Wallet"), "How was tonight?" y botones de reseña en Google, Instagram y pagar. Es la razón para escanear aunque no se pida nada. El pill "Table 7" de la cabecera vuelve a esta pantalla desde cualquier paso.
   - **Tarjeta en Apple Wallet (simulada)**: abre una vista tipo Wallet con la tarjeta (sellos de visitas, 8 de 8 = postre gratis; puntos; socio; el cupón y su código si ya dejó los datos; QR). "Add to Apple Wallet" la guarda con una animación; también está en la pantalla del cupón. Para hacerla real hace falta una cuenta de Apple Developer (USD 99/año) y un servidor que firme los `.pkpass`; Google Wallet tiene su equivalente. Una tarjeta real puede aparecer en la pantalla bloqueada cerca del restó y actualizarse sola.
3. **Oferta**: a los 1,6 s de entrar a la home (o al tocar el paso) aparece por encima "¿Querés una entrada gratis en tu próxima visita?".
4. **Datos**: nombre, WhatsApp, email opcional, cumpleaños y consentimiento explícito para recibir mensajes. Botón "Fill with sample details".
5. **Cupón**: código único (iniciales + 4 caracteres), válido 14 días.
6. **Carta con IA**: carta por categorías y chat con respuestas por reglas (alérgenos, sin gluten, vegetariano, pollo, recomendaciones). **No hay un LLM conectado.** Cada plato tiene "View on your table" (AR).
7. **Pedido**: "Send to kitchen now" o "I'll order with my server" (muestra la pantalla al mozo). Las tandas pasan solas de "Sent to kitchen" a "Preparing" y a "Served" (simulado con timers). **Upsell por pasos**: después de cada pedido la IA ofrece el siguiente: entrada → principal (con Malbec si pidió carne; risotto si todo fue vegetariano) → postre → café → "Anything else?" (limoncello). El botón "Order" manda el plato directo a cocina. "Not right now" deja de insistir hasta el próximo pedido.
8. **Pago y propina**: cuenta detallada, botón separado para la propina del mozo (Lucas: 10/15/18/20%, monto propio o nada) y botón de pago (tarjeta o billetera del celular, simulado). Si paga sin propina, puede dejarla después.
9. **Reseña**: estrellas y texto, se publica en Google **para todos** (sin filtrar por estrellas, porque Google lo prohíbe). Las de 3 o menos además le llegan al dueño en privado.
10. **WhatsApp**: mensajes automáticos (día 7 recordatorio, 7 días antes del cumpleaños, día 12 último aviso). Botón para adelantar al siguiente envío.
11. **Canje y puntos**: el código se valida en caja, suma 50 puntos (120 → 170), barra hacia un postre gratis (200) y oferta de "traé a un amigo" (15% para los dos).

## Panel del dueño (columna derecha; en celular, pestaña "Owner")

- Nota que explica cada paso, pensada para el pitch.
- KPIs: contactos captados, ingresos por upsell de IA, cupones canjeados, reseñas nuevas. Base de ejemplo más lo que pasa en la demo.
- **Live: table 7**: tandas con estado, total de la cuenta, upsells aceptados, propina, pagado o abierto.
- Validación de cupón en caja. Códigos de ejemplo: `SB-9QZ2`, `DF-2M7K`, `VR-3K6D` activos; `MR-4H8T` canjeado; `JP-5W8N` vencido.
- Próximos envíos automáticos, últimos contactos (el de la demo aparece resaltado) y comentarios privados.

## Vista AR ("menú 4D")

- Cada plato se ve en 3D sobre una mesa de madera, a tamaño real, con vapor en los platos calientes (eso es lo "4D"). Se gira arrastrando y se hace zoom con pinza o rueda. "Add to order" desde la misma vista.
- 21 platos usan **modelos de vista previa** armados con código (`buildDish(id)`, 1 unidad = 10 cm).
- 3 platos son **escaneos reales** de Poly Haven (CC0) y van primeros en la carta, en la categoría "From our bakery" (ids 26–28, marcados "Real scan"): `carrot_cake`, `strawberry_chocolate_cake` y `croissant`, empaquetados en `models/carrot_cake.glb`, `models/choc_cake.glb` y `models/croissant.glb` con texturas JPEG de 1024 px. Se muestran sobre un plato armado en código (opción `plate` de `GLBS`, radio en unidades). Elegidos de la galería de candidatos: https://claude.ai/artifact/FavPXRtRzBRnV63XRJHpXq (22 escaneos gratis; los 19 de Sketchfab, CC BY, piden cuenta para bajarlos).
- 4 platos usan **modelos 3D descargados** (`GLBS` en el código, escalados a medida real):
  - id 22 Marinated green olives: `IridescentDishWithOlives`, Khronos glTF-Sample-Assets, Eric Chadwick / Wayfair, CC BY 4.0
  - id 23 Lamb shish kebab: `shishkebab.glb`, repo google/model-viewer, Poly by Google, CC BY 2.0
  - id 24 Catch of the day: whole barramundi: `BarramundiFish`, Khronos, Microsoft, CC0
  - id 25 English breakfast tea: `DiffuseTransmissionTeacup`, Khronos, Poly Haven y Eric Chadwick, CC0
  - Se optimizaron con gltf-transform (texturas WebP 1024; la taza además simplificada). Los créditos están en la página; si se cambian los modelos, hay que actualizarlos.
- **Cámara real**: si la página no corre dentro de un iframe (`REAL` en el código), la vista AR muestra "See it on my real table". Abre `models/ar/<id>.glb` con `<model-viewer>` (`ar-modes="webxr quick-look scene-viewer"`, `ar-scale="fixed"`): WebXR en Android con ARCore, Scene Viewer en Android sin WebXR y Quick Look en iPhone (model-viewer arma el USDZ solo). Mientras dura la sesión AR, el `<model-viewer>` se hace visible para que se vea su botón de salir.
  - Los `models/ar/*.glb` se generan con `tools/export-ar-models.js` (Playwright sobre la página servida en local): cada plato exportado con `GLTFExporter` en metros, texturas JPEG de hasta 1024 px. Antes se exportaban en el navegador a una URL `blob:`, pero Scene Viewer es una app aparte y no puede abrir esas URLs: por eso ahora son archivos fijos. **Si cambia un plato en `buildDish` o en `GLBS`, hay que regenerar su archivo.**
  - Probado en Chromium (escritorio y Pixel 7 emulado): medidas correctas (burrata 0,28 m, kebab 0,34 m, pescado 0,55 m, té 0,155 m) y el intent de Scene Viewer con la URL del archivo. **Falta probarlo con la cámara de un celular real**, en iPhone y en Android.
- En el artefacto de claude.ai la cámara no está disponible: ahí la mesa es simulada.

## Decisiones de producto (del plan)

- Construirlo como **módulo del CRM v3** (reusa WhatsApp, colas BullMQ, multi-tenant y Flora), no como producto aparte.
- MVP en este orden: 1) QR + oferta + código + canje en caja; 2) secuencias de WhatsApp; 3) carta con IA (Flora + carta); 4) puntos y referidos. Pedido a cocina, pago y AR van después, como módulos que suman valor.
- WhatsApp en vez de SMS, con plantillas aprobadas, costo por mensaje trasladado al restó y opt-in explícito (Ley 25.326 en Argentina).
- Integración con comandera/POS: lo más caro, se cobra aparte.
- Precio sugerido: setup + USD 99–149/mes + WhatsApp al costo. Pitch: "Un escaneo, un cliente para siempre."
- Modelos 3D reales para producción: escanear los 5–8 platos más vendidos con fotogrametría desde el celular, limpiar y alivianar; se cobra como servicio (por plato o por carta).

## Pendientes

- Probar la cámara AR en iPhone y Android sobre la URL de Pages.
- Reemplazar los modelos descargados por escaneos de platos reales (exportar `.glb`, agregarlos a `GLBS` con su `w` en unidades y su `size`).
- Portar todo a la demo en español (o hacer la página bilingüe).
- Conectar la carta con IA a un LLM real (hoy es `answer(q)` por reglas).
- Pasar la demo a algo mantenible (componentes, datos en JSON) si se va a convertir en producto.

## Notas técnicas

- Todo el estado vive en el objeto `S`. `render()` redibuja el celular (`#scr`) y el panel (`renderSide()`) en cada cambio, y conserva el foco, el texto escrito y el scroll.
- La vista AR (`#arv`) está fuera de `#scr`, así los re-render no la destruyen.
- Datos de ejemplo: carta (`MENU`), contactos (`SEED`), notas por paso (`NOTES`). Todo es inventado salvo los créditos de los modelos.

## Videos para redes (`video/`)

Proyecto de Remotion con dos composiciones verticales (1080×1920):

- `SaasDemo`: demo SaaS de ~40 s con capturas reales de la app. Render en `video/out/demo-saas-resto-qr.mp4`.
- `Personajes`: video animado de ~55 s con locutor en off y personajes ilustrados en la trattoria (María, Tomás, el mozo Lucas, la cocinera y Lía, la dueña), con las pantallas reales de la app. Render en `video/out/video-personajes-resto-qr.mp4`. Guion y detalles en `video/personajes/GUION.md`.

`out/` y `node_modules/` no se suben. En la nube, renderizar con `--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`.
