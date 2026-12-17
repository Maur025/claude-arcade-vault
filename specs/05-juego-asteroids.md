# SPEC 05 — Juego Asteroids

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-16
> **Objetivo:** Portar el juego de `references/started-games/02-asteroids/` a un módulo TypeScript y jugarlo de verdad en `/games/asteroids/play`, sustituyendo la entrada «ROCAS» del catálogo por «ASTEROIDS».

---

## Por qué existe este spec

El reproductor actual (`components/game-player.tsx`) simula una partida: suma puntos al azar y dibuja una arena de adorno.
`02-asteroids` es el primer juego real y llega como un `game.js` con variables globales, `window.addEventListener` sin limpieza y un `requestAnimationFrame` que nunca se detiene.
Con `cacheComponents` la ruta se oculta con `<Activity>` en lugar de desmontarse, así que ese código seguiría ejecutándose en segundo plano y capturaría el teclado en el resto de la plataforma.
Hay que reescribirlo con ciclo de vida explícito, no copiarlo.

---

## Alcance

**Dentro:**

- Módulo del juego en `lib/games/asteroids/`, portado de `game.js` sin cambiar las reglas, las velocidades ni las puntuaciones.
- API del motor: `createAsteroids(canvas, callbacks)` con `attach`, `detach`, `pause`, `resume` y `restart`.
- Componente cliente `components/asteroids-canvas.tsx` que monta el motor en un `<canvas>`.
- `GamePlayer` usa el motor real cuando el juego es `asteroids`; el resto de juegos siguen con la simulación actual.
- HUD híbrido: puntuación, vidas y nivel salen del HUD HTML de la plataforma; los contadores `TRIPLE` y `ESCUDO` se siguen dibujando en el canvas.
- Botones PAUSA/REANUDAR y FIN, y modal «FIN DEL JUEGO» de la plataforma, conectados al motor.
- Escalado responsivo: el canvas mantiene 800×600 lógicos y se escala por CSS al ancho de `.crt-screen` conservando 4:3.
- Pausa automática y liberación del teclado cuando la ruta se oculta por `<Activity>`.
- Renombrar la entrada del catálogo `rocas` / «ROCAS» a `asteroids` / «ASTEROIDS», con su clase de portada, su descripción y su mención en la actividad de la Home.

**Fuera de alcance (para specs futuros):**

- Guardar la puntuación en Supabase. «GUARDAR PUNTUACIÓN» sigue siendo visual, como hoy.
- Controles táctiles y aviso en móvil.
- Cambiar el estilo vectorial blanco del original por la paleta neón del tema.
- OVNIs, nuevos power-ups, sonido, pantalla de título o ajustes de dificultad.
- HiDPI (`devicePixelRatio`) en el canvas.
- Portar los otros juegos de `references/started-games/` (`03-tetris`, `04-arkanoid`).
- Cifras reales de partidas (`best`, `plays`) y Salón de la Fama real.
- Tests automatizados.

---

## Modelo de datos

No se persiste nada. Contrato entre el motor y React, en `lib/games/asteroids/types.ts`:

```ts
export type AsteroidsStats = {
  score: number;
  lives: number;
  level: number;
};

export type AsteroidsCallbacks = {
  onStats: (stats: AsteroidsStats) => void; // solo cuando algún valor cambia
  onGameOver: (finalScore: number) => void; // al perder la última vida
};

export type AsteroidsGame = {
  attach: () => void; // registra teclado y arranca el loop, en pausa si ya estaba pausado
  detach: () => void; // quita listeners, cancela el frame y limpia las teclas
  pause: () => void;
  resume: () => void; // reinicia la referencia de tiempo para no dar un salto de dt
  restart: () => void; // nueva partida con 3 vidas, nivel 1 y 0 puntos
};
```

Convenciones del motor:

- Todo el estado vive dentro de la clausura de `createAsteroids`. No hay variables globales de módulo.
- El motor no toca `window` ni `document` al importarse, solo en `attach`. Así el módulo no rompe el prerenderizado.
- Origen arriba a la izquierda. Tamaño lógico `W = 800`, `H = 600`.
- Las constantes (`TRIPLE_SHOT_DURATION`, `SHIELD_DURATION`, `RADII`, `POINTS`, etc.) se copian de `game.js` con los mismos valores.

Cambios en el catálogo (`lib/games.ts`):

| Campo   | Antes                                    | Después                                                                  |
| ------- | ---------------------------------------- | ------------------------------------------------------------------------ |
| `id`    | `rocas`                                  | `asteroids`                                                              |
| `title` | `ROCAS`                                  | `ASTEROIDS`                                                              |
| `long`  | Menciona «OVNIs en el horizonte».        | Sin OVNIs; menciona disparo triple y escudo, que sí existen en el juego. |
| `cover` | `cover-rocas`                            | `cover-asteroids`                                                        |
| Resto   | `cat`, `color`, `best`, `plays`, `short` | Sin cambios.                                                             |

---

## Estructura de archivos

