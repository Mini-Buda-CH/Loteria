// Pantalla que se proyecta: lobby, partida y resultados

import { SEGUNDOS, MIN_JUGADORES, MAX_JUGADORES, buscarJugador } from '../partida/partida.js';
import { esc, carta, reverso, nombreCarta, cantoCarta, colorJugador, logo, icono, barraTiempo, pintar } from '../comun/html.js';

function esqueleto(raiz, nombre, html) {
  if (raiz.dataset.vista === nombre) {
    return;
  }

  raiz.dataset.vista = nombre;
  raiz.innerHTML = html;
}

function region(raiz, clave) {
  return raiz.querySelector(`[data-region="${clave}"]`);
}

export function ajustes(estado) {
  const modos = [
    ['manual', 'Manual'],
    ['auto', 'Automático'],
  ];

  const botonesModo = modos
    .map(([valor, texto]) => {
      const activo = estado.modo === valor;

      return `<button class="opcion" data-accion="modo" data-valor="${valor}" aria-pressed="${activo}">${texto}</button>`;
    })
    .join('');

  const botonesTiempo = SEGUNDOS
    .map((segundos) => {
      const activo = estado.segundos === segundos;

      return `<button class="opcion" data-accion="segundos" data-valor="${segundos}" aria-pressed="${activo}">${segundos} s</button>`;
    })
    .join('');

  const tiempo = estado.modo === 'auto' ? `<div class="grupo" role="group" aria-label="Segundos por carta">${botonesTiempo}</div>` : '';

  return `
    <div class="ajustes">
      <div class="grupo" role="group" aria-label="Modo de pase">${botonesModo}</div>
      ${tiempo}
    </div>
  `;
}

export function listaRanking(estado) {
  if (estado.ranking.length === 0 && estado.perdedores.length === 0) {
    return '<p class="tenue">Nadie ha cantado lotería todavía.</p>';
  }

  const ganadores = estado.ranking.map((id, i) => {
    const jugador = buscarJugador(estado, id);

    return `<li ${colorJugador(jugador?.color)}><span class="lugar">${i + 1}</span><span class="ficha-color"></span><span class="nombre" title="${esc(jugador?.nombre)}">${esc(jugador?.nombre)}</span></li>`;
  });

  const perdedores = estado.perdedores.map((id) => {
    const jugador = buscarJugador(estado, id);

    return `<li class="perdedor" ${colorJugador(jugador?.color)}><span class="lugar">Perdió</span><span class="ficha-color"></span><span class="nombre" title="${esc(jugador?.nombre)}">${esc(jugador?.nombre)}</span></li>`;
  });

  return `<ol class="ranking">${[...ganadores, ...perdedores].join('')}</ol>`;
}

export function listaJugadores(estado) {
  if (estado.jugadores.length === 0) {
    return '<p class="tenue">Esperando jugadores.</p>';
  }

  const fichas = estado.jugadores.map((jugador) => {
    const clase = jugador.conectado ? '' : 'desconectado';

    return `<li class="${clase}" ${colorJugador(jugador.color)}><span class="ficha-color"></span><span class="nombre" title="${esc(jugador.nombre)}">${esc(jugador.nombre)}</span></li>`;
  });

  return `<ul class="jugadores">${fichas.join('')}</ul>`;
}

function lobby(raiz, ctx) {
  const { estado } = ctx;
  const faltan = MIN_JUGADORES - estado.jugadores.length;

  esqueleto(raiz, 'monitor-lobby', `
    <main class="monitor lobby">
      <header class="barra">${logo()}<button class="fantasma" data-accion="salir">${icono('salir')}Salir</button></header>
      <section class="lobby-sala">
        <h1 class="titulo">Lotería</h1>
        <p class="cuerpo">Escanea el código o entra con la clave de sala.</p>
        <div class="lobby-codigo">
          <div class="qr" data-region="qr"></div>
          <p class="clave" data-region="clave"></p>
        </div>
      </section>
      <section class="lobby-panel">
        <h2 class="subtitulo" data-region="titulo-jugadores"></h2>
        <div data-region="jugadores"></div>
        <div data-region="ajustes"></div>
        <div class="acciones" data-region="iniciar"></div>
      </section>
    </main>
  `);

  pintar(region(raiz, 'qr'), ctx.qr);
  pintar(region(raiz, 'clave'), `<span>${esc(estado.codigo)}</span><small>${esc(ctx.urlUnirse)}</small>`);
  pintar(region(raiz, 'titulo-jugadores'), `Jugadores (${estado.jugadores.length}/${MAX_JUGADORES})`);
  pintar(region(raiz, 'jugadores'), listaJugadores(estado));

  if (ctx.soloVer) {
    pintar(region(raiz, 'iniciar'), '<p class="tenue">El monitor iniciará la partida.</p>');
    return;
  }

  const control = ctx.hayControl ? 'Control conectado: en manual el canto se ve en su celular.' : 'Sin control: pasa cartas desde aquí con el botón o la barra espaciadora.';
  const texto = faltan > 0 ? `Faltan ${faltan} jugador${faltan === 1 ? '' : 'es'}` : 'Iniciar partida';

  pintar(region(raiz, 'ajustes'), `<h2 class="subtitulo">Pase de cartas</h2>${ajustes(estado)}<p class="tenue">${control}</p>`);
  pintar(region(raiz, 'iniciar'), `<button class="fantasma grande" data-accion="abrirProyector">Abrir proyector</button><button class="primario grande" data-accion="iniciar" ${faltan > 0 ? 'disabled' : ''}>${texto}</button>`);
}

