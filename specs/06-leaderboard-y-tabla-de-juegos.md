# SPEC 06 — Leaderboard y tabla de juegos

> **Estado:** Implementado
> **Depende de:** SPEC 04, SPEC 05
> **Fecha:** 2026-12-17
> **Objetivo:** Crear en Supabase las tablas `games` y `scores`, leer el catálogo desde la base de datos y guardar y mostrar puntuaciones reales por juego en la ficha `/games/[id]` y en el Salón de la Fama.

---

## Por qué existe este spec

El catálogo vive en `lib/games.ts` como un array fijo y las puntuaciones salen de `seededScores`, un generador aleatorio.
«GUARDAR PUNTUACIÓN» solo muestra un aviso visual y la base de datos de Supabase sigue sin tablas (SPEC 04).
Hace falta un esquema que sirva a Asteroids hoy y a los juegos que se añadan después sin cambiar la estructura: una fila en `games` y puntuaciones que apuntan a ella.

---

## Alcance

**Dentro:**

- Migraciones SQL versionadas en `supabase/migrations/` con las tablas `games` y `scores`, índices, RLS y seed de Asteroids.
- `games` como única fuente del catálogo: Home, biblioteca, ficha y reproductor leen de Supabase. Por ahora solo contiene `asteroids`.
- Los otros 7 juegos simulados desaparecen de la UI hasta que se porten y se inserten en `games`.
- Guardar la puntuación desde el modal «FIN DEL JUEGO» de Asteroids con un Server Action.
- Leaderboard por juego en `/games/[id]` (Top 10 del juego visitado).
- Salón de la Fama (`/hall-of-fame`) con pestaña «GENERAL» (todos los juegos) y una pestaña por juego, Top 50.
- `best` y `plays` de cada juego calculados desde `scores`.
- Eliminar `GAMES` estático, `seededScores` y la simulación del reproductor, que quedan sin uso.

**Fuera de alcance (para specs futuros):**

- Autenticación, perfiles y vínculo de una puntuación con un usuario.
- Validación o anti-trampas: sin `CHECK` de rango ni de longitud, sin límite de frecuencia, sin Route Handler validador ni `service_role`. Decisión explícita, ver Decisiones.
- Mejor puntuación por jugador (cada partida guardada es una fila).
- Filtros por periodo (hoy, semana).
- Paginación del Salón de la Fama más allá del Top 50.
- Datos reales en la Home de `STATS`, `RECENT_SCORES` y `TOP_PLAYERS`: siguen siendo los de `lib/home.ts`.
- Panel para dar de alta juegos: se insertan por migración.
- Portar nuevos juegos (`03-tetris`, `04-arkanoid`).
- Tipos generados de la base de datos y Supabase CLI.
- Tests automatizados.

---

## Modelo de datos

### Tabla `games`

| Columna      | Tipo          | Notas                                               |
| ------------ | ------------- | --------------------------------------------------- |
| `id`         | `text`        | Clave primaria. Slug usado en la URL (`asteroids`). |
| `title`      | `text`        | `ASTEROIDS`. No nulo.                               |
| `short`      | `text`        | Descripción corta. No nula.                         |
| `long`       | `text`        | Descripción larga. No nula.                         |
| `cat`        | `text`        | `ARCADE`, `PUZZLE`, `SHOOTER` o `VERSUS`. No nula.  |
| `cover`      | `text`        | Clase CSS de portada (`cover-asteroids`). No nula.  |
| `color`      | `text`        | `cyan`, `magenta`, `yellow` o `green`. No nula.     |
| `created_at` | `timestamptz` | Por defecto `now()`.                                |

`best` y `plays` ya no son columnas: se derivan de `scores` (máximo y número de filas por juego).

### Tabla `scores`

