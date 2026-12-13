// Punto de entrada: une la red, las reglas y las vistas

import QRCode from 'qrcode';

import { aplicar, crearPartida, buscarJugador, ERRORES } from './partida/partida.js';
import { puedeMarcar } from './tabla/tabla.js';
import { abrirSala, unirse, nuevoCodigo, codigoValido } from './red/red.js';
import { COLORES } from './comun/html.js';
import { sonarCarta, alternarSonido, botonSonido } from './comun/sonido.js';
import { montarInicio } from './inicio/inicio.js';
import { montarMonitor } from './monitor/monitor.js';
import { montarJugador } from './jugador/jugador.js';
import { montarControl } from './control/control.js';

const DOCE_HORAS = 12 * 3600 * 1000;

const ACCIONES_CONTROL = ['configurar', 'pasar', 'iniciar', 'nuevaRonda'];

const ACCIONES_JUGADOR = ['marcar', 'loteria', 'barajar', 'color'];

const ROLES_CLIENTE = ['jugador', 'control'];

// Textos que ve el usuario
const TEXTOS = {
  claveMala: 'La clave tiene 5 letras, como aparece en la pantalla',
  sinSala: 'No encuentro esa sala. Revisa la clave',
  conectando: 'Conectando con la sala',
  salirMonitor: 'Si sales se cierra la sala para todos. ¿Salir?',
};

const raiz = document.getElementById('app');

const avisos = document.getElementById('avisos');

// Almacenamiento: si el navegador lo bloquea, el juego sigue sin guardar
function leer(clave, almacen = localStorage) {
  try {
    return JSON.parse(almacen.getItem(clave));
  } catch {
    return null;
  }
}

function guardar(clave, valor, almacen = localStorage) {
  try {
    almacen.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento disponible
  }
}

function borrar(clave, almacen = localStorage) {
  try {
    almacen.removeItem(clave);
  } catch {
    // Sin almacenamiento disponible
  }
}

const yo = leer('loteria.yo') ?? {
  id: crypto.randomUUID(),
  nombre: '',
  color: COLORES[Math.floor(Math.random() * COLORES.length)],
};

const app = {
  pantalla: 'portada',
  rol: 'jugador',
  codigo: '',
  estado: null,
  red: null,
  conexiones: new Map(),
  qr: '',
  desfase: 0,
  temporizador: null,
  tiempoClave: null,
  inicioTiempo: 0,
  proyectando: false,
};

function ahora() {
  return Date.now() + app.desfase;
}

function avisar(texto) {
  avisos.textContent = texto;
  clearTimeout(avisar.espera);

  avisar.espera = setTimeout(() => {
    avisos.textContent = '';
  }, 3200);
}

function urlUnirse(codigo) {
  return `${location.origin}${location.pathname}?sala=${codigo}`;
}

function token(nombre) {
  return getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
}

// Monitor: es el anfitrión y el único que aplica las reglas

function hayControl() {
  return [...app.conexiones.values()].some((conexion) => conexion.rol === 'control');
}

function programarPase() {
  clearTimeout(app.temporizador);

  if (!app.estado.siguienteEn) {
    return;
  }

  const espera = Math.max(0, app.estado.siguienteEn - Date.now());

  app.temporizador = setTimeout(() => despachar({ tipo: 'pasar' }), espera);
}

function despachar(accion) {
  const { estado, error } = aplicar(app.estado, accion, Date.now());

  if (error) {
    return error;
  }

  if (estado.actual && estado.actual !== app.estado.actual) {
    sonarCarta();
  }

  app.estado = estado;

  guardar('loteria.monitor', {
    codigo: app.codigo,
    estado,
    guardadoEn: Date.now(),
  });

  app.red?.difundir({ t: 'estado', estado, ahora: Date.now() });
  programarPase();
  pintarTodo();

  return null;
}

