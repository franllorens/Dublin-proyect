# Video 1: con personajes, en el restaurante

Formato: vertical 9:16, ~55 s, para Reels/TikTok/Shorts.

## Versión animada (hecha)

Composición `Personajes` en `src/Personajes.tsx`. Render: `out/video-personajes-resto-qr.mp4`.

- Personajes ilustrados en SVG y animados en Remotion (`src/people.tsx`): parpadean, hablan, caminan y reaccionan.
- Escenarios dibujados (`src/sets.tsx`): la trattoria, la cocina, el living de María y la entrada.
- Globos de diálogo que se escriben solos, textos tipo TikTok arriba y las pantallas reales de la app que salen del celular (`src/overlays.tsx`).
- Sonido sintetizado (`public/per/`): vals de trattoria con cuerdas pulsadas, efectos y "voces" de sílabas por personaje. Se regenera con `python3 tools/sonidos.py public/per 40`.
- Gancho: arranca con la torta en 3D apareciendo sobre la mesa, los dos sorprendidos y el texto "Clientes que vuelven solos".
- Voz en off de un locutor rioplatense (`public/per/vo0.wav` a `vo8.wav`, una por escena), generada con `openai/gpt-audio` (voz `ash`) por OpenRouter. Textos en `tools/locucion.txt`; para rehacer una: `python3 tools/locucion.py "texto" crudo.wav ash`, después recortar silencios, acelerar 1,1× y normalizar:
  `ffmpeg -i crudo.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.1,highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5,aresample=44100" -ac 2 public/per/voN.wav`.
  Si cambia la duración de una toma, ajustar su escena en `P_SCENES`. La música va baja (0,11) para que se entienda el locutor.
- Escena del Wi‑Fi y la tarjeta en el Wallet (después del QR): Tomás pide la clave del Wi‑Fi, María ya la copió y guarda la tarjeta en el Wallet. Va sin locutor porque la clave de OpenRouter no tenía saldo para otra toma (pide USD 0,50 libres para generar audio); los diálogos van en globos. Si se suma saldo, la frase prevista es: "Y de paso tiene el Wi‑Fi, la carta y su tarjeta de puntos en el Wallet… sin bajar ninguna app." (guardarla como `public/per/vo_wallet.wav` y ponerla en `VO[2]`).
- La protagonista se llama María porque las pantallas de la app dicen "Mary".

Render: `npx remotion render Personajes out/video-personajes-resto-qr.mp4` (en la nube, con `--browser-executable` apuntando al Chrome headless preinstalado).

## Versión con IA (opcional, pendiente)

Necesita una clave válida de Kie.ai; con ella, `generar.sh` genera los clips filmados.

## Personajes

- **María**: unos 28 años, pelo oscuro ondulado por los hombros, sweater de lana mostaza. La que usa la app.
- **Tomás**: unos 30, barba corta, camisa de jean clara. El amigo escéptico.
- **Lucas**: el mozo, unos 25, delantal negro, camisa blanca arremangada.
- **Lía**: la dueña de la trattoria "Nonna Lia", unos 60, pelo canoso recogido, anteojos, delantal bordó.

Lugar: trattoria cálida de Buenos Aires de noche, ladrillo a la vista, guirnaldas de luces, mesas de madera. Mesa 7 con un cartelito con QR.

## Escenas

| # | Tiempo final | Qué pasa | Diálogo (lo genera Veo) | Pantalla real que se superpone |
|---|---|---|---|---|
| 1 | 0–4 s | Gancho. María escanea el QR de la mesa 7, sorprendida. | María: "¿Me regalan una entrada? ¡Dale!" | `02_oferta` |
| 2 | 4–10 s | María apunta el celular a la mesa: en la pantalla aparece la torta en 3D sobre la mesa real. Tomás se asoma. | Tomás: "¡Pará! ¿Está en la mesa?" María: "Es la carta, en 3D." | clip `ar_cake.mp4` |
| 3 | 10–15 s | María toca "pedir". Corte a la cocina: la cocinera ve la comanda de la mesa 7 en la tablet. | Cocinera: "¡Mesa siete, marchando!" | `09_pedido_sent` |
| 4 | 15–20 s | Lucas apoya la torta de verdad donde estaba la de 3D. | Lucas: "La IA tenía razón con el postre, ¿no?" | — |
| 5 | 20–24 s | María paga con el celular y deja propina. A Lucas le vibra el celular y sonríe. | Lucas: "¡Gracias, chicos!" | `14_paid` |
| 6 | 24–29 s | Días después, en su casa, a María le llega un WhatsApp de Nonna Lia. Sonríe y le escribe a Tomás. | María (voz baja): "Entrada gratis... ¿volvemos el viernes?" | `18_wa` |
| 7 | 29–35 s | Vuelven al restó. Lía los recibe por su nombre, con la tablet del panel en la mano. Cierre en Remotion: "Un escaneo. Un cliente para siempre." | Lía: "¡María! Bienvenidos de nuevo." | `side_kpis` |

## Cómo se genera

1. Una hoja de personajes (Nano Banana Pro) para fijar las caras.
2. Un cuadro clave por escena (Nano Banana Pro con la hoja como referencia), 9:16.
3. Un clip de 8 s por escena con Veo 3.1 *fast* partiendo de su cuadro clave, con el diálogo en castellano rioplatense.
4. Edición en Remotion (`Personajes` en `src/`): se recorta cada clip a su mejor tramo, se suben los subtítulos y aparece la pantalla real de la app al lado del personaje.

Costo aproximado en Kie.ai: 7 clips de Veo 3.1 *fast* y unas 8 imágenes, del orden de unos pocos dólares. Confirmar en https://kie.ai/pricing antes de lanzar.

Las pantallas de celular que dibuja la IA salen ilegibles: por eso se tapan con las capturas reales de la app.