| Columna       | Tipo          | Notas                                |
| ------------- | ------------- | ------------------------------------ |
| `id`          | `uuid`        | Clave primaria, `gen_random_uuid()`. |
| `game_id`     | `text`        | Clave foránea a `games.id`. No nula. |
| `player_name` | `text`        | Nombre libre del modal. No nulo.     |
| `score`       | `integer`     | No nulo.                             |
| `created_at`  | `timestamptz` | Por defecto `now()`.                 |

Índice `(game_id, score desc, created_at asc)`. El orden del ranking es siempre `score` descendente y, en empate, `created_at` ascendente (el más antiguo primero). El Top «GENERAL» ordena igual sobre todas las filas.

### RLS

| Tabla    | Política                                                                  |
| -------- | ------------------------------------------------------------------------- |
| `games`  | `SELECT` para `anon` y `authenticated`. Sin `INSERT`/`UPDATE`/`DELETE`.   |
| `scores` | `SELECT` e `INSERT` para `anon` y `authenticated`. Sin `UPDATE`/`DELETE`. |

### Tipos en TypeScript (`lib/games.ts`)

```ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string;
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number; // máximo de scores del juego, 0 si no hay
  plays: number; // número de scores del juego
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/AAAA"
  gameId: string;
};
```

`plays` pasa de `string` ya formateado a `number`; el formateo se hace al pintar.

---

## Estructura de archivos

| Archivo                                                     | Contenido                                                                                                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `supabase/migrations/<ts>_create_games_scores.sql`          | Tablas, índice y RLS.                                                                                                                                  |
| `supabase/migrations/<ts>_seed_asteroids.sql`               | Inserta la fila de `asteroids` con los datos actuales de `lib/games.ts`.                                                                               |
| `lib/supabase/public.ts`                                    | Cliente sin cookies (`createClient` de `supabase-js`) para lecturas públicas dentro de `"use cache"`.                                                  |
| `lib/games.ts`                                              | Tipos y funciones `getGames()`, `getGame(id)`, `getTopScores({ gameId?, limit })`, con `"use cache"` y `cacheTag`. Se borran `GAMES` y `seededScores`. |
| `app/actions/scores.ts`                                     | Server Action `saveScore({ gameId, playerName, score })`; inserta y revalida las etiquetas.                                                            |
| `app/games/[id]/page.tsx`                                   | Lee juego y Top 10 de la BD; `generateStaticParams` desde `games`; `notFound()` si no existe.                                                          |
| `app/games/[id]/play/page.tsx`                              | Lee el juego de la BD.                                                                                                                                 |
| `app/games/page.tsx` y `components/library.tsx`             | Reciben el catálogo desde la BD.                                                                                                                       |
| `app/page.tsx`                                              | La vista previa de juegos lee de la BD.                                                                                                                |
| `app/hall-of-fame/page.tsx` y `components/hall-of-fame.tsx` | Reciben juegos y puntuaciones reales; pestaña «GENERAL» más una por juego.                                                                             |
| `components/game-player.tsx`                                | Se elimina la simulación; el botón «GUARDAR PUNTUACIÓN» llama a `saveScore`.                                                                           |
| `components/game-card.tsx`                                  | Formatea `plays` y `best` al pintar.                                                                                                                   |

