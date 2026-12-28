import { ObjectDetector } from '@mediapipe/tasks-vision';

export interface Caja { x: number; y: number; w: number; h: number; clase: string; nota: number }

/** Reconoce 80 tipos de objetos cotidianos. Todo corre en el celular: el video nunca sale de él. */
export async function crearDetector() {
  const raiz = new URL('./', document.baseURI).href;
  const wasm = { wasmLoaderPath: raiz + 'wasm/vision_wasm_internal.js', wasmBinaryPath: raiz + 'wasm/vision_wasm_internal.wasm' };
  const d = await ObjectDetector.createFromOptions(wasm, {
    baseOptions: { modelAssetPath: raiz + 'models/efficientdet_lite0.tflite', delegate: 'CPU' },
    runningMode: 'VIDEO', scoreThreshold: 0.35, maxResults: 6,
  });
  return (video: HTMLVideoElement, ms: number): Caja[] =>
    d.detectForVideo(video, ms).detections.flatMap((r) => r.boundingBox ? [{
      x: r.boundingBox.originX + r.boundingBox.width / 2, y: r.boundingBox.originY + r.boundingBox.height / 2,
      w: r.boundingBox.width, h: r.boundingBox.height, clase: r.categories[0].categoryName, nota: r.categories[0].score,
    }] : []);
}

const ES: Record<string, string> = { person: 'una persona', bicycle: 'una bici', car: 'un carro', motorcycle: 'una moto', bus: 'un bus', truck: 'un camión', bench: 'una banca', bird: 'un ave', cat: 'un gato', dog: 'un perro', horse: 'un caballo', cow: 'una vaca', backpack: 'una maleta', umbrella: 'un paraguas', handbag: 'un bolso', tie: 'una corbata', suitcase: 'una maleta', 'sports ball': 'un balón', bottle: 'una botella', 'wine glass': 'una copa', cup: 'una taza', fork: 'un tenedor', knife: 'un cuchillo', spoon: 'una cuchara', bowl: 'un plato', banana: 'un banano', apple: 'una manzana', orange: 'una naranja', pizza: 'una pizza', cake: 'una torta', chair: 'una silla', couch: 'un sofá', 'potted plant': 'una planta', bed: 'una cama', 'dining table': 'una mesa', tv: 'una pantalla', laptop: 'un portátil', mouse: 'un ratón', remote: 'un control', keyboard: 'un teclado', 'cell phone': 'un celular', book: 'un libro', clock: 'un reloj', vase: 'un florero', scissors: 'unas tijeras', 'teddy bear': 'un peluche' };
export const enEspanol = (clase: string) => ES[clase] ?? 'algo';
