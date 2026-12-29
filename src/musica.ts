/** Canción del show. Para cambiarla, reemplaza el archivo y mide de nuevo estos datos. */
export const CANCION = { archivo: 'musica/un-pasito-de-carnaval.mp3', titulo: 'Un pasito de Carnaval', artista: 'Amaru de Colombia' };
export const PULSO = 0.5;               // segundos por golpe (120 por minuto, compás de 6/8)
export const ANCLA = 0.1;               // segundo exacto del primer golpe fuerte
export const COMPAS = PULSO * 2;
export const FIN = ANCLA + 396 * PULSO; // el bucle vuelve a ANCLA sin perder el paso

/** Bombo y platillo para el aterrizaje y para cuando se toca el ave. Sin notas, para no chocar con la canción. */
export function golpe(hz: number) {
  const b = new Float32Array(Math.round(2.2 * hz)); let fase = 0, x1 = 0, y = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / hz, x = Math.random() * 2 - 1;
    fase += (6.2832 * (52 + 100 * Math.exp(-t * 32))) / hz;
    y = 0.35 * (y + x - x1); x1 = x;
    b[i] = 0.8 * Math.sin(fase) * Math.exp(-t * 6) + Math.min(1, t * 900) * Math.exp(-t * 2.4) * Math.min(1, (2.2 - t) * 20) * 0.42 * y;
  }
  return b;
}