// Vista del proyector mientras se unen los jugadores
function proyectar(raiz, ctx) {
  const { estado } = ctx;
  const faltan = MIN_JUGADORES - estado.jugadores.length;

  esqueleto(raiz, 'monitor-proyectar', `
    <main class="proyectar">
      <header class="marca">
        ${logo()}
        <p class="marca-nombre">Lotería</p>
      </header>
      <div class="qr" data-region="qr"></div>
      <section class="proyectar-texto">
        <h1 class="titulo">Agarra tu tabla, que ya se va</h1>
        <p class="cuerpo" data-region="aviso"></p>
        <p class="proyectar-url">${esc(ctx.urlUnirse)}</p>
        <p class="proyectar-clave">${esc(estado.codigo)}</p>
        <div data-region="jugadores"></div>
      </section>
    </main>
  `);

  pintar(region(raiz, 'qr'), ctx.qr);
  pintar(region(raiz, 'aviso'), faltan > 0 ? 'Escanea el código o escribe la clave en tu celular.' : 'Todo listo. La partida empieza en un momento.');
  pintar(region(raiz, 'jugadores'), estado.jugadores.length > 0 ? listaJugadores(estado) : '');
}

function escenario(estado) {
  const quedan = estado.mazo.length;
  const auto = estado.modo === 'auto';
  const canto = auto ? `<p class="canto">${esc(cantoCarta(estado.actual))}</p>` : '';
  const pausa = auto && estado.pausado ? `<p class="en-pausa">${icono('pausa')}En pausa</p>` : '';

  return `
    <div class="mazo">
      ${quedan > 0 ? reverso('pila') : ''}
      <p class="quedan"><strong>${quedan}</strong> por salir</p>
    </div>
    <figure class="actual" aria-live="polite">
      <div class="volteo">
        ${carta(estado.actual, 'frente')}
        ${reverso('dorso')}
      </div>
      <figcaption>
        <h1 class="titulo-carta">${esc(nombreCarta(estado.actual))}</h1>
        ${canto}
        ${pausa}
      </figcaption>
    </figure>
  `;
}

function historial(estado) {
  const previas = estado.salidas.slice(0, -1).reverse();

  if (previas.length === 0) {
    return '<p class="tenue">Aquí aparecen las cartas que ya salieron.</p>';
  }

  return `<ul class="historial">${previas.map((id) => `<li>${carta(id, 'mini')}</li>`).join('')}</ul>`;
}

function mandos(estado, hayControl) {
  const pausa = estado.pausado ? ['seguir', 'Reanudar'] : ['pausa', 'Pausar'];
  const botonPausa = estado.modo === 'auto' ? `<button class="secundario" data-accion="pausa">${icono(pausa[0])}${pausa[1]}</button>` : '';
  const botonPasar = estado.modo === 'manual' && !hayControl ? `<button class="primario" data-accion="pasar">${icono('siguiente')}Pasar carta</button>` : '';

  return `${botonPasar}${botonPausa}`;
}

function juego(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'monitor-juego', `
    <main class="monitor juego">
      <header class="barra">
        ${logo()}
        <p class="clave-mini" data-region="clave"></p>
        <div class="mandos" data-region="mandos"></div>
      </header>
      <aside class="panel">
        <h2 class="subtitulo" data-region="titulo-historial"></h2>
        <div data-region="historial"></div>
      </aside>
      <section class="escenario">
        <div class="escena" data-region="escenario"></div>
        <div data-region="tiempo"></div>
      </section>
      <aside class="panel panel-ranking" hidden>
        <h2 class="subtitulo">Ranking</h2>
        <div data-region="ranking"></div>
      </aside>
    </main>
  `);

  // El ranking aparece cuando alguien ya terminó
  raiz.querySelector('.panel-ranking').hidden = estado.ranking.length === 0;

  pintar(region(raiz, 'clave'), `Sala ${esc(estado.codigo)}`);
  pintar(region(raiz, 'mandos'), ctx.soloVer ? '' : mandos(estado, ctx.hayControl));
  pintar(region(raiz, 'titulo-historial'), `Ya salieron (${Math.max(0, estado.salidas.length - 1)})`);
  pintar(region(raiz, 'historial'), historial(estado));
  pintar(region(raiz, 'escenario'), escenario(estado));
  pintar(region(raiz, 'tiempo'), barraTiempo(estado, ctx.inicioTiempo));
  pintar(region(raiz, 'ranking'), listaRanking(estado));
}

function fin(raiz, ctx) {
  const { estado } = ctx;

  esqueleto(raiz, 'monitor-fin', `
    <main class="monitor fin">
      <header class="barra">
        ${logo()}
        <p class="clave-mini" data-region="clave"></p>
      </header>
      <section class="resultado">
        <h1 class="titulo">Fin de la partida</h1>
        <p class="cuerpo" data-region="resumen"></p>
        <div data-region="ranking"></div>
        <div data-region="otra"></div>
      </section>
    </main>
  `);

  pintar(region(raiz, 'clave'), `Sala ${esc(estado.codigo)}`);
  pintar(region(raiz, 'resumen'), `Salieron ${estado.salidas.length} de ${estado.salidas.length + estado.mazo.length} cartas.`);
  pintar(region(raiz, 'ranking'), listaRanking(estado));
  pintar(region(raiz, 'otra'), ctx.soloVer ? '' : '<button class="primario grande" data-accion="nuevaRonda">Otra ronda</button>');
}

export function montarMonitor(raiz, ctx) {
  const fases = {
    lobby: ctx.proyectando ? proyectar : lobby,
    jugando: juego,
    fin,
  };

  fases[ctx.estado.fase](raiz, ctx);
}
