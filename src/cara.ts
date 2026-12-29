import { FaceLandmarker } from '@mediapipe/tasks-vision';

/** 478 puntos por cara, hasta 4 caras. Corre en el celular: el video no sale de ahí. */
export async function crearCaras() {
  const raiz = new URL('./', document.baseURI).href;
  const d = await FaceLandmarker.createFromOptions(
    { wasmLoaderPath: raiz + 'wasm/vision_wasm_internal.js', wasmBinaryPath: raiz + 'wasm/vision_wasm_internal.wasm' },
    { baseOptions: { modelAssetPath: raiz + 'models/face_landmarker.task', delegate: 'CPU' }, runningMode: 'VIDEO', numFaces: 4 });
  return (v: HTMLVideoElement, ms: number) => d.detectForVideo(v, ms).faceLandmarks;
}