function alMensajeMonitor(clave, mensaje) {
  if (!mensaje || typeof mensaje !== 'object') {
    return;
  }

  if (mensaje.t === 'hola') {
    const rol = mensaje.rol;
    const id = String(mensaje.id ?? '').slice(0, 64);

    if (!id || !ROLES_CLIENTE.includes(rol)) {
      return;
    }

    app.conexiones.set(clave, { id, rol });

    if (rol === 'jugador') {
      const error = despachar({ tipo: 'unir', id, nombre: mensaje.nombre, color: mensaje.color });

      if (error) {
        app.red.enviar(clave, { t: 'error', texto: error, fatal: true });
        return;
      }
    }

    app.red.enviar(clave, { t: 'estado', estado: app.estado, ahora: Date.now() });
    pintarTodo();
    return;
  }

  const conexion = app.conexiones.get(clave);
  const accion = mensaje.accion;

  if (mensaje.t !== 'accion' || !conexion || !accion) {
    return;
  }

  const permitidas = conexion.rol === 'control' ? ACCIONES_CONTROL : conexion.rol === 'jugador' ? ACCIONES_JUGADOR : [];

  if (!permitidas.includes(accion.tipo)) {
    return;
  }

  // El id siempre sale de la conexión, nunca del mensaje
  const error = despachar({
    tipo: accion.tipo,
    indice: Number(accion.indice),
    modo: accion.modo,
    segundos: accion.segundos,
    pausado: accion.pausado,
    color: accion.color,
    id: conexion.id,
  });

  if (error) {
    app.red.enviar(clave, { t: 'error', texto: error });
  }
}

function alCerrarMonitor(clave) {
  const conexion = app.conexiones.get(clave);

  app.conexiones.delete(clave);

  const sigue = [...app.conexiones.values()].some((otra) => otra.id === conexion?.id);

  if (conexion?.rol === 'jugador' && !sigue) {
    despachar({ tipo: 'salir', id: conexion.id });
  }

  pintarTodo();
}

function generarQr(codigo) {
  const colores = {
    dark: token('--color-fondo'),
    light: token('--color-texto'),
  };

  QRCode.toString(urlUnirse(codigo), { type: 'svg', margin: 1, color: colores }).then((svg) => {
    app.qr = svg;
    pintarTodo();
  });
}

// Proyector: otra ventana del mismo navegador que solo lee lo que guarda el monitor
function abrirProyector(codigo) {
  app.rol = 'espectador';
  app.codigo = codigo;
  app.pantalla = 'sala';
  app.proyectando = true;
  app.estado = leer('loteria.monitor')?.estado ?? null;

  generarQr(codigo);
  mantenerEncendida();

  window.addEventListener('storage', (evento) => {
    if (evento.key !== 'loteria.monitor') {
      return;
    }

    app.estado = leer('loteria.monitor')?.estado ?? null;
    pintarTodo();
  });

  const velo = document.createElement('button');

  velo.className = 'velo';
  velo.textContent = 'Toca para pantalla completa';

  velo.addEventListener('click', () => {
    document.documentElement.requestFullscreen?.().catch(() => {});
    velo.remove();
  });

  document.body.append(velo);
  pintarTodo();
}

// La pantalla del anfitrión y la del proyector no deben apagarse a media partida
function mantenerEncendida() {
  const pedir = () => navigator.wakeLock?.request('screen').catch(() => {});

  pedir();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pedir();
    }
  });
}

function crearSala(codigo, estadoGuardado) {
  app.rol = 'monitor';
  app.codigo = codigo;
  app.pantalla = 'sala';
  app.estado = estadoGuardado ?? crearPartida(codigo);

  // Tras recargar nadie está conectado hasta que vuelva a saludar
  for (const jugador of app.estado.jugadores) {
    jugador.conectado = false;
  }

  history.replaceState(null, '', `?monitor=${codigo}`);

  // El proyector lee esta copia
  guardar('loteria.monitor', {
    codigo,
    estado: app.estado,
    guardadoEn: Date.now(),
  });

  generarQr(codigo);
  mantenerEncendida();

  app.red = abrirSala(codigo, {
    alAbrir: () => pintarTodo(),
    alError: avisar,
    alMensaje: alMensajeMonitor,
    alCerrar: alCerrarMonitor,
  });

  programarPase();
  pintarTodo();
}

