import type * as THREE from 'three';

export interface Espectaculo {
  /** Se dibuja alrededor del origen; la app lo pega al objeto y ajusta el tamaño. */
  grupo: THREE.Object3D;
  /** t: segundos desde que apareció. */
  /** fase: golpes de la canción (los pares son los fuertes). */
  actualizar(t: number, dt: number, fase: number): void;
  /** Segundos que tarda en llegar; la app lo ajusta para que caiga en golpe fuerte. */
  llegada?: number;
  /** Reacción al tocar la animación. */
  tocar?(): void;
}
export interface Escena {
  nombre: string; letrero: string[]; color: string; texto: string; confeti: string[];
  /** Papelitos por segundo que siguen cayendo. */
  lluvia: number;
  /** El personaje llega volando; el letrero y el confeti esperan a que aterrice. */
  vuela?: boolean;
  /** En vez de aparecer sobre un objeto, se pinta sobre las caras. */
  cara?: boolean;
  crear?(): Espectaculo;
}
export const limitar = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x: number) => { x = limitar(x); return x * x * (3 - 2 * x); };
/** De 0 a 1 pasándose un poco, como un resorte. */
export const rebote = (x: number) => { x = limitar(x); return x === 0 || x === 1 ? x : 2 ** (-9 * x) * Math.sin((x * 9 - 0.75) * 2.094) + 1; };
