import { crearAve } from './ave';
import { crearBlancos } from './blancos';
import { crearNegros } from './negros';
import { crearTapete } from './tapete';
import { PALETA } from '../texturas';
import type { Escena } from './tipos';

/** Para agregar una escena nueva basta con sumar una entrada aquí. */
export const ESCENAS: Escena[] = [
  { nombre: 'Ave del Desfile', letrero: ['¡Desfile', 'Magno!'], color: '#ffc812', texto: '#1b0b33', confeti: PALETA, lluvia: 26, vuela: true, crear: () => crearAve(true) },
  { nombre: 'La pintica', letrero: ['¡Una pintica,', 'por favor!'], color: '#ff5a1f', texto: '#1b0b33', confeti: PALETA, lluvia: 14, cara: true },
  { nombre: 'Blancos', letrero: ['¡Viva Pasto,', 'carajo!'], color: '#ffffff', texto: '#1b0b33', confeti: ['#ffffff', '#ffffff', '#ffd3ea', '#cdf6ff', '#ffc812'], lluvia: 34, crear: crearBlancos },
  { nombre: 'Negros', letrero: ['¡Que vivan', 'los Negros!'], color: '#f0147f', texto: '#ffffff', confeti: ['#ffc812', '#ffe27a', '#ff2f92'], lluvia: 8, crear: crearNegros },
  { nombre: 'Arcoíris en el asfalto', letrero: ['Arcoíris en', 'el asfalto'], color: '#00c9b7', texto: '#1b0b33', confeti: PALETA, lluvia: 12, crear: crearTapete },
];