// Clientes: jugador o control

function entrar(codigo, rol) {
  app.rol = rol;
  app.codigo = codigo;
  app.pantalla = 'sala';
  app.estado = null;

  guardar('loteria.sala', { codigo, rol }, sessionStorage);
  history.replaceState(null, '', `?sala=${codigo}`);

  app.red = unirse(codigo, {
    alAbrir: () => {
      app.red.enviar({ t: 'hola', rol, ...yo });
    },

    alEstado: (estadoRed) => {
      if (estadoRed === 'sin-sala') {
        avisar(TEXTOS.sinSala);
      }
    },

    alMensaje: (mensaje) => {
      if (mensaje?.t === 'estado') {
        app.desfase = mensaje.ahora - Date.now();
        app.estado = mensaje.estado;
        pintarTodo();
        return;
      }

      if (mensaje?.t === 'error' && mensaje.fatal) {
        salir();
        app.codigo = codigo;
        app.pantalla = 'perfil';
        app.rol = 'jugador';
        pintarTodo();
        avisar(mensaje.texto);
        return;
      }

      if (mensaje?.t === 'error') {
        avisar(mensaje.texto);
      }
    },
  });

  pintarTodo();
}

// El monitor aplica la acción; los clientes la envían
function actuar(accion) {
  if (app.rol !== 'monitor') {
    app.red?.enviar({ t: 'accion', accion });
    return;
  }

  const error = despachar(accion);

  if (error) {
    avisar(error);
  }
}

function salir() {
  app.red?.cerrar();
  clearTimeout(app.temporizador);

  if (app.rol === 'monitor') {
    borrar('loteria.monitor');
  }

  borrar('loteria.sala', sessionStorage);
  history.replaceState(null, '', location.pathname);

  app.red = null;
  app.estado = null;
  app.conexiones.clear();
  app.qr = '';
  app.proyectando = false;
  app.pantalla = 'portada';
  app.rol = 'jugador';
  pintarTodo();
}

function pintarTodo() {
  if (app.pantalla !== 'sala') {
    montarInicio(raiz, {
      pantalla: app.pantalla,
      codigo: app.codigo,
      rol: app.rol,
      yo,
    });
    return;
  }

  if (!app.estado) {
    raiz.dataset.vista = 'espera';
    raiz.innerHTML = `<main class="inicio"><p class="cuerpo">${TEXTOS.conectando}.</p></main>`;
    return;
  }

  // La barra de tiempo arranca una vez por carta
  if (app.estado.siguienteEn !== app.tiempoClave) {
    app.tiempoClave = app.estado.siguienteEn;
    app.inicioTiempo = ahora();
  }

  const ctx = {
    estado: app.estado,
    yo,
    qr: app.qr,
    urlUnirse: urlUnirse(app.codigo),
    hayControl: hayControl(),
    inicioTiempo: app.inicioTiempo,
    soloVer: app.rol === 'espectador',
    proyectando: app.proyectando,
  };

  if (app.rol === 'jugador') {
    montarJugador(raiz, ctx);
  } else if (app.rol === 'control') {
    montarControl(raiz, ctx);
  } else {
    montarMonitor(raiz, ctx);
  }
}

// Eventos

function marcar(indice) {
  const jugador = buscarJugador(app.estado, yo.id);

  if (!jugador || !puedeMarcar(jugador.tabla, jugador.fichas, indice, app.estado.actual)) {
    avisar(ERRORES.noTurno);
    return;
  }

  actuar({ tipo: 'marcar', indice });
}

