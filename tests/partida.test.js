import test from 'node:test';
import assert from 'node:assert/strict';

import { CARTAS, POR_ID } from '../src/mazo/cartas.js';
import { barajar, nuevoMazo } from '../src/mazo/mazo.js';
import { crearTabla, puedeMarcar, estaLlena, CASILLAS } from '../src/tabla/tabla.js';
import { aplicar, crearPartida, buscarJugador, ERRORES } from '../src/partida/partida.js';

// Aplica una acción y falla si hubo error
function hacer(estado, accion, ahora = 0) {
  const resultado = aplicar(estado, accion, ahora);

  assert.equal(resultado.error, null, `${accion.tipo}: ${resultado.error}`);

  return resultado.estado;
}

function partidaDeTres() {
  let estado = crearPartida('ABCDE');

  estado = hacer(estado, { tipo: 'unir', id: 'a', nombre: 'Ana' });
  estado = hacer(estado, { tipo: 'unir', id: 'b', nombre: 'Beto' });
  estado = hacer(estado, { tipo: 'unir', id: 'c', nombre: 'Caro' });

  return hacer(estado, { tipo: 'iniciar' });
}

// Los jugadores indicados marcan cada carta en turno y cantan lotería al llenar
function jugar(estado, ids) {
  while (estado.fase === 'jugando') {
    for (const id of ids) {
      const jugador = buscarJugador(estado, id);
      const indice = jugador.tabla.indexOf(estado.actual);

      if (jugador.lugar !== null || indice < 0) {
        continue;
      }

      estado = hacer(estado, { tipo: 'marcar', id, indice });

      if (estaLlena(buscarJugador(estado, id).fichas)) {
        estado = hacer(estado, { tipo: 'loteria', id });
      }
    }

    if (estado.fase === 'jugando') {
      estado = hacer(estado, { tipo: 'pasar' });
    }
  }

  return estado;
}

test('cada carta tiene id único, nombre y canto', () => {
  assert.equal(POR_ID.size, CARTAS.length);

  for (const carta of CARTAS) {
    assert.ok(carta.nombre);
    assert.ok(carta.canto);
  }
});

test('barajar no pierde ni repite cartas', () => {
  const mazo = nuevoMazo();

  assert.equal(new Set(mazo).size, CARTAS.length);
  assert.deepEqual(barajar([1, 2, 3]).sort(), [1, 2, 3]);
});

test('la tabla tiene 16 cartas distintas', () => {
  const tabla = crearTabla();

  assert.equal(tabla.length, CASILLAS);
  assert.equal(new Set(tabla).size, CASILLAS);
});

test('solo se marca la carta en turno', () => {
  const tabla = ['x', 'y'];

  assert.equal(puedeMarcar(tabla, [], 0, 'x'), true);
  assert.equal(puedeMarcar(tabla, [], 1, 'x'), false);
  assert.equal(puedeMarcar(tabla, [0], 0, 'x'), false);
  assert.equal(puedeMarcar(tabla, [], 0, null), false);
});

test('no inicia con menos de dos jugadores', () => {
  let estado = crearPartida('ABCDE');

  estado = hacer(estado, { tipo: 'unir', id: 'a' });

  assert.equal(aplicar(estado, { tipo: 'iniciar' }).error, ERRORES.pocos);
});

test('no entra un jugador nuevo con la partida empezada', () => {
  const estado = partidaDeTres();

  assert.equal(aplicar(estado, { tipo: 'unir', id: 'z' }).error, ERRORES.empezada);
});

test('un jugador que vuelve conserva su tabla', () => {
  let estado = partidaDeTres();
  const tablaAntes = buscarJugador(estado, 'a').tabla;

  estado = hacer(estado, { tipo: 'salir', id: 'a' });
  estado = hacer(estado, { tipo: 'unir', id: 'a', nombre: 'Ana' });

  assert.deepEqual(buscarJugador(estado, 'a').tabla, tablaAntes);
  assert.equal(buscarJugador(estado, 'a').conectado, true);
});

test('una carta que ya pasó no se puede marcar', () => {
  let estado = partidaDeTres();
  const tabla = buscarJugador(estado, 'a').tabla;

  while (!tabla.includes(estado.actual)) {
    estado = hacer(estado, { tipo: 'pasar' });
  }

  const indice = tabla.indexOf(estado.actual);

  estado = hacer(estado, { tipo: 'pasar' });

  assert.equal(aplicar(estado, { tipo: 'marcar', id: 'a', indice }).error, ERRORES.noTurno);
});

test('lotería con la tabla incompleta se rechaza', () => {
  const estado = partidaDeTres();

  assert.equal(aplicar(estado, { tipo: 'loteria', id: 'a' }).error, ERRORES.noLlena);
});

test('ranking por orden de lotería y pierde el que queda', () => {
  const estado = jugar(partidaDeTres(), ['a', 'b']);

  assert.equal(estado.fase, 'fin');
  assert.equal(estado.ranking.length, 2);
  assert.deepEqual([...estado.ranking].sort(), ['a', 'b']);
  assert.deepEqual(estado.perdedores, ['c']);
  assert.equal(buscarJugador(estado, estado.ranking[0]).lugar, 1);
});

test('si se acaba el mazo pierden todos los que no llenaron', () => {
  const estado = jugar(partidaDeTres(), []);

  assert.equal(estado.fase, 'fin');
  assert.deepEqual(estado.perdedores, ['a', 'b', 'c']);
});

test('automático programa la siguiente carta y la pausa la detiene', () => {
  let estado = partidaDeTres();

  estado = hacer(estado, { tipo: 'configurar', modo: 'auto', segundos: 8 }, 1000);

  assert.equal(estado.siguienteEn, 9000);

  estado = hacer(estado, { tipo: 'configurar', pausado: true }, 2000);

  assert.equal(estado.siguienteEn, null);
  assert.equal(aplicar(estado, { tipo: 'configurar', segundos: 4 }).error, ERRORES.segundos);
});

test('nueva ronda regresa al lobby con fichas limpias', () => {
  let estado = jugar(partidaDeTres(), []);

  estado = hacer(estado, { tipo: 'nuevaRonda' });

  assert.equal(estado.fase, 'lobby');
  assert.deepEqual(buscarJugador(estado, 'a').fichas, []);
  assert.equal(buscarJugador(estado, 'a').lugar, null);
});
