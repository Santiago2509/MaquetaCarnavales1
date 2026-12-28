// Deja el motor de MediaPipe junto a la app para no depender de un CDN.
import { cpSync, mkdirSync } from 'node:fs';
const origen = 'node_modules/@mediapipe/tasks-vision/wasm/';
mkdirSync('public/wasm', { recursive: true });
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) cpSync(origen + f, 'public/wasm/' + f);
