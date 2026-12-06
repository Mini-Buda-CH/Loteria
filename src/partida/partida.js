// Reglas de la partida. Funciones puras: el anfitrión es el único que las aplica.

import { nuevoMazo } from '../mazo/mazo.js';
import { crearTabla, puedeMarcar, estaLlena } from '../tabla/tabla.js';

export const MIN_JUGADORES = 2;

export const MAX_JUGADORES = 20;

export const SEGUNDOS = [3, 5, 8, 12];

// Textos de error que ve el jugador
export const ERRORES = {
  llena: 'La sala está llena',
  empezada: 'La partida ya empezó. Puedes entrar como Solo ver',
  pocos: `Se necesitan al menos ${MIN_JUGADORES} jugadores`,
  noTurno: 'Esa carta no está en turno',
  noLlena: 'Tu tabla todavía no está llena',
  yaGanaste: 'Ya cantaste lotería',
  segundos: 'Tiempo no válido',
  fase: 'Eso no se puede hacer ahora',
  desconocido: 'Acción desconocida',
};

export function crearPartida(codigo) {
  return {
    codigo,
    fase: 'lobby',
    jugadores: [],
    mazo: [],
    salidas: [],
    actual: null,
    modo: 'manual',
    segundos: 5,
    pausado: false,
    siguienteEn: null,
    ranking: [],
    perdedores: [],
  };
}

export function buscarJugador(estado, id) {
  return estado.jugadores.find((jugador) => jugador.id === id);
}

export function pendientes(estado) {
  return estado.jugadores.filter((jugador) => jugador.lugar === null);
}

function limpiarTexto(valor, maximo) {
  return String(valor ?? '').trim().slice(0, maximo);
}

function programar(estado, ahora) {
  const corre = estado.fase === 'jugando' && estado.modo === 'auto' && !estado.pausado;

  estado.siguienteEn = corre ? ahora + estado.segundos * 1000 : null;
}

function terminar(estado) {
  estado.fase = 'fin';
  estado.siguienteEn = null;
  estado.perdedores = pendientes(estado).map((jugador) => jugador.id);
}

function unir(estado, accion) {
  const nombre = limpiarTexto(accion.nombre, 20) || 'Jugador';
  const color = limpiarTexto(accion.color, 9);
  const existente = buscarJugador(estado, accion.id);

  if (existente) {
    existente.nombre = nombre;
    existente.color = color;
    existente.conectado = true;
    return;
  }

  if (estado.fase !== 'lobby') {
    return ERRORES.empezada;
  }

  if (estado.jugadores.length >= MAX_JUGADORES) {
    return ERRORES.llena;
  }

  estado.jugadores.push({
    id: accion.id,
    nombre,
    color,
    tabla: crearTabla(accion.azar),
    fichas: [],
    lugar: null,
    conectado: true,
  });
}

function salir(estado, accion) {
  if (estado.fase === 'lobby') {
    estado.jugadores = estado.jugadores.filter((jugador) => jugador.id !== accion.id);
    return;
  }

  const jugador = buscarJugador(estado, accion.id);

  if (jugador) {
    jugador.conectado = false;
  }
}

function barajarTabla(estado, accion) {
  const jugador = buscarJugador(estado, accion.id);

  if (estado.fase !== 'lobby' || !jugador) {
    return ERRORES.fase;
  }

  jugador.tabla = crearTabla(accion.azar);
}

function configurar(estado, accion, ahora) {
  if (accion.segundos !== undefined) {
    if (!SEGUNDOS.includes(accion.segundos)) {
      return ERRORES.segundos;
    }

    estado.segundos = accion.segundos;
  }

  if (accion.modo === 'manual' || accion.modo === 'auto') {
    estado.modo = accion.modo;
  }

  if (accion.pausado !== undefined) {
    estado.pausado = Boolean(accion.pausado);
  }

  programar(estado, ahora);
}

function pasar(estado, ahora) {
  if (estado.fase !== 'jugando') {
    return ERRORES.fase;
  }

  if (estado.mazo.length === 0) {
    terminar(estado);
    return;
  }

  estado.actual = estado.mazo.shift();
  estado.salidas.push(estado.actual);
  programar(estado, ahora);
}

function iniciar(estado, accion, ahora) {
  if (estado.fase !== 'lobby') {
    return ERRORES.fase;
  }

  if (estado.jugadores.length < MIN_JUGADORES) {
    return ERRORES.pocos;
  }

  estado.fase = 'jugando';
  estado.mazo = nuevoMazo(accion.azar);
  estado.salidas = [];
  estado.actual = null;
  estado.ranking = [];
  estado.perdedores = [];
  estado.pausado = false;

  return pasar(estado, ahora);
}

function marcar(estado, accion) {
  const jugador = buscarJugador(estado, accion.id);

  if (estado.fase !== 'jugando' || !jugador || jugador.lugar !== null) {
    return ERRORES.fase;
  }

  if (!puedeMarcar(jugador.tabla, jugador.fichas, accion.indice, estado.actual)) {
    return ERRORES.noTurno;
  }

  jugador.fichas.push(accion.indice);
}

function loteria(estado, accion) {
  const jugador = buscarJugador(estado, accion.id);

  if (estado.fase !== 'jugando' || !jugador) {
    return ERRORES.fase;
  }

  if (jugador.lugar !== null) {
    return ERRORES.yaGanaste;
  }

  if (!estaLlena(jugador.fichas)) {
    return ERRORES.noLlena;
  }

  estado.ranking.push(jugador.id);
  jugador.lugar = estado.ranking.length;

  if (pendientes(estado).length <= 1) {
    terminar(estado);
  }
}

function nuevaRonda(estado, accion) {
  if (estado.fase !== 'fin') {
    return ERRORES.fase;
  }

  estado.fase = 'lobby';
  estado.mazo = [];
  estado.salidas = [];
  estado.actual = null;
  estado.ranking = [];
  estado.perdedores = [];
  estado.siguienteEn = null;

  for (const jugador of estado.jugadores) {
    jugador.tabla = crearTabla(accion.azar);
    jugador.fichas = [];
    jugador.lugar = null;
  }
}

const ACCIONES = {
  unir,
  salir,
  barajar: barajarTabla,
  configurar,
  iniciar,
  pasar: (estado, accion, ahora) => pasar(estado, ahora),
  marcar,
  loteria,
  nuevaRonda,
};

// Devuelve { estado, error }. Si hay error, el estado no cambia.
export function aplicar(estadoActual, accion, ahora = Date.now()) {
  const manejar = ACCIONES[accion?.tipo];

  if (!manejar) {
    return {
      estado: estadoActual,
      error: ERRORES.desconocido,
    };
  }

  const estado = structuredClone(estadoActual);
  const error = manejar(estado, accion, ahora);

  if (error) {
    return {
      estado: estadoActual,
      error,
    };
  }

  return {
    estado,
    error: null,
  };
}
