# Auditoría de diseño

Revisión de todas las pantallas contra `docs/DESIGN.md` con las skills ui-ux-pro-max, Hallmark e impeccable.

## Corregido

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| Fondos planos | DESIGN.md: fondo índigo a navy y cada tarjeta con su propio degradado | Degradado de página; paneles índigo; lobby morado a rosa; ranking y lotería en verde |
| Botón secundario con texto del color de fondo | DESIGN.md: texto y borde `#23272A` | Token `--color-casi-negro` |
| Botón fantasma con borde translúcido | DESIGN.md: borde blanco de 1px | Borde blanco, relleno tenue al pasar |
| Blurple en la barra de tiempo y la URL del proyector | DESIGN.md: Blurple solo en CTA y foco | Barra blanca, URL en Fog |
| Botón Lotería tapado por la barra de gestos | ui-ux-pro-max: zonas seguras | Margen con `safe-area-inset-bottom` |
| Botones del lobby pegados | ui-ux-pro-max: 8 px o más entre controles | Separación de 12 px |
| Deshabilitado solo con opacidad | Hallmark 39a | Relleno y texto apagados |
| Ficha y avisos ocultos sin script | Hallmark 62 | Visibles por defecto con `@starting-style` |

## Se mantiene a propósito

| Aviso | Motivo |
|-------|--------|
| Hallmark 2a: degradado morado a rosa | Es el degradado de tarjeta que define DESIGN.md |
| Hallmark 7b: blanco puro | DESIGN.md usa Snow `#FFFFFF` para titulares y texto principal |
| Hallmark 20: sello en comentario | La regla del proyecto pide solo los comentarios necesarios |

## Revisado sin cambios

- Titulares en mayúsculas, peso 900 y tracking `-0.01em`; cuerpo Inter 16 px con interlineado 1.5.
- Radios: botones 12 px, tarjetas 16 px, paneles 24 px, pastillas 104 px.
- Sin sombras en paneles.
- Foco visible en todos los controles, objetivos táctiles de 48 px o más, movimiento reducido respetado.
- Iconos en SVG, sin emojis.

## Jugador y control en celular

Revisión a 390 px con capturas de la portada, el perfil, el control en lobby, partida y fin, y la tabla del jugador.

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| La portada se desbordaba a la derecha | ui-ux-pro-max: sin scroll horizontal | Columnas `minmax(0, 1fr)` en portada y formularios |
| Logo enorme en el perfil | DESIGN.md: logo como marca, no como protagonista | Tamaño fijo de 72 y 88 px |
| El nombre de la carta se partía a media palabra en el control | ui-ux-pro-max: legibilidad | Tamaño que escala con la pantalla, sin cortar palabras |
| Control en lobby casi vacío | ui-ux-pro-max: estado visible | Tarjeta con los jugadores que entran |
| Ajustes y ranking del control flotando sin fondo | DESIGN.md: cada bloque en su tarjeta con degradado | Tarjetas índigo; ranking verde solo cuando alguien termina |
| Aviso de derrota en rojo sobre fondo oscuro | Contraste WCAG AA | Tarjeta con degradado rojo y texto blanco |

## Monitor en partida

Revisión a 1920×1080 y 1280×720 con 3 jugadores, en manual, automático, pausa y con ranking en plena partida.

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| Clave de sala a 16 px en gris | Lectura a distancia en proyección | Clave en fuente de título, blanca, 36 px; logo de 72 px |
| Historial con miniaturas de 56 px y panel estirado vacío | Lectura a distancia | Miniaturas de 88 px, total en el título, panel ajustado a su contenido |
| Carta anterior igual a las demás | ui-ux-pro-max: estado reciente visible | Marco blanco en la carta anterior |
| Mazo casi del tamaño de la carta en turno | Jerarquía: una sola protagonista | Mazo a un tercio del alto; conteo con el número en fuente de título |
| Canto de 20 px en gris en automático | Lectura a distancia | Canto blanco de hasta 32 px |
| La pausa solo quitaba la barra de tiempo | ui-ux-pro-max: estado del sistema visible | Pastilla "En pausa" bajo la carta |
| "Perdió" en rojo sobre fila oscura | Contraste WCAG AA | Etiqueta con degradado rojo y texto blanco, también en fin y control |

## Fin del monitor