function alClic(evento) {
  const boton = evento.target.closest('[data-accion]');

  if (!boton || boton.disabled) {
    return;
  }

  const { accion, valor } = boton.dataset;

  if (accion === 'crear') {
    crearSala(nuevoCodigo());
  } else if (accion === 'volver') {
    app.pantalla = 'portada';
    history.replaceState(null, '', location.pathname);
    pintarTodo();
  } else if (accion === 'color') {
    yo.color = valor;
    guardar('loteria.yo', yo);

    if (app.pantalla === 'sala') {
      actuar({ tipo: 'color', color: valor });
    }

    pintarTodo();
  } else if (accion === 'rol') {
    app.rol = valor;
    pintarTodo();
  } else if (accion === 'salir') {
    if (app.rol !== 'monitor' || confirm(TEXTOS.salirMonitor)) {
      salir();
    }
  } else if (accion === 'sonido') {
    alternarSonido();
    // La barra no se repinta: basta con cambiar este botón
    boton.outerHTML = botonSonido();
  } else if (accion === 'abrirProyector') {
    window.open(`?proyector=${app.codigo}`, 'proyector');
  } else if (accion === 'modo') {
    actuar({ tipo: 'configurar', modo: valor });
  } else if (accion === 'segundos') {
    actuar({ tipo: 'configurar', segundos: Number(valor) });
  } else if (accion === 'pausa') {
    actuar({ tipo: 'configurar', pausado: !app.estado.pausado });
  } else if (accion === 'marcar') {
    marcar(Number(valor));
  } else {
    actuar({ tipo: accion });
  }
}

function alEnviar(evento) {
  const formulario = evento.target.closest('[data-formulario]');

  if (!formulario) {
    return;
  }

  evento.preventDefault();

  if (formulario.dataset.formulario === 'unirse') {
    const codigo = formulario.codigo.value.trim().toUpperCase();

    if (!codigoValido(codigo)) {
      avisar(TEXTOS.claveMala);
      return;
    }

    app.codigo = codigo;
    app.pantalla = 'perfil';
    history.replaceState(null, '', `?sala=${codigo}`);
    pintarTodo();
    return;
  }

  yo.nombre = formulario.nombre.value.trim();
  guardar('loteria.yo', yo);
  entrar(app.codigo, app.rol);
}

// Barra espaciadora: el monitor pasa carta en modo manual
function alTeclear(evento) {
  const libre = evento.target === document.body;
  const manual = app.rol === 'monitor' && app.estado?.fase === 'jugando' && app.estado.modo === 'manual';

  if (evento.code === 'Space' && libre && manual) {
    evento.preventDefault();
    actuar({ tipo: 'pasar' });
  }
}

raiz.addEventListener('click', alClic);
raiz.addEventListener('submit', alEnviar);
document.addEventListener('keydown', alTeclear);

// Arranque: reanuda el monitor o la sala si se recargó la página

function arrancar() {
  const parametros = new URLSearchParams(location.search);
  const monitor = parametros.get('monitor');
  const proyector = parametros.get('proyector');
  const sala = (parametros.get('sala') ?? '').toUpperCase();
  const guardado = leer('loteria.monitor');
  const sesion = leer('loteria.sala', sessionStorage);

  if (codigoValido(proyector ?? '')) {
    abrirProyector(proyector);
    return;
  }

  if (monitor && guardado?.codigo === monitor && Date.now() - guardado.guardadoEn < DOCE_HORAS) {
    crearSala(monitor, guardado.estado);
    return;
  }

  // Una sesión con un rol que ya no existe vuelve al perfil
  if (codigoValido(sala) && sesion?.codigo === sala && ROLES_CLIENTE.includes(sesion.rol)) {
    entrar(sala, sesion.rol);
    return;
  }

  if (codigoValido(sala)) {
    app.codigo = sala;
    app.pantalla = 'perfil';
  }

  pintarTodo();
}

arrancar();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
