// Panel del anfitrión: controla la partida y ve el canto y el avance de cada jugador

import { CASILLAS } from '../tabla/tabla.js';
import { esqueleto, region, ajustes } from './monitor.js';
import { botonSonido } from '../comun/sonido.js';
import { esc, carta, nombreCarta, cantoCarta, colorJugador, logo, icono, barraTiempo, pintar } from '../comun/html.js';

const ULTIMAS = 6;

function barra() {
  return `
    <header class="barra">
      ${logo()}
      <p class="clave-mini" data-region="clave"></p>
      <div class="mandos">
        ${botonSonido()}
        <button class="fantasma proyector" data-accion="abrirProyector" title="Abrir el proyector en otra ventana">${icono('proyector')}Proyector</button>
      </div>
    </header>
  `;
}

function boton(estado, hayControl) {
  if (estado.modo === 'auto') {
    const [nombre, texto] = estado.pausado ? ['seguir', 'Reanudar'] : ['pausa', 'Pausar'];

    return `<button class="secundario grande" data-accion="pausa">${icono(nombre)}${texto}</button>`;
  }

  if (hayControl) {
    return '<p class="tenue">El control pasa las cartas desde su celular.</p>';
  }

  return `<button class="primario grande" data-accion="pasar">${icono('siguiente')}Pasar carta</button>`;
}

function enTurno(estado, ctx) {
  return `
    <div class="anfitrion-carta">
      ${carta(estado.actual)}
      <div class="anfitrion-canto">
        <h1 class="titulo-carta">${esc(nombreCarta(estado.actual))}</h1>
        <p class="canto">${esc(cantoCarta(estado.actual))}</p>
        <p class="tenue">Quedan ${estado.mazo.length} cartas.</p>
      </div>
    </div>
    ${barraTiempo(estado, ctx.inicioTiempo)}
    ${boton(estado, ctx.hayControl)}
  `;
}

function lugar(estado, jugador) {
  const puesto = estado.ranking.indexOf(jugador.id);

  if (puesto >= 0) {
    return { orden: puesto, texto: `Lugar ${puesto + 1}`, clase: 'ganado' };
  }

  if (estado.perdedores.includes(jugador.id)) {
    return { orden: CASILLAS * 2, texto: 'Perdió', clase: 'perdido' };
  }

  if (!jugador.conectado) {
    return { orden: CASILLAS * 3, texto: 'Sin señal', clase: 'fuera' };
  }

  return { orden: CASILLAS * 2 - jugador.fichas.length, texto: '', clase: '' };
}

// Primero quienes ya terminaron, luego los que van más cerca de llenar
function avance(estado) {
  const filas = estado.jugadores
    .map((jugador) => ({ jugador, ...lugar(estado, jugador) }))
    .sort((a, b) => a.orden - b.orden)
    .map(({ jugador, texto, clase }) => {
      const fichas = jugador.fichas.length;

      return `
        <li class="${clase}" ${colorJugador(jugador.color)}>
          <span class="ficha-color"></span>
          <span class="nombre" title="${esc(jugador.nombre)}">${esc(jugador.nombre)}</span>
          <span class="avance-estado">${texto}</span>
          <span class="avance-cuenta">${fichas}/${CASILLAS}</span>
          <span class="avance-barra"><span style="width: ${(fichas / CASILLAS) * 100}%"></span></span>
        </li>
      `;
    });

  return `${resumen(estado)}<ul class="avance">${filas.join('')}</ul>`;
}

// Cuenta lo que el anfitrión debe notar aunque la lista no quepa completa
function resumen(estado) {
  const fuera = estado.jugadores.filter((jugador) => !jugador.conectado).length;
  const partes = [`${estado.jugadores.length - fuera} conectados`];

  if (fuera > 0) {
    partes.push(`<strong class="avance-alerta">${fuera} desconectado${fuera === 1 ? '' : 's'}</strong>`);
  }

  if (estado.ranking.length > 0) {
    partes.push(`${estado.ranking.length} ya llen${estado.ranking.length === 1 ? 'ó' : 'aron'}`);
  }

  return `<p class="avance-resumen">${partes.join(' · ')}</p>`;
}

function ultimas(estado) {
  const previas = estado.salidas.slice(0, -1).slice(-ULTIMAS).reverse();

  if (previas.length === 0) {
    return '<p class="tenue">Aún no sale ninguna otra carta.</p>';
  }

  return `<ul class="ultimas">${previas.map((id) => `<li>${carta(id, 'mini')}</li>`).join('')}</ul>`;
}

function partida(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'anfitrion-partida', `
    <main class="monitor anfitrion">
      ${barra()}
      <section class="anfitrion-principal">
        <section class="tarjeta">
          <h2 class="subtitulo">En turno</h2>
          <div class="anfitrion-turno" data-region="turno"></div>
          <div data-region="ajustes"></div>
        </section>
      </section>
      <section class="anfitrion-lateral">
        <section class="tarjeta">
          <h2 class="subtitulo">Avance</h2>
          <div data-region="avance"></div>
        </section>
        <section class="tarjeta">
          <h2 class="subtitulo">Últimas cartas</h2>
          <div data-region="ultimas"></div>
        </section>
      </section>
    </main>
  `);

  pintar(region(raiz, 'clave'), `Sala ${esc(estado.codigo)}`);
  pintar(region(raiz, 'turno'), enTurno(estado, ctx));
  pintar(region(raiz, 'ajustes'), ajustes(estado));
  pintar(region(raiz, 'avance'), avance(estado));
  pintar(region(raiz, 'ultimas'), ultimas(estado));
}

function cierre(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'anfitrion-cierre', `
    <main class="monitor anfitrion anfitrion-final">
      ${barra()}
      <section class="anfitrion-principal">
        <section class="tarjeta">
          <h1 class="titulo-carta">Fin de la partida</h1>
          <p class="cuerpo" data-region="resumen"></p>
          <button class="primario grande" data-accion="nuevaRonda">Otra ronda</button>
        </section>
      </section>
      <section class="anfitrion-lateral">
        <section class="tarjeta">
          <h2 class="subtitulo">Resultado</h2>
          <div data-region="avance"></div>
        </section>
      </section>
    </main>
  `);

  pintar(region(raiz, 'clave'), `Sala ${esc(estado.codigo)}`);
  pintar(region(raiz, 'resumen'), `Salieron ${estado.salidas.length} de ${estado.salidas.length + estado.mazo.length} cartas.`);
  pintar(region(raiz, 'avance'), avance(estado));
}

export function montarAnfitrion(raiz, ctx) {
  if (ctx.estado.fase === 'fin') {
    cierre(raiz, ctx);
    return;
  }

  partida(raiz, ctx);
}
