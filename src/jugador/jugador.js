// Vista del jugador en su celular: su tabla, la carta en turno y el botón de lotería

import { buscarJugador, coloresOcupados } from '../partida/partida.js';
import { estaLlena } from '../tabla/tabla.js';
import { COLORES, esc, carta, nombreCarta, colorJugador, logo, icono, pintar } from '../comun/html.js';

function casilla(jugador, estado, id, indice) {
  const marcada = jugador.fichas.includes(indice);
  const perdida = !marcada && estado.fase !== 'lobby' && estado.salidas.includes(id) && id !== estado.actual;
  const clases = ['casilla', marcada ? 'marcada' : '', perdida ? 'perdida' : ''].join(' ');
  const etiqueta = `${nombreCarta(id)}${marcada ? ', con ficha' : ''}${perdida ? ', ya pasó' : ''}`;

  return `
    <button class="${clases}" data-accion="marcar" data-valor="${indice}" aria-label="${esc(etiqueta)}" ${estado.fase !== 'jugando' ? 'disabled' : ''}>
      ${carta(id)}
      ${marcada ? '<span class="ficha" aria-hidden="true"></span>' : ''}
    </button>
  `;
}

function tabla(jugador, estado) {
  const casillas = jugador.tabla.map((id, indice) => casilla(jugador, estado, id, indice));

  return `<div class="tabla" ${colorJugador(jugador.color)}>${casillas.join('')}</div>`;
}

// Los colores de otros jugadores aparecen bloqueados
function muestras(jugador, estado) {
  const ocupados = coloresOcupados(estado, jugador.id);
  const botones = COLORES.map((color) => {
    const activo = jugador.color === color;
    const ocupado = ocupados.includes(color);

    return `<button type="button" class="muestra" data-accion="color" data-valor="${color}" aria-pressed="${activo}" aria-label="Color ${color}${ocupado ? ', ocupado' : ''}" ${ocupado ? 'disabled' : ''} ${colorJugador(color)}></button>`;
  });

  return `<div class="muestras">${botones.join('')}</div>`;
}

function enTurno(jugador, estado) {
  if (estado.fase === 'lobby') {
    return `
      <p class="tenue">Esta es tu tabla. Si no te gusta, pide otra antes de empezar.</p>
      ${muestras(jugador, estado)}
    `;
  }

  if (!estado.actual) {
    return '';
  }

  return `
    <div class="turno">
      ${carta(estado.actual, 'turno-carta')}
      <div>
        <p class="tenue">En turno</p>
        <p class="turno-nombre">${esc(nombreCarta(estado.actual))}</p>
      </div>
    </div>
  `;
}

function accion(jugador, estado) {
  if (estado.fase === 'lobby') {
    return '<button class="secundario grande" data-accion="barajar">Otra tabla</button>';
  }

  if (jugador.lugar !== null) {
    return `<p class="aviso exito">Lotería. Quedaste en el lugar ${jugador.lugar}.</p>`;
  }

  if (estado.fase === 'fin') {
    return '<p class="aviso error">Perdiste esta ronda.</p>';
  }

  const lista = estaLlena(jugador.fichas);
  const faltan = jugador.tabla.length - jugador.fichas.length;

  return `<button class="primario grande loteria" data-accion="loteria" ${lista ? '' : 'disabled'}>${lista ? 'Lotería' : `Te faltan ${faltan}`}</button>`;
}

export function montarJugador(raiz, ctx) {
  const { estado, yo } = ctx;
  const jugador = buscarJugador(estado, yo.id);

  if (raiz.dataset.vista !== 'jugador') {
    raiz.dataset.vista = 'jugador';
    raiz.innerHTML = `
      <main class="jugador">
        <header class="barra">
          ${logo()}
          <p class="clave-mini" data-region="nombre"></p>
          <button class="fantasma" data-accion="salir" aria-label="Salir">${icono('salir')}</button>
        </header>
        <section data-region="turno"></section>
        <section data-region="tabla"></section>
        <footer class="pie-jugador" data-region="accion"></footer>
      </main>
    `;
  }

  if (!jugador) {
    pintar(raiz.querySelector('[data-region="tabla"]'), '<p class="tenue">Conectando con la sala.</p>');
    return;
  }

  pintar(raiz.querySelector('[data-region="nombre"]'), `${esc(jugador.nombre)} en sala ${esc(estado.codigo)}`);
  pintar(raiz.querySelector('[data-region="turno"]'), enTurno(jugador, estado));
  pintar(raiz.querySelector('[data-region="tabla"]'), tabla(jugador, estado));
  pintar(raiz.querySelector('[data-region="accion"]'), accion(jugador, estado));
}
