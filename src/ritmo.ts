import { INTRO, PULSO } from './musica';

type Pista = 'bucle' | 'intro' | 'golpe';
/** Reproduce la música y dice en qué golpe va, para que las animaciones bailen con ella. */
export class Ritmo {
  private ctx?: AudioContext; private salida?: GainNode; private volumen?: GainNode;
  private pistas?: Record<Pista, AudioBuffer>;
  private sonando: AudioBufferSourceNode[] = [];
  private t0 = 0; private reloj0 = 0; private conIntro = false; private hayInicio = false;
  activo = false; mudo = false;
  grabacion?: MediaStreamAudioDestinationNode;

  /** Hay que llamarlo desde un toque: el navegador no deja sonar nada antes. */
  despertar() {
    if (this.ctx) { this.ctx.resume().catch(() => {}); return; }
    // Safari: que suene aunque el iPhone esté en silencio
    try { (navigator as unknown as { audioSession: { type: string } }).audioSession.type = 'playback'; } catch { /* no existe */ }
    try {
      const c = this.ctx = new AudioContext();
      this.salida = c.createGain(); this.volumen = c.createGain(); this.volumen.gain.value = 0;
      this.volumen.connect(this.salida).connect(c.destination);
      c.resume().catch(() => {});
      const w = new Worker(new URL('./musica.worker.ts', import.meta.url), { type: 'module' });
      w.onmessage = (e: MessageEvent<Record<Pista, Float32Array<ArrayBuffer>>>) => {
        const bufer = (d: Float32Array<ArrayBuffer>) => { const b = c.createBuffer(1, d.length, c.sampleRate); b.copyToChannel(d, 0); return b; };
        this.pistas = { bucle: bufer(e.data.bucle), intro: bufer(e.data.intro), golpe: bufer(e.data.golpe) };
        w.terminate();
        if (this.activo) this.programar();
      };
      w.onerror = (e) => { console.warn('Sin música:', e.message); w.terminate(); };
      w.postMessage(c.sampleRate);
    } catch (e) { console.warn('Sin música:', e); }
  }
  private ahora() { return this.ctx?.state === 'running' && this.hayInicio ? this.ctx.currentTime - this.t0 - (this.ctx.outputLatency || 0) : (performance.now() - this.reloj0) / 1000; }
  /** Golpes desde que empezó; 0 es el aterrizaje si hubo redoble. */
  get fase() { return (this.ahora() - (this.conIntro ? INTRO : 0)) / PULSO; }

  iniciar(conIntro: boolean) {
    if (this.activo && !conIntro) return;   // cambiar de escena no corta la canción
    this.callar(0.02);
    this.activo = true; this.conIntro = conIntro; this.reloj0 = performance.now(); this.hayInicio = false;
    if (this.ctx) { this.t0 = this.ctx.currentTime + 0.03; this.hayInicio = true; this.programar(); }
  }
  private programar() {
    const c = this.ctx, p = this.pistas; if (!c || !p) return;
    const pasado = Math.max(0, c.currentTime + 0.02 - this.t0), espera = this.conIntro ? INTRO : 0;
    const poner = (b: AudioBuffer, cuando: number, desde: number, bucle = false) => {
      const s = c.createBufferSource(); s.buffer = b; s.loop = bucle; s.connect(this.volumen!); s.start(cuando, desde); this.sonando.push(s);
    };
    const ya = Math.max(c.currentTime + 0.02, this.t0);
    if (pasado < espera) { poner(p.intro, ya, pasado); poner(p.golpe, this.t0 + INTRO, 0); poner(p.bucle, this.t0 + INTRO, 0, true); }
    else poner(p.bucle, ya, (pasado - espera) % p.bucle.duration, true);
    this.volumen!.gain.cancelScheduledValues(c.currentTime);
    this.volumen!.gain.setValueAtTime(0.0001, c.currentTime); this.volumen!.gain.linearRampToValueAtTime(0.75, c.currentTime + 0.05);
  }
  callar(suave = 0.5) {
    this.activo = false;
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.volumen!.gain;
    if (suave > 0.1) { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + suave); }
    for (const s of this.sonando) try { s.stop(t + suave); } catch { /* ya paró */ }
    this.sonando = [];
  }
  golpear() {
    if (!this.ctx || !this.pistas) return;
    const s = this.ctx.createBufferSource(); s.buffer = this.pistas.golpe; s.connect(this.volumen!); s.start();
  }
  silenciar(si: boolean) { this.mudo = si; if (this.salida) this.salida.gain.value = si ? 0 : 1; }
  /** Pista de audio para el video grabado. */
  paraGrabar() {
    if (!this.ctx) return null;
    if (!this.grabacion) { this.grabacion = this.ctx.createMediaStreamDestination(); this.salida!.connect(this.grabacion); }
    return this.grabacion.stream.getAudioTracks()[0] ?? null;
  }
}
