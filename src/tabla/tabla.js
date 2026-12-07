import { nuevoMazo } from '../mazo/mazo.js';

export const CASILLAS = 16;

export function crearTabla(azar = Math.random) {
  return nuevoMazo(azar).slice(0, CASILLAS);
}

export function puedeMarcar(tabla, fichas, indice, cartaActual) {
  if (!cartaActual) {
    return false;
  }

  if (fichas.includes(indice)) {
    return false;
  }

  return tabla[indice] === cartaActual;
}

export function estaLlena(fichas) {
  return new Set(fichas).size === CASILLAS;
}
