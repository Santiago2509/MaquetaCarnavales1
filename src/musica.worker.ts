import { componer } from './musica';
self.onmessage = (e: MessageEvent<number>) => {
  const p = componer(e.data);
  (self as unknown as Worker).postMessage(p, [p.bucle.buffer, p.intro.buffer, p.golpe.buffer]);
};
