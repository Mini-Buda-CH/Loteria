// Vista del que pasa cartas: ve el canto en privado y controla el pase

import { MIN_JUGADORES } from '../partida/partida.js';
import { ajustes, listaRanking, listaJugadores } from '../monitor/monitor.js';
import { esc, carta, nombreCarta, cantoCarta, logo, icono, barraTiempo, pintar } from '../comun/html.js';

function principal(estado, ctx) {
  if (estado.fase === 'lobby') {
    const faltan = MIN_JUGADORES - estado.jugadores.length;
    const texto = faltan > 0 ? `Esperando jugadores (${estado.jugadores.length})` : 'Iniciar partida';

    return `<button class="primario grande" data-accion="iniciar" ${faltan > 0 ? 'disabled' : ''}>${texto}</button>`;
  }

  if (estado.fase === 'fin') {
    // El botón va antes de la lista para no quedar debajo de 20 nombres
    return `
      <section class="tarjeta">
        <h1 class="titulo-carta">Fin de la partida</h1>
        <p class="tenue">Salieron ${estado.salidas.length} de ${estado.salidas.length + estado.mazo.length} cartas.</p>
        <button class="primario grande" data-accion="nuevaRonda">Otra ronda</button>
      </section>
      <section class="tarjeta">
        <h2 class="subtitulo">Resultado</h2>
        ${listaRanking(estado)}
      </section>
    `;
  }

  const pausa = estado.pausado ? ['seguir', 'Reanudar'] : ['pausa', 'Pausar'];
  const boton = estado.modo === 'manual'
    ? `<button class="primario grande" data-accion="pasar">${icono('siguiente')}Pasar carta</button>`
    : `<button class="secundario grande" data-accion="pausa">${icono(pausa[0])}${pausa[1]}</button>`;

  return `
    <figure class="control-carta">
      ${carta(estado.actual)}
      <figcaption>
        <h1 class="titulo-carta">${esc(nombreCarta(estado.actual))}</h1>
        <p class="canto">${esc(cantoCarta(estado.actual))}</p>
      </figcaption>
    </figure>
    ${barraTiempo(estado, ctx.inicioTiempo)}
    ${boton}
    <p class="tenue">Quedan ${estado.mazo.length} cartas.</p>
  `;
}

export function montarControl(raiz, ctx) {
  const { estado } = ctx;

  if (raiz.dataset.vista !== 'control') {
    raiz.dataset.vista = 'control';
    raiz.innerHTML = `
      <main class="control">
        <header class="barra">
          ${logo()}
          <p class="clave-mini" data-region="clave"></p>
          <button class="fantasma" data-accion="salir" aria-label="Salir">${icono('salir')}</button>
        </header>
        <div class="control-principal" data-region="principal"></div>
        <div data-region="ajustes"></div>
        <div data-region="lista"></div>
      </main>
    `;
  }

  pintar(raiz.querySelector('[data-region="clave"]'), `Sala ${esc(estado.codigo)}`);
  pintar(raiz.querySelector('[data-region="principal"]'), principal(estado, ctx));
  pintar(raiz.querySelector('[data-region="ajustes"]'), estado.fase === 'fin' ? '' : `<section class="tarjeta"><h2 class="subtitulo">Pase de cartas</h2>${ajustes(estado)}</section>`);
  pintar(raiz.querySelector('[data-region="lista"]'), lista(estado));
}

// En el lobby muestra quién entró; en la partida, el ranking cuando alguien termina
function lista(estado) {
  if (estado.fase === 'lobby') {
    return `<section class="tarjeta"><h2 class="subtitulo">Jugadores</h2>${listaJugadores(estado)}</section>`;
  }

  if (estado.fase === 'jugando' && estado.ranking.length > 0) {
    return `<section class="tarjeta panel-ranking"><h2 class="subtitulo">Ranking</h2>${listaRanking(estado)}</section>`;
  }

  return '';
}
