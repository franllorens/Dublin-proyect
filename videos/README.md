# Fallow Club videos (Remotion)

Four 1920×1080, 30 fps videos that pitch the system to Fallow:

| Composition | What it is | Length |
| --- | --- | --- |
| `SaasDemo-EN` / `SaasDemo-ES` | Product demo set over one day at the hatch (12:20 → 18:00). On-screen copy and music, no narration. | 77.5 s |
| `Story-EN` / `Story-ES` | Aoife's story told by a narrator, with characters: queue → order ahead → Wallet card → scan and stamp → Instagram story stamp → free coffee → owner message → the maths → offer. | ~97 s / ~93 s |

Every product shot is a real screen recording of the live demo (`public/rec`). The characters, the sets and the €800 example are illustrative; the maths is labelled "Example" on screen.

## Run

```bash
npm install
npx remotion studio
```

Render (in the cloud container, point Remotion at the preinstalled browser):

```bash
npx remotion render Story-EN out/Story-EN.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
```

## Where things live

- `src/saas/SaasDemo.tsx`: the demo. Scene lengths are in `SAAS_SCENES`.
- `src/story/Story.tsx`: the story. Each scene lasts as long as its voice line plus one second. Subtitles come from the same text.
- `src/story/Person.tsx`, `src/story/Sets.tsx`, `src/story/Trailer.tsx`: the cast, the office and the trailer (ported from the site).
- `src/i18n.ts`: all on-screen copy, in English and Spanish.
- `public/rec`: screen recordings of the site, `/staff` and `/owner`, with `.json` timing marks.
- `public/vo`: narration, generated locally with Kokoro (`scripts/tts_local.py`, script in `scripts/vo.json`).
- `public/music`: background music (`saas.mp3`, `story-loop.mp3`).
- `public/fonts`: Fraunces, Antonio and Instrument Sans, loaded locally.

To change a line of narration, edit `scripts/vo.json` and run `python3 -I scripts/tts_local.py en s03-order`. The story's timing follows the new length automatically.
