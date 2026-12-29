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
| Música | `src/musica.ts`, `src/ritmo.ts` | Ritmo original en 6/8 sintetizado por código; marca el paso del ave |
| Video para compartir | `src/grabador.ts` | 10 segundos de cámara, animación y música |
| Cámara, foto, botones | `src/main.ts` | API del navegador, TypeScript, Vite |

El video no sale del dispositivo.

Para agregar una escena, crea un archivo en `src/espectaculos/` que devuelva `{ grupo, actualizar }` y súmalo a la lista de `src/espectaculos/index.ts`.

`public/models/efficientdet_lite0.tflite` es el modelo EfficientDet-Lite0 publicado por Google para MediaPipe.