Revisión a 1920×1080 y 1280×720 con 3 jugadores y con 20 jugadores de nombre de 20 caracteres.

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| A 1280×720 la tarjeta se salía de la pantalla | Sin scroll en proyección | Título de 36 a 72 px según el ancho, márgenes y relleno ajustados |
| Ganadora igual al resto de filas | Jerarquía: el resultado es lo principal | Primer lugar a todo el ancho, en verde y en fuente de título |
| Nombres de 16 px | Lectura a distancia | Filas de 20 px |
| Sin clave de sala y logo más chico que en partida | Consistencia entre pantallas | Barra igual a la de la partida |
| Con 20 jugadores la lista no cabía y "Perdió" se partía | Sin scroll en proyección | Columnas, nombres en una línea con puntos suspensivos y nombre completo en `title`; filas compactas en pantallas de 800 px de alto o menos |
| Sin contexto del cierre | ui-ux-pro-max: estado visible | Resumen "Salieron N de M cartas" |

## Lobby del monitor

Revisión a 1920×1080 y 1280×720 con 0, 3 y 20 jugadores reales, en la ventana del monitor y en la del proyector.

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| Logo de 56 px, distinto al de partida y fin | Consistencia entre pantallas | 72 px |
| Título, QR y clave sueltos sobre el fondo | DESIGN.md: cada bloque en su tarjeta con degradado | Tarjeta índigo; QR y clave lado a lado |
| URL de 13 px | Legibilidad | 16 px |
| Sin conteo de jugadores | ui-ux-pro-max: estado visible | "Jugadores (N/20)" |
| "Abrir proyector" blanco sólido junto al CTA | DESIGN.md: un solo CTA fuerte | Botón fantasma con borde blanco |
| Con 20 jugadores "Iniciar partida" quedaba fuera de la pantalla a 720 px | Acción principal siempre visible | Lista con alto máximo y scroll interno; nombres en una línea con nombre completo en `title` |
| Con 20 jugadores el proyector se desbordaba a 720 px | Sin scroll en proyección | Título, clave y espacios más chicos en pantallas de 800 px de alto o menos |

## Monitor y proyector

Las dos ventanas mostraban lo mismo durante la partida y el fin; solo cambiaban los botones. Ahora cada una tiene su papel.

| Ventana | Para quién | Qué muestra |
|---------|------------|-------------|
| Proyector | El público | Mazo, carta en turno con volteo, historial, ranking y fin en grande, sin botones. El canto solo en automático. |
| Monitor | El anfitrión | Panel privado: carta en turno con su canto siempre, pase de cartas, avance de cada jugador (fichas de 16, lugar, desconectado), últimas 6 cartas y resultado con "Otra ronda". "Abrir proyector" queda en la barra para reabrirlo. |

Cabe sin scroll a 1920×1080 y 1280×720: la carta del panel escala con el alto y la lista de avance se desplaza por dentro.

## Panel del anfitrión con 20 jugadores

Revisión a 1920×1080 y 1280×720 con 20 jugadores reales: 8 marcando, ganadores a media partida y 2 desconectados, en manual, automático y fin.

| Hallazgo | Regla | Cambio |
|----------|-------|--------|
| Los desconectados quedaban al fondo de la lista con scroll | ui-ux-pro-max: estado crítico visible | Resumen arriba de la lista: conectados, desconectados en etiqueta roja y cuántos ya llenaron |
| Solo cabían 11 de 20 filas a 1920 y 5 a 1280 | Ver a todos sin desplazarse | Desde 9 jugadores la lista va en dos columnas: caben 20 a 1920 y 10 a 1280 |
| "Desconectado" cortaba el nombre | Nombres legibles | Etiqueta "Sin señal" |
| En el fin la columna izquierda quedaba casi vacía | Aprovechar el espacio | El resultado toma más ancho y todo el alto: caben 16 de 20 a 1280 |

## Colores de ficha

Dos jugadores podían tener el mismo color y se confundían en el avance y el ranking.

- La sala asigna un color libre si el elegido ya está tomado; con más de 8 jugadores los colores se repiten.
- En el lobby del celular el jugador ve los 8 colores en una fila: el suyo con borde y los ocupados tachados y deshabilitados.

## Sin "Solo ver"

El perfil ofrecía tres formas de participar. "Solo ver" duplicaba lo que ya hace la ventana del proyector, así que se quitó: en el celular solo quedan Jugar y Pasar cartas. Quien llega con la partida empezada ve "La partida ya empezó. Espera la siguiente ronda".
