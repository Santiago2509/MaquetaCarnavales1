import type { Ficha } from './titere';

/** Medidas en píxeles de las fotos originales de la maqueta. */
export const F = {
  zB: { id: 'zB', nombre: 'Zarigüeya', x: 491, y: 186, w: 366, h: 356, base: [680, 525], gracia: 'salto', tono: 620, parpado: '#5a463c', ojos: [[605, 322, 17, 14], [658, 306, 9, 12]] },
  zA: { id: 'zA', nombre: 'Trepadora', x: 258, y: 273, w: 234, h: 449, base: [345, 690], gracia: 'salto', tono: 740, parpado: '#4d3b36', ojos: [[342, 345, 9, 9], [376, 330, 7, 9]] },
  zF: { id: 'zF', nombre: 'Dormilona', x: 293, y: 163, w: 734, h: 1349, base: [560, 1010], gracia: 'columpio', tono: 520 },
  aL: { id: 'aL', nombre: 'Armadillo sembrador', x: 106, y: 1096, w: 346, h: 456, base: [255, 1525], gracia: 'vuelta', tono: 480, parpado: '#b0683c', ojos: [[373, 1229, 14, 12], [414, 1211, 6, 8]] },
  aR: { id: 'aR', nombre: 'Armadillo de la semilla', x: 628, y: 1148, w: 469, h: 409, base: [850, 1530], gracia: 'vuelta', tono: 430, parpado: '#b0683c', ojos: [[690, 1276, 13, 13]] },
  oB: { id: 'oB', nombre: 'Oso mayor', x: 68, y: 803, w: 579, h: 714, base: [345, 1480], gracia: 'saludo', tono: 220, parpado: '#40343a', ojos: [[509, 965, 17, 12]] },
  oS: { id: 'oS', nombre: 'Osezno', x: 638, y: 958, w: 449, h: 524, base: [860, 1450], gracia: 'salto', tono: 340, parpado: '#40343d', ojos: [[804, 1124, 14, 11], [754, 1090, 8, 9]] },
  g3: { id: 'g3', nombre: 'El guardián', x: 388, y: 653, w: 349, h: 894, base: [565, 1520], gracia: 'salto', tono: 160 },
  rana: { id: 'rana', nombre: 'Ranita', x: 559, y: 1333, w: 198, h: 209, base: [650, 1525], gracia: 'salto', tono: 900 },
  w5: { id: 'w5', nombre: 'Madre armadillo', x: 18, y: 0, w: 1139, h: 1482, base: [575, 1450], gracia: 'saludo', tono: 300, relieve: 0.22, ojos: [[458, 424, 27, 15], [541, 399, 25, 14]] },
  w3: { id: 'w3', nombre: 'Madre del agua', x: 8, y: 0, w: 1159, h: 1552, base: [580, 1500], gracia: 'saludo', tono: 280, relieve: 0.22, ojos: [[433, 158, 21, 13], [500, 145, 20, 12]] },
  w7: { id: 'w7', nombre: 'Madre zarigüeya', x: 0, y: 0, w: 1169, h: 1352, base: [600, 1310], gracia: 'saludo', tono: 320, relieve: 0.22, ojos: [[665, 173, 20, 11], [728, 192, 17, 11]] },
} satisfies Record<string, Ficha>;
