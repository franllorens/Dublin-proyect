#!/usr/bin/env bash
# Genera la hoja de personajes, un cuadro clave por escena y un clip de 8 s por escena.
# Uso: GENMEDIA=/ruta/a/genmedia.py ./generar.sh
# Necesita una clave valida de Kie.ai (o FAL_KEY) en el .env de la skill ai-media-gen.
set -euo pipefail
cd "$(dirname "$0")"
G="python3 ${GENMEDIA:?Defini GENMEDIA con la ruta a genmedia.py}"
mkdir -p frames clips

LUGAR="cozy Italian trattoria 'Nonna Lia' in Buenos Aires at night, exposed brick walls, warm string lights, wooden tables, soft bokeh, warm tungsten light, 35mm lens, shallow depth of field, realistic, natural skin, editorial look"
SOFIA="Maria, a woman around 28 with dark wavy shoulder-length hair and a mustard knit sweater"
TOMAS="Tomas, a man around 30 with a short beard and a light denim shirt"
LUCAS="Lucas, a waiter around 25 with a black apron and a white shirt with rolled sleeves"
LIA="Lia, the owner, a warm woman around 60 with grey hair in a bun, glasses and a burgundy apron"

# 1) Hoja de personajes
$G image --model nano-banana-pro --aspect-ratio 16:9 --resolution 2K --out frames/ --json \
  --prompt "Character reference sheet, four people standing side by side on a neutral warm background, full body and clear faces: $SOFIA; $TOMAS; $LUCAS; $LIA. Photorealistic, consistent lighting." > frames/personajes.json
REF=$(python3 -c "import json;print(json.load(open('frames/personajes.json'))['files'][0])")

frame () { # $1 nombre, $2 prompt
  $G image --model nano-banana-pro --aspect-ratio 9:16 --resolution 2K --out frames/ --json --ref "$REF" \
    --prompt "Use the reference sheet only for the faces and clothes. $2 Setting: $LUGAR." > "frames/$1.json"
}
clip () { # $1 nombre, $2 prompt de movimiento y dialogo
  IMG=$(python3 -c "import json;print(json.load(open('frames/$1.json'))['files'][0])")
  $G video --model veo-3.1 --quality fast --duration 8 --aspect-ratio 9:16 --resolution 1080p --out clips/ --json \
    --first-frame "$IMG" --prompt "$2 Dialogue in Rioplatense Spanish (Buenos Aires accent). Ambient restaurant sound, soft chatter, cutlery. No music." > "clips/$1.json"
}

frame e1 "Close-up of $SOFIA at table 7 holding her phone over a small white table tent with a black QR code and the text 'Mesa 7'; the phone screen glows red. Her friend $TOMAS sits across, blurred."
frame e2 "Over-the-shoulder shot from behind $SOFIA: she holds her phone above the empty wooden table, and on the phone screen a realistic strawberry chocolate cake appears sitting on the real table through the camera view. $TOMAS leans in, amazed."
frame e3 "Open kitchen of the trattoria: a cook in a white jacket looks at a tablet mounted on the wall showing a new order for 'Mesa 7', copper pans and flames in the background."
frame e4 "$LUCAS places a real strawberry chocolate cake topped with fresh strawberry slices and chocolate shavings on a white plate in the middle of the table, in front of $SOFIA and $TOMAS who smile."
frame e5 "$SOFIA taps her phone to pay at the table; in the background $LUCAS glances at his own phone and smiles."
frame e6 "$SOFIA at home on a sofa in the evening, cozy living room, warm lamp light, looking at her phone with a smile as a message arrives."
frame e7 "$LIA stands at the trattoria entrance holding a tablet and warmly greets $SOFIA and $TOMAS as they walk in."

clip e1 "Maria scans the QR code, her eyes widen, she smiles and says: \"¿Me regalan una entrada? ¡Dale!\" Slow push-in."
clip e2 "The cake on the phone screen slowly rotates. Tomas leans closer and says: \"¡Pará! ¿Está en la mesa?\" Maria laughs: \"Es la carta, en 3D.\""
clip e3 "The tablet chimes, the cook reads it and calls out: \"¡Mesa siete, marchando!\" then starts plating. Handheld camera."
clip e4 "Lucas sets the cake down and says with a grin: \"La IA tenía razón con el postre, ¿no?\" Maria and Tomas laugh."
clip e5 "Maria taps pay on her phone; Lucas feels his phone buzz, looks at it, smiles and says: \"¡Gracias, chicos!\""
clip e6 "Her phone buzzes, she reads the message, smiles and says softly: \"Entrada gratis... ¿volvemos el viernes?\" and starts typing."
clip e7 "Lia smiles, opens her arms and says: \"¡María! Bienvenidos de nuevo.\" Camera slowly dollies back."
echo "Listo: cuadros en frames/, clips en clips/"