`lib/home.ts` no cambia. `references/` no se modifica.

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/` la documentación de Cache Components (`"use cache"`, `cacheLife`, `cacheTag`, `updateTag`/`revalidateTag`), Server Actions y `generateStaticParams`.
Antes de aplicar migraciones, inspeccionar las tablas actuales de Supabase con el MCP.

1. Escribir las dos migraciones en `supabase/migrations/` y aplicarlas con el MCP de Supabase. Comprobar con `list_tables` y `get_advisors` (seguridad) que las tablas existen con RLS activo y que `games` tiene una fila.
2. Crear `lib/supabase/public.ts` y reescribir `lib/games.ts` con tipos y funciones de lectura cacheadas con `cacheTag("games")` y `cacheTag("scores")` / `cacheTag("scores:<gameId>")`. Mientras tanto la UI sigue compilando con adaptadores mínimos.
3. Cambiar Home, biblioteca, ficha y reproductor para leer de las funciones nuevas. Los ids desconocidos dan 404. `best` y `plays` salen de `scores`.
4. Sustituir en `/games/[id]` el Top 10 aleatorio por `getTopScores({ gameId, limit: 10 })`, con estado vacío «AÚN SIN PUNTUACIONES».
5. Crear `app/actions/scores.ts` y conectar el botón «GUARDAR PUNTUACIÓN». Estados: guardando (botón deshabilitado), guardado (aviso actual) y error (mensaje con reintento). Tras insertar, revalidar `scores`, `scores:<gameId>` y `games`.
6. Reescribir el Salón de la Fama: pestañas «GENERAL» y una por juego, Top 50, columna de juego en «GENERAL» y estado vacío.
7. Eliminar `GAMES`, `seededScores`, `CATS` si queda sin uso y la rama de simulación de `GamePlayer`.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

**Base de datos**

- [x] Existen `supabase/migrations/*_create_games_scores.sql` y `*_seed_asteroids.sql`, y están aplicadas en el proyecto.
- [x] `games` y `scores` tienen RLS activo; `anon` puede leer ambas e insertar en `scores`, y no puede insertar en `games` ni actualizar o borrar nada.
- [x] `games` contiene una sola fila, `asteroids`, con los datos que tenía la entrada del catálogo.
- [x] `scores.game_id` rechaza un `game_id` que no existe en `games`.
- [x] `get_advisors` no reporta tablas sin RLS.

**Catálogo**

- [x] Home, `/games` y `/games/asteroids` muestran Asteroids leído de la base de datos.
- [x] `/games/bloque-buster` y cualquier id no insertado en `games` devuelven 404, también en `/play`.
- [x] `lib/games.ts` no contiene `GAMES` ni `seededScores`; `grep -r seededScores app components lib` no devuelve resultados.
- [x] `best` y `plays` de la tarjeta y de la ficha reflejan las filas de `scores` y valen 0 sin partidas.

**Guardar puntuación**

- [x] Al terminar una partida de Asteroids y pulsar «GUARDAR PUNTUACIÓN» se inserta una fila con el `game_id`, el nombre y la puntuación reales.
- [x] El botón se deshabilita mientras guarda y no permite guardar dos veces la misma partida.
- [x] Si falla la inserción (por ejemplo sin red) se muestra un error y se puede reintentar; el aviso «PUNTUACIÓN GUARDADA» solo aparece tras un guardado correcto.
- [x] «JUGAR DE NUEVO» permite guardar la partida siguiente como una fila nueva.

**Leaderboard y Salón de la Fama**

- [x] `/games/asteroids` muestra el Top 10 real, ordenado por puntuación descendente y, en empate, por fecha ascendente.
- [x] Sin puntuaciones, la ficha y el Salón de la Fama muestran un estado vacío, no filas falsas ni errores.
- [x] `/hall-of-fame` tiene pestañas «GENERAL» y una por juego (hoy solo Asteroids), con hasta 50 filas.
- [x] «GENERAL» muestra la columna de juego; la pestaña de un juego solo muestra sus puntuaciones.
- [x] Una puntuación recién guardada aparece en la ficha y en el Salón de la Fama sin esperar a un nuevo build.

**General**

- [x] `pnpm lint` y `pnpm build` terminan sin errores.
- [x] La consola y el servidor no muestran errores ni avisos de hidratación en `/`, `/games`, `/games/asteroids`, `/games/asteroids/play` y `/hall-of-fame`.
- [x] `git status` no muestra `.env.local` y ningún archivo contiene una clave `secret` o `service_role`.
- [x] El juego de Asteroids, la pausa, el escalado y el ciclo de vida con `<Activity>` siguen como en el SPEC 05.

---

## Decisiones

- **Sí:** tabla `games` con `id` de tipo `text` (slug) como clave primaria. Coincide con la URL y evita una búsqueda extra. Un juego nuevo es una fila más.
- **Sí:** una sola tabla `scores` con `game_id`. El Salón de la Fama «general» y por juego son la misma consulta con y sin filtro.
- **Sí:** `best` y `plays` derivados de `scores`. Evita cifras duplicadas que se desincronizan. `plays` cuenta puntuaciones guardadas, no partidas jugadas: quien no guarda no suma. Se acepta hasta que exista un registro de partidas.
- **Sí:** el catálogo solo muestra lo que está en `games`. Los 7 juegos simulados desaparecen de la UI. **No:** un modelo híbrido con dos fuentes de verdad.
- **Sí:** eliminar la simulación del reproductor. Sin entradas en `games` es código inalcanzable.
- **Sí:** inserción anónima, sin verificar rol ni autenticación, a petición explícita. **No:** `CHECK` de rango ni de longitud, límite de frecuencia ni anti-trampas. Cualquiera con la clave publishable puede insertar puntuaciones arbitrarias; se acepta hasta que haya un spec de autenticación y validación.
- **Sí:** el Server Action inserta con el cliente de servidor y la clave publishable, bajo RLS. **No:** `service_role`; nada lo necesita.
- **Sí:** lecturas con `"use cache"` y cliente sin cookies, revalidadas por `cacheTag` al guardar. `cookies()` no puede usarse dentro de `"use cache"` (SPEC 04).
- **Sí:** cada partida guardada es una fila, no un mejor-por-jugador. Sin cuentas no hay forma de identificar al jugador.
- **Sí:** Top 10 en la ficha y Top 50 en el Salón de la Fama; misma consulta y mismo orden. **No:** filtros por periodo.
- **Sí:** migraciones SQL versionadas en el repo, aplicadas con el MCP de Supabase. **No:** Supabase CLI.
- **Sí:** `lib/home.ts` sin tocar. `RECENT_SCORES` y `TOP_PLAYERS` siguen siendo decorativos hasta un spec propio.

---

## Riesgos

| Riesgo                                                                                             | Mitigación                                                                                                                       |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Cualquiera puede inflar el ranking o insertar basura (nombres ofensivos, puntuaciones absurdas).   | Aceptado en este spec. El siguiente spec añade autenticación y validación; mientras tanto no hay premios ni lanzamiento público. |
| `generateStaticParams` consulta la base de datos en el build; si Supabase falla, el build también. | Devolver una lista vacía si la consulta falla y dejar que el segmento se genere bajo demanda.                                    |
| Sin variables de Supabase (SPEC 04 permite ese entorno), el catálogo no carga.                     | Las funciones de lectura lanzan un error claro; la UI muestra un estado de error sin romper el layout.                           |
| Datos cacheados desactualizados tras guardar.                                                      | `cacheTag` por juego y revalidación en el Server Action; `cacheLife` corto como red de seguridad.                                |
| Doble clic o doble envío inserta la misma partida dos veces.                                       | Botón deshabilitado y bandera «guardado» por partida, que se reinicia en «JUGAR DE NUEVO».                                       |
| Sin tipos generados, un cambio de columna no rompe el build.                                       | Las consultas se concentran en `lib/games.ts` y `app/actions/scores.ts`; se revisan con los criterios.                           |
| Home y biblioteca quedan con una sola tarjeta.                                                     | Esperado y aceptado; la maquetación debe seguir bien con una tarjeta (se comprueba a 375, 768 y 1280 px).                        |

---

## Qué **no** entra en este spec

- Autenticación, perfiles y cuentas de jugador.
- Validación, anti-trampas y límite de frecuencia de puntuaciones.
- Mejor puntuación por jugador y filtros por periodo.
- Datos reales en `STATS`, `RECENT_SCORES` y `TOP_PLAYERS` de la Home.
- Panel de administración de juegos, tipos generados y Supabase CLI.
- Portar nuevos juegos.

Cada una de esas, si llega, va en su propio spec.
