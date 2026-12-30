/** Safari graba el MP4 por pedazos y a veces sin duración o con tiempos absurdos. Aquí se reescribe, sin perder calidad, con todo en su sitio. */
import { BlobSource, BufferTarget, EncodedAudioPacketSource, EncodedPacketSink, EncodedVideoPacketSource, Input, MP4, Mp4OutputFormat, Output, QTFF, WEBM, WebMOutputFormat, type EncodedPacket, type InputTrack } from 'mediabunny';

const SALTO = 3; // segundos sin nada que ya no son normales

export async function arreglarVideo(f: File): Promise<File> {
  const entrada = new Input({ source: new BlobSource(f), formats: [MP4, QTFF, WEBM] });
  try {
    const leer = async (p: InputTrack) => {
      const s = new EncodedPacketSink(p), l: EncodedPacket[] = []; for (let q = await s.getFirstPacket(); q; q = await s.getNextPacket(q)) l.push(q);
      // Tiempo de cada trozo contado desde el primero, saltándose los huecos imposibles
      let quita = l[0]?.timestamp ?? 0, antes = quita, normal = 1 / 30;
      const t = l.map((q) => { const d = q.timestamp - antes; if (Math.abs(d) > SALTO) quita += d - normal; else if (d > 0) normal = d; antes = q.timestamp; return q.timestamp - quita; });
      return { l, t, inicio: l[0]?.timestamp ?? 0 };
    };
    const v = await entrada.getPrimaryVideoTrack(), a = await entrada.getPrimaryAudioTrack(); if (!v) return f;
    const mp4 = f.type.includes('mp4'), destino = new BufferTarget(), salida = new Output({ target: destino, format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat() });
    const V = await leer(v), A = a && await leer(a), cv = await v.getDecoderConfig(), ca = a && await a.getDecoderConfig(), kv = await v.getCodec(), ka = a && await a.getCodec();
    if (!V.l.length || !cv || !kv) return f;
    const pv = new EncodedVideoPacketSource(kv), pa = A?.l.length && ca && ka ? new EncodedAudioPacketSource(ka) : null;
    salida.addVideoTrack(pv); if (pa) salida.addAudioTrack(pa); await salida.start();
    // Imagen y sonido conservan su desfase real si es creíble
    const dif = pa ? A!.inicio - V.inicio : 0, atraso = Math.abs(dif) < SALTO ? dif : 0, sv = Math.max(0, -atraso), sa = Math.max(0, atraso);
    const poner = async (P: typeof V, suma: number, da: (q: EncodedPacket, i: number) => Promise<void>) => { for (let i = 0; i < P.l.length; i++) { const q = P.l[i], sig = P.t[i + 1] - P.t[i], d = q.duration > 0 && q.duration < SALTO ? q.duration : sig > 0 ? sig : 1 / 30; await da(q.clone({ timestamp: Math.max(0, P.t[i] + suma), duration: d }), i); } };
    await Promise.all([
      poner(V, sv, (q, i) => pv.add(q, i ? undefined : { decoderConfig: cv })).then(() => pv.close()),
      pa && poner(A!, sa, (q, i) => pa.add(q, i ? undefined : { decoderConfig: ca! })).then(() => pa.close()),
    ]);
    await salida.finalize(); return destino.buffer ? new File([destino.buffer], f.name, { type: f.type }) : f;
  } finally { entrada.dispose(); }
}
