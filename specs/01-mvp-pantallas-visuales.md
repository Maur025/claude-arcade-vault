# SPEC 01 — MVP visual de las pantallas de Arcade Vault

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-14
> **Objetivo:** Portar a rutas de Next.js todas las pantallas de `references/templates/`, solo en su parte visual y con datos de ejemplo.

---

## Por qué existe este spec

El proyecto tiene el tema portado a `app/globals.css`, pero `app/page.tsx` sigue siendo el scaffold de `create-next-app`.
La plantilla es una SPA con React 18 y Babel en el navegador, así que no se puede copiar sin adaptarla al App Router.

---

## Alcance

**Dentro:**

- Layout común con `Nav`, menú móvil y footer.
- Biblioteca en `/games`, con búsqueda por nombre, filtro por categoría y estado sin resultados.
- Redirección de `/` a `/games`.
- Detalle de juego en `/games/[id]`, con su tabla de mejores puntuaciones.
- Reproductor en `/games/[id]/play`, como placeholder idéntico a la plantilla: HUD, puntuación simulada, pausa, fin y modal.
- Acceso en `/auth`, con las pestañas «Iniciar sesión» y «Crear cuenta».
- Salón de la Fama en `/hall-of-fame`, con pestañas por juego, podio y tabla.
- Datos de ejemplo tipados: 8 juegos, categorías y puntuaciones generadas con semilla.

**Fuera de alcance (para specs futuros):**

- Juegos jugables.
- Autenticación, sesión de usuario, registro y login con Google o GitHub.
- Persistencia de cualquier tipo, incluido `localStorage`.
- Backend, base de datos y puntuaciones reales.
- La fila «TU MEJOR MARCA» del Salón de la Fama.
- El botón de usuario con sesión iniciada en el `Nav`.
- Sistema de créditos: «CRÉDITOS · 03» es texto fijo.
- Página 404 propia.
- Tests automatizados.

---

## Modelo de datos

Los datos viven en `lib/games.ts` y son un port de `references/templates/data.jsx`.

```ts
export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string; // slug usado en la URL, p. ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string; // clase CSS, p. ej. "cover-bricks"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string; // ya formateado, p. ej. "12.4K"
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/2026"
};

export const GAMES: Game[];
export const CATS: ("TODOS" | GameCategory)[];
export function seededScores(seed: number, count?: number): ScoreRow[];
```

Convenciones:

- Los `id` y el contenido de los juegos se copian sin cambios de la plantilla.
- Las semillas se mantienen: `id.length * 17 + 3` en Detalle y `id.length * 23 + 7` en el Salón de la Fama.
- Los números se formatean con `toLocaleString("es-ES")`.
- Las rutas y los identificadores van en inglés. Los textos visibles siguen en español.

---

## Estructura de archivos

