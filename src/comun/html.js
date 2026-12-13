// Ayudas para armar HTML de las vistas

import { POR_ID, imagen, REVERSO } from '../mazo/cartas.js';

// Colores de jugador: el valor real vive en tokens.css
export const COLORES = ['verde', 'cielo', 'naranja', 'rojo', 'rosa', 'lila', 'amarillo', 'blanco'];

export function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

export function nombreCarta(id) {
  return POR_ID.get(id)?.nombre ?? '';
}

export function cantoCarta(id) {
  return POR_ID.get(id)?.canto ?? '';
}

export function carta(id, clase = '') {
  if (!id) {
    return `<img class="carta ${clase}" src="${REVERSO}" alt="Reverso de carta" />`;
  }

  return `<img class="carta ${clase}" src="${imagen(id)}" alt="${esc(nombreCarta(id))}" />`;
}

export function reverso(clase = '') {
  return `<img class="carta ${clase}" src="${REVERSO}" alt="" />`;
}

export function colorJugador(color) {
  const nombre = COLORES.includes(color) ? color : 'blanco';

  return `style="--color-ficha: var(--jugador-${nombre})"`;
}

export function logo(clase = '') {
  return `<img class="logo ${clase}" src="assets/logo/logo-blanco.png" alt="Mini Buda" />`;
}

// Iconos en trazo, sin emojis
const TRAZOS = {
  pausa: '<path d="M8 5v14M16 5v14"/>',
  seguir: '<path d="M7 5l12 7-12 7z"/>',
  siguiente: '<path d="M5 5l10 7-10 7zM19 5v14"/>',
  salir: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  proyector: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  sonido: '<path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  silencio: '<path d="M11 5L6 9H3v6h3l5 4zM16 9l6 6M22 9l-6 6"/>',
};

export function icono(nombre) {
  return `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[nombre]}</svg>`;
}

// Barra de tiempo del modo automático
export function barraTiempo(estado, ahora) {
  if (!estado.siguienteEn) {
    return '';
  }

  const total = estado.segundos * 1000;
  const pasado = Math.max(0, total - (estado.siguienteEn - ahora));

  return `<div class="tiempo" aria-hidden="true"><span style="animation-duration: ${total}ms; animation-delay: -${pasado}ms"></span></div>`;
}

// Solo repinta si el HTML cambió, para no cortar animaciones
const ultimo = new WeakMap();

export function pintar(elemento, html) {
  if (!elemento || ultimo.get(elemento) === html) {
    return;
  }

  ultimo.set(elemento, html);
  elemento.innerHTML = html;
}
