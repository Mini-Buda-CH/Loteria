// Sonido al salir cada carta: un tono corto generado al momento, sin archivos de audio

import { icono } from './html.js';

const CLAVE = 'loteria.sonido';

let contexto = null;

export function sonidoActivo() {
  try {
    return localStorage.getItem(CLAVE) !== 'no';
  } catch {
    return true;
  }
}

export function alternarSonido() {
  try {
    localStorage.setItem(CLAVE, sonidoActivo() ? 'no' : 'si');
  } catch {
    // Sin almacenamiento la preferencia no se puede cambiar
  }
}

export function botonSonido() {
  const activo = sonidoActivo();

  return `<button class="fantasma" data-accion="sonido" aria-pressed="${activo}" aria-label="Sonido" title="${activo ? 'Silenciar' : 'Activar sonido'}">${icono(activo ? 'sonido' : 'silencio')}</button>`;
}

export function sonarCarta() {
  if (!sonidoActivo() || !window.AudioContext) {
    return;
  }

  contexto ??= new AudioContext();
  contexto.resume?.();

  const ahora = contexto.currentTime;
  const tono = contexto.createOscillator();
  const volumen = contexto.createGain();

  tono.type = 'triangle';
  tono.frequency.setValueAtTime(880, ahora);
  tono.frequency.exponentialRampToValueAtTime(660, ahora + 0.25);
  volumen.gain.setValueAtTime(0.25, ahora);
  volumen.gain.exponentialRampToValueAtTime(0.001, ahora + 0.3);

  tono.connect(volumen).connect(contexto.destination);
  tono.start(ahora);
  tono.stop(ahora + 0.3);
}
