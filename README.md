# Lotería

Lotería mexicana multijugador por salas. Una pantalla proyectada pasa las cartas, cada celular es una tabla y otro celular puede hacer de gritón. Funciona entre navegadores con P2P (WebRTC por PeerJS), sin servidor propio.

## Cómo se juega

1. En la laptop: **Crear sala**. Aparece un QR y una clave de 5 letras. **Abrir proyector** abre otra ventana para pasarla a la TV o proyector: muestra el QR, la clave y quién se une, y luego la partida en grande. Tócala una vez para pantalla completa. La ventana del monitor queda como panel del anfitrión: carta en turno con su canto, pase de cartas y avance de cada jugador.
2. Cada persona escanea el QR (o escribe la clave), pone su nombre, elige color y cómo participa: **Jugar** o **Pasar cartas**. Los colores que ya tiene otro jugador quedan bloqueados; si alguien entra con uno tomado, la sala le da uno libre.
3. Los jugadores ven su tabla 4x4 y pueden pedir **Otra tabla** antes de empezar.
4. Se elige el pase: **Manual** (el gritón pasa cartas y ve el canto en su celular) o **Automático** (3, 5, 8 o 12 s por carta; el canto sale en la pantalla).
5. La ficha solo se coloca en la carta en turno. Si pasa y no marcaste, la perdiste.
6. Al llenar la tabla se activa **Lotería**. La partida sigue hasta que solo falta uno o se acaba el mazo; quien no llenó pierde.

Detalle completo en [docs/requerimientos.md](docs/requerimientos.md).

## Tecnologías

- HTML, CSS y JavaScript con módulos nativos. Sin compilación.
- [PeerJS](https://peerjs.com/) para la conexión P2P y [qrcode](https://www.npmjs.com/package/qrcode) para el QR, cargados desde jsDelivr con el import map de `index.html`.
- Pruebas con el corredor nativo de Node (`node --test`).
- Estilo basado en [docs/DESIGN.md](docs/DESIGN.md).

## Estructura

```
index.html                 página única
manifest.webmanifest       instalación como app
sw.js                      caché sin conexión
assets/cartas/             57 cartas y el reverso
assets/logo/               logos e íconos
src/
  main.js                  une red, reglas y vistas
  partida/partida.js       reglas de la partida (funciones puras)
  tabla/tabla.js           tabla 4x4 y fichas
  mazo/cartas.js           cartas y cantos
  mazo/mazo.js             barajar
  red/red.js               conexión P2P
  comun/html.js            ayudas de HTML
  inicio/ monitor/ jugador/ control/   una vista por carpeta
  estilos/                 tokens, base y componentes
tests/                     pruebas de las reglas
docs/                      requerimientos y guía de estilo
```

Para cambiar un canto, edita `src/mazo/cartas.js`.

## Desarrollo

Requiere Node 20 o más y Python 3.

```bash
npm install
```

```bash
npm run dev
```

Abre http://localhost:5173.

```bash
npm test
```

Para probar sin el servidor público de PeerJS, levanta uno local con `npm run peer` y en la consola del navegador escribe `localStorage.setItem('loteria.peer', '127.0.0.1:9000')`. Borra esa clave para volver al servidor público.

## Publicar en GitHub Pages

Sin Actions: **Settings, Pages, Build and deployment, Source: Deploy from a branch**, rama `main`, carpeta `/ (root)`. Cada push a `main` queda publicado en uno o dos minutos.

## Fases

| Fase | Estado | Dónde |
|------|--------|-------|
| Requerimientos | Hecho | `docs/requerimientos.md` |
| Diseño | Hecho | `docs/DESIGN.md`, `docs/auditoria-diseno.md`, `src/estilos/tokens.css` |
| Codificación | Hecho | `src/` |
| Prueba | Hecho | `tests/`, prueba de punta a punta manual con 4 navegadores |
| Mantenimiento | En curso | Pendientes abajo |

## Pendientes

- [ ] Sonido opcional al salir cada carta.
- [ ] Prueba de punta a punta automatizada dentro del repo.
- [ ] Mantener la pantalla encendida en el monitor (Wake Lock).
- [ ] Las tablas de todos viajan en el estado compartido; un jugador con herramientas de desarrollador podría verlas.

## Licencia

MIT. Ver [LICENSE](LICENSE).
