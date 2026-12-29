export const DURACION = 10;
const TIPOS = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'];

/** Junta cámara, animación y música en un solo video. */
export class Grabador {
  constructor(private duracion = DURACION) {}
  lienzo = document.createElement('canvas');
  ctx = this.lienzo.getContext('2d', { alpha: false })!;
  private rec: MediaRecorder | null = null; private inicio = 0; private pistas: MediaStreamTrack[] = [];
  static disponible = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
  get activo() { return !!this.rec; }
  get segundos() { return this.rec ? Math.floor((performance.now() - this.inicio) / 1000) : 0; }
  get avance() { return this.rec ? Math.min(1, (performance.now() - this.inicio) / 1000 / this.duracion) : 0; }

  empezar(ancho: number, alto: number, audio: MediaStreamTrack | null, listo: (v: File | null) => void) {
    const w = 720, h = Math.round((w * alto) / ancho / 2) * 2, k = Math.min(1, 1600 / h);
    this.lienzo.width = Math.round((w * k) / 2) * 2; this.lienzo.height = Math.round((h * k) / 2) * 2;
    const flujo = this.lienzo.captureStream(30); this.pistas = flujo.getVideoTracks();
    if (audio) flujo.addTrack(audio);
    const tipo = TIPOS.find((t) => MediaRecorder.isTypeSupported(t));
    const r = new MediaRecorder(flujo, { mimeType: tipo, videoBitsPerSecond: 6_000_000 }), trozos: Blob[] = [];
    r.ondataavailable = (e) => { if (e.data.size) trozos.push(e.data); };
    r.onstop = () => {
      this.pistas.forEach((p) => p.stop());
      const t = (r.mimeType || tipo || 'video/mp4').split(';')[0], b = new Blob(trozos, { type: t });
      listo(b.size ? new File([b], `carnaval-en-vivo.${t.includes('mp4') ? 'mp4' : 'webm'}`, { type: t }) : null);
    };
    r.start(1000);
    this.rec = r; this.inicio = performance.now();
  }
  parar() { const r = this.rec; this.rec = null; if (r && r.state !== 'inactive') r.stop(); }
}