| Archivo                            | Contenido                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------- |
| `lib/games/asteroids/types.ts`     | Tipos del contrato de arriba.                                                         |
| `lib/games/asteroids/constants.ts` | `W`, `H`, constantes de power-ups, `RADII`, `SPEEDS`, `POINTS`, `BIG_SHAPE`.          |
| `lib/games/asteroids/entities.ts`  | `Bullet`, `Asteroid`, `Ship`, `Particle`, `PowerUp`, sin leer globales.               |
| `lib/games/asteroids/engine.ts`    | `createAsteroids`: estado, `update`, `draw`, loop, teclado y callbacks.               |
| `components/asteroids-canvas.tsx`  | Client Component: `<canvas>`, crea el motor, `attach`/`detach` desde un effect.       |
| `components/game-player.tsx`       | Elige entre simulación y motor real según `game.id`; conecta HUD, pausa, FIN y modal. |
| `lib/games.ts`                     | Entrada renombrada.                                                                   |
| `lib/home.ts`                      | La actividad en vivo dice «Asteroids» en lugar de «Rocas».                            |
| `app/globals.css`                  | `.cover-rocas` pasa a `.cover-asteroids`; estilo de escalado del canvas.              |

`references/started-games/02-asteroids/` no se modifica: es la referencia.

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/` la documentación de Cache Components (comportamiento de `<Activity>` con effects) y de Client Components.

1. Renombrar la entrada del catálogo: `lib/games.ts`, `lib/home.ts` y la clase `.cover-rocas` en `app/globals.css`. Comprobar que `/games/asteroids` y `/games/asteroids/play` cargan con la simulación actual y que `/games/rocas` da 404.
2. Crear `lib/games/asteroids/types.ts` y `constants.ts` con los valores de `game.js`.
3. Crear `lib/games/asteroids/entities.ts`: portar las cinco clases. Reciben el contexto y las teclas como parámetros en lugar de leer globales; el estado del power-up (`tripleShotTimer`, `shieldTimer`) llega a `Ship` por parámetro.
4. Crear `lib/games/asteroids/engine.ts` con `createAsteroids`: estado, `update`, `draw`, loop con `dt` limitado a 0,05 s, teclado en `attach`/`detach`, `pause`/`resume`/`restart` y los dos callbacks. Se quitan del canvas el `SCORE`, el `NIVEL`, los iconos de vida y el overlay `GAME OVER`; se conservan `TRIPLE` y `ESCUDO`. `Espacio` ya no reinicia: lo hace el modal.
5. Crear `components/asteroids-canvas.tsx` y montarlo en `GamePlayer` dentro de `.crt-screen` cuando `game.id === "asteroids"`. El motor se crea una vez (ref) y el effect llama a `attach` al montar o mostrarse y a `detach` al limpiar. Conectar `onStats` al HUD y `onGameOver` al modal.
6. Conectar PAUSA/REANUDAR, FIN, «JUGAR DE NUEVO» y SALIR con el motor. Al ocultarse la ruta, el motor queda en pausa y al volver sigue en pausa. SALIR reinicia la partida.
7. Escalar el canvas por CSS al ancho de `.crt-screen` con relación 4:3. Comprobar a 375 px, 768 px y escritorio.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

**Catálogo**

- [x] `/games/asteroids` y `/games/asteroids/play` cargan; `/games/rocas` devuelve 404.
- [x] La biblioteca, la Home y la ficha del juego muestran «ASTEROIDS» y la portada se ve igual que la de «ROCAS».
- [x] La descripción de la ficha no menciona OVNIs.
- [x] La actividad en vivo de la Home dice «Asteroids». `grep -ri rocas app components lib` no devuelve resultados.

**Juego**

- [x] La nave gira con `←` `→`, propulsa con `↑` y dispara con `Espacio`, con el cooldown de 0,2 s del original.
- [x] El espacio es toroidal: nave, balas, asteroides y power-ups reaparecen por el borde opuesto.
- [x] Un asteroide grande da 20 puntos, uno mediano 50 y uno pequeño 100, y se parte en dos del tamaño inferior.
- [x] Aparecen el power-up de disparo triple (una vez por nivel) y el de escudo (a intervalos de 15 a 25 s), y dibujan `TRIPLE n s` y `ESCUDO n s` en el canvas.
- [x] Al chocar se pierde una vida, se reaparece tras 2 s con 3 s de invencibilidad parpadeante, y sin vidas se acaba la partida.
- [x] Al limpiar todos los asteroides se pasa al nivel siguiente con `3 + nivel` asteroides.
- [x] El canvas no dibuja `SCORE`, `NIVEL`, iconos de vida ni `GAME OVER`.

**Integración con la plataforma**

- [x] El HUD HTML muestra puntuación, vidas y nivel reales y se actualiza al jugar.
- [x] PAUSA congela el juego y muestra «EN PAUSA»; REANUDAR continúa sin salto de movimiento.
- [x] Al perder la última vida aparece el modal «FIN DEL JUEGO» con la puntuación real.
- [x] FIN abre el modal con la puntuación actual y deja el juego detenido.
- [x] «JUGAR DE NUEVO» empieza una partida con 0 puntos, 3 vidas y nivel 1.
- [x] Con el modal abierto o en pausa, `Espacio` y las flechas no mueven la nave ni bloquean el scroll ni la escritura del nombre.
- [x] «GUARDAR PUNTUACIÓN» muestra el aviso visual y no hace ninguna petición de red.

**Ciclo de vida y teclado**

- [x] Al navegar a otra ruta, el juego queda en pausa, no hay ningún `requestAnimationFrame` activo y las flechas y `Espacio` vuelven a hacer scroll y a activar botones en la nueva ruta.
- [x] Al volver a `/games/asteroids/play` el juego sigue en pausa, con el mismo estado y sin teclas «pegadas».
- [x] SALIR y luego entrar de nuevo muestra una partida nueva.
- [x] Tras pulsar REANUDAR con el ratón, `Espacio` dispara y no vuelve a pulsar el botón.
- [x] La consola no muestra errores ni avisos de hidratación en la ruta del juego.

**Escalado y otros juegos**

- [x] A 375 px, 768 px y 1280 px de ancho el canvas conserva 4:3, no desborda `.crt-screen` y los disparos y colisiones siguen funcionando.
- [x] `/games/bloque-buster/play` y las otras seis rutas de juego siguen con la simulación de antes.
- [x] `pnpm lint` y `pnpm build` terminan sin errores.

---

## Decisiones

- **Sí:** módulo TypeScript con ciclo de vida (`attach`/`detach`). Es la única opción que cumple con `<Activity>` y permite alimentar el HUD de la plataforma.
- **No:** `<iframe>` con el HTML original. No se puede pausar con `<Activity>` ni leer puntuación sin `postMessage`.
- **No:** cargar `game.js` con `next/script`. Usa globales y listeners en `window` sin limpieza.
- **Sí:** renombrar la entrada `rocas` a `asteroids`, no crear una nueva. Evita un noveno juego duplicado y mantiene las cifras de la Home y la biblioteca. Cambia la URL, pero la plataforma aún no está publicada.
- **Sí:** HUD híbrido. Puntuación, vidas y nivel en el HUD HTML para ser coherentes con los demás juegos; `TRIPLE` y `ESCUDO` en el canvas porque son estado del juego y no tienen sitio en el HUD de la plantilla.
- **Sí:** el modal «FIN DEL JUEGO» de la plataforma sustituye al overlay del canvas, así «GUARDAR PUNTUACIÓN» queda listo para el spec de puntuaciones.
- **Sí:** al volver a la ruta el juego queda en pausa, no reanuda solo. Evita perder una vida mientras la persona aún no mira la pantalla.
- **Sí:** reglas, velocidades y puntuaciones idénticas al original. Este spec porta, no rebalancea.
- **Sí:** escalado por CSS sobre 800×600 lógicos. Mantiene las coordenadas del juego sin tocar.
- **No:** HiDPI. Con trazos de 1,5 px escalados por CSS se verán algo suaves; se acepta.
- **No:** guardar puntuaciones, controles táctiles ni estilo neón. Cada uno es otro spec.
- **Sí:** la referencia en `references/started-games/` no se toca.

---

## Riesgos

| Riesgo                                                                                                                 | Mitigación                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Con `<Activity>`, el effect se limpia y se vuelve a ejecutar, y un motor creado dentro del effect perdería la partida. | El motor se crea una vez en un ref; el effect solo llama a `attach` y `detach`.                         |
| Con un botón del HUD enfocado, `Espacio` lo activa en lugar de disparar.                                               | Devolver el foco al canvas (`tabIndex={0}`) tras pulsar PAUSA o REANUDAR. Se verifica en los criterios. |
| El motor captura flechas y `Espacio` con `preventDefault` y rompe el scroll o el campo de nombre del modal.            | Solo llama a `preventDefault` mientras el juego corre y no está en pausa ni terminado.                  |
| Teclas «pegadas» si se oculta la ruta con una tecla pulsada.                                                           | `detach` vacía el mapa de teclas.                                                                       |
| Salto grande de `dt` al reanudar.                                                                                      | `resume` reinicia la referencia de tiempo; además `dt` se limita a 0,05 s.                              |
| Acceso a `window` o `document` durante el prerenderizado.                                                              | El módulo no toca el DOM al importarse; solo `attach`, que corre en un effect.                          |
| Renombrar `rocas` deja enlaces o marcadores antiguos rotos.                                                            | Aceptado. La verificación con `grep` asegura que no queda ninguna referencia interna.                   |

---

## Qué **no** entra en este spec

- Guardar puntuaciones en Supabase ni Salón de la Fama real.
- Controles táctiles o aviso para móvil.
- Estilo neón del tema para el juego.
- OVNIs, sonido, nuevos power-ups o cambios de balance.
- Portar `03-tetris` ni `04-arkanoid`.

Cada una de esas, si llega, va en su propio spec.
