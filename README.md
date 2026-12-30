# Carnaval en vivo

Prototipo web para el Carnaval de Negros y Blancos: se abre la cámara, se apunta a algo y le brota encima una animación.

## Probarlo

```bash
npm install
```

```bash
npm run dev
```

En el computador abre `https://localhost:5173`. En el celular, conectado al mismo wifi, abre la dirección `https://192.168…` que aparece en la terminal y acepta el aviso del certificado (es local). El navegador solo presta la cámara en páginas `https`.

`npm run build` deja la versión para publicar en `dist/`; sirve en cualquier hosting estático con https.

## Cómo funciona

| Pieza | Archivo | Tecnología |
| --- | --- | --- |
| Animaciones | `src/espectaculos/` | Three.js, todo dibujado por código |
| Reconocer objetos | `src/detector.ts` | MediaPipe (80 clases, corre en el dispositivo) |
| Pegarse a lo que sea | `src/seguidor.ts` | Comparación de imagen cuadro a cuadro |
| Música | `src/musica.ts`, `src/ritmo.ts` | «Un pasito de Carnaval», de Amaru de Colombia; los golpes medidos marcan el paso del ave |
| Video para compartir | `src/grabador.ts` | 10 segundos de cámara, animación y música |
| Cámara, foto, botones | `src/main.ts` | API del navegador, TypeScript, Vite |

El video no sale del dispositivo.

Para agregar una escena, crea un archivo en `src/espectaculos/` que devuelva `{ grupo, actualizar }` y súmalo a la lista de `src/espectaculos/index.ts`.

`public/models/efficientdet_lite0.tflite` es el modelo EfficientDet-Lite0 publicado por Google para MediaPipe.

«Un pasito de Carnaval» es de Amaru de Colombia y se usa aquí con permiso; no se puede reutilizar sin el suyo. El archivo `public/musica/un-pasito-de-carnaval.mp3` se preparó desde el original así:

```bash
ffmpeg -i original.mp3 -t 198.312 -af "afade=t=out:st=196.3:d=2,volume=-1.5dB" -ac 1 -ar 44100 -b:a 112k public/musica/un-pasito-de-carnaval.mp3
```

## La pintica

Escena de la página principal que pinta la cara con la cámara frontal (hasta 4 caras). Los diseños están en `src/espectaculos/pintica.ts`; la malla de la cara (`src/malla-cara.json`) y el modelo (`public/models/face_landmarker.task`) son de MediaPipe. El video no sale del celular.

## Página /lukas

Otra página, con su propio diseño, donde se juega con los muñequitos de la maqueta.

- `lukas/index.html` y `src/lukas/`: la página. `titere.ts` anima cada muñequito como una marioneta de piezas; `piezas.ts` dice cómo está cortado y dónde gira cada pieza (va con los archivos `-p.webp`); `reparto.ts` tiene los datos de cada personaje; `actos.ts` es el guion de cada escena (quién hace qué y cuándo); `guardian.ts` lee el cuerpo de la persona (MediaPipe, sin que el video salga del celular) y hace que el guardián lo imite; `ornamentos.ts` dibuja en vector las volutas, guirnaldas, cenefas, órbitas y el Sol de los Pastos de fondos y marcos; `armado.ts` los arma con el scroll; `video.ts` reescribe cada grabación con su duración y tiempos correctos (Safari a veces los deja mal); `ritual.ts` tiene lo que pasa con cada gesto (siembra, amigos, semilla, noche, soplo y salto); `arbol.ts` hace el tronco, las ramas y las raíces; `fondos.ts` es el decorado; `marcos.ts` dibuja los marcos de la cabina de fotos (para agregar uno, suma una entrada en `MARCOS`) y `follaje.ts` pinta sus hojas, flores y adornos.
- `public/lukas/`: recortes (`nombre.webp`) y su relieve (`nombre-z.webp`).