| Archivo                        | Contenido                                           |
| ------------------------------ | --------------------------------------------------- |
| `lib/games.ts`                 | Tipos, datos y `seededScores`.                      |
| `components/nav.tsx`           | `Nav` y menú móvil. Client Component.               |
| `components/footer.tsx`        | Footer.                                             |
| `components/game-card.tsx`     | Tarjeta con efecto de inclinación.                  |
| `components/library.tsx`       | Búsqueda, chips y grid. Client Component.           |
| `components/game-player.tsx`   | Reproductor simulado. Client Component.             |
| `components/auth-form.tsx`     | Formulario y pestañas de acceso. Client Component.  |
| `components/hall-of-fame.tsx`  | Pestañas, podio y tabla. Client Component.          |
| `app/layout.tsx`               | Añade `Nav`, `<main className="av-main">` y footer. |
| `app/games/page.tsx`           | Biblioteca.                                         |
| `app/games/[id]/page.tsx`      | Detalle.                                            |
| `app/games/[id]/play/page.tsx` | Reproductor.                                        |
| `app/auth/page.tsx`            | Acceso.                                             |
| `app/hall-of-fame/page.tsx`    | Salón de la Fama.                                   |
| `next.config.ts`               | Añade la redirección de `/` a `/games`.             |
| `app/page.tsx`                 | Se elimina.                                         |

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/app/` la documentación de rutas dinámicas, `generateStaticParams`, `usePathname` y Cache Components.

1. Crear `lib/games.ts` con los tipos, `GAMES`, `CATS` y `seededScores`. Comprobar con `pnpm build`.
2. Crear `components/nav.tsx` y `components/footer.tsx` y montarlos en `app/layout.tsx`. Los enlaces usan `next/link` y el estado activo sale de `usePathname`. Comprobar el menú móvil.
3. Crear `components/game-card.tsx`, `components/library.tsx` y `app/games/page.tsx`. Eliminar `app/page.tsx` y añadir la redirección en `next.config.ts`. Probar búsqueda y filtros.
4. Crear `app/games/[id]/page.tsx` como Server Component, con `generateStaticParams` para los 8 juegos. Un `id` desconocido llama a `notFound()`.
5. Crear `components/game-player.tsx` y `app/games/[id]/play/page.tsx`, con los mismos parámetros estáticos y el mismo `notFound()`. El intervalo de puntuación vive en un effect con cleanup.
6. Crear `components/auth-form.tsx` y `app/auth/page.tsx`. Los tres botones de acceso navegan a `/games`.
7. Crear `components/hall-of-fame.tsx` y `app/hall-of-fame/page.tsx`.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

**Generales**

- [x] `pnpm lint` y `pnpm build` terminan sin errores.
- [x] Ninguna pantalla muestra errores ni avisos de hidratación en la consola.
- [x] Cada pantalla coincide visualmente con `references/templates/Arcade Vault.html` en escritorio y a 375 px de ancho.
- [x] No hay usos de `localStorage`, `sessionStorage` ni cookies en el código.

**Navegación**

- [x] `/` redirige a `/games`.
- [x] «Biblioteca» aparece activo en `/games`, `/games/[id]` y `/games/[id]/play`.
- [x] «Salón de la Fama» aparece activo en `/hall-of-fame`.
- [x] El botón atrás del navegador vuelve a la pantalla anterior.
- [x] En móvil, el menú se cierra al elegir un enlace o al pulsar el fondo.
- [x] El `Nav` muestra siempre «Iniciar Sesión» y lleva a `/auth`.

**Biblioteca**

- [x] Se ven 8 tarjetas sin filtros.
- [x] El chip «PUZZLE» deja solo «CAÍDA».
- [x] Buscar «ro» deja solo «ROCAS».
- [x] Buscar «zzz» muestra «NO HAY RESULTADOS».
- [x] La tarjeta y el botón «JUGAR» llevan a `/games/[id]`.

**Detalle**

- [x] Muestra portada, etiquetas, descripción, estadísticas y 10 puntuaciones.
- [x] «JUGAR AHORA» lleva a `/games/[id]/play` y «VOLVER AL VAULT» a `/games`.
- [x] `/games/not-found` muestra la página 404.

**Reproductor**

- [x] La puntuación sube sola y «PAUSA» la detiene y muestra «EN PAUSA».
- [x] «REANUDAR» continúa desde la misma puntuación.
- [x] «FIN» abre el modal con la puntuación final.
- [x] «GUARDAR PUNTUACIÓN» muestra «PUNTUACIÓN GUARDADA» y no guarda nada.
- [x] «JUGAR DE NUEVO» reinicia puntuación, vidas y nivel.
- [x] Salir y volver a entrar desde el Detalle muestra una partida nueva, sin modal.

**Acceso y Salón de la Fama**

- [x] La pestaña «CREAR CUENTA» añade el campo de correo.
- [x] «ENTRAR AL VAULT», «CREAR Y JUGAR» y «JUGAR COMO INVITADO» llevan a `/games` sin validar nada.
- [x] «GOOGLE» y «GITHUB» no hacen nada.
- [x] El Salón de la Fama muestra podio y 12 filas, y cambian al elegir otro juego.
- [x] No aparece la fila «TU MEJOR MARCA».

---

## Decisiones

- **Sí:** rutas reales del App Router. URLs compartibles y botón atrás funcional.
- **No:** SPA con estado y hash como la plantilla. Desaprovecha el App Router.
- **Sí:** rutas en inglés (`/games`, `/auth`, `/hall-of-fame`). Preferencia del usuario.
- **Sí:** la Biblioteca vive en `/games` y `/` redirige. Coherente con `/games/[id]`.
- **Sí:** el Reproductor se copia tal cual, con su simulación. Es un placeholder hasta que haya juegos.
- **No:** autenticación simulada ni sesión en memoria. El acceso es solo visual.
- **No:** `localStorage` como en la plantilla. La persistencia irá en su propio spec.
- **Sí:** reutilizar las clases de `app/globals.css`. Ya portan `styles.css`; reescribirlas en utilidades de Tailwind arriesga diferencias visuales.
- **Sí:** «SALIR» y «VOLVER AL VAULT» reinician la simulación antes de navegar. Con `cacheComponents` el estado se conservaría y el modal reaparecería.
- **Sí:** un solo spec. Todo es UI y los estilos ya están portados.

---

## Riesgos

| Riesgo                                                                                                                | Mitigación                                                                      |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Con `cacheComponents`, `usePathname` en el `Nav` o el acceso a `params` pueden exigir `<Suspense>` y romper el build. | Definir `generateStaticParams` y envolver en `<Suspense>` lo que pida el build. |
| Los estilos se pensaron para `<button>` y un `<Link>` con clase `btn` puede verse distinto.                           | Comparar con la plantilla y ajustar `.btn` en `app/globals.css`.                |
| La regla de lint de hooks puede rechazar el `setLevel` dentro de un effect de la plantilla.                           | Calcular el nivel dentro del intervalo de puntuación, sin cambiar lo que se ve. |

---

## Qué **no** entra en este spec

- Juegos.
- Autenticación.
- Persistencia y backend.
- Puntuaciones reales.

Cada uno irá en su propio spec.
