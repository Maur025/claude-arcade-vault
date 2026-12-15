# SPEC 02 — Home page

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-14
> **Objetivo:** Añadir en `/` la página de inicio de `references/templates/home-about/`, solo en su parte visual y con datos de ejemplo.

---

## Por qué existe este spec

Hoy `/` redirige a `/games`, así que la plataforma no tiene una portada que la presente.
La plantilla `references/templates/home-about/home.jsx` es una SPA, así que hay que adaptarla al App Router.

---

## Alcance

**Dentro:**

- Home en `/` con todas las secciones de `home.jsx`: hero con siluetas flotantes, «¿Por qué Arcade Vault?», juegos disponibles, cifras, actividad en vivo, precios con preguntas frecuentes y llamada final.
- Animación de entrada de las secciones al hacer scroll.
- Estilos nuevos de `home-about/styles.css` que usa la Home: bloques «HOME PAGE», «ACTIVITY» y «PRICING».
- Datos de ejemplo de la Home, copiados de la plantilla y tipados.
- Enlace «Inicio» en el `Nav` y en el menú móvil. El logo pasa a llevar a `/`.
- Eliminación de la redirección de `/` a `/games`.
- `/auth?tab=register` abre la pestaña «Crear cuenta».

**Fuera de alcance (para specs futuros):**

- La página «Acerca de» (`about.jsx`), su formulario de contacto y su enlace en el `Nav`.
- Los estilos de los bloques «ABOUT PAGE», «GAMEPAD» y «Theme variants» de `home-about/styles.css`.
- Actividad, rankings y cifras reales.
- Autenticación, persistencia y backend.
- Cambios en el footer.
- Tests automatizados.

---

## Modelo de datos

Los datos viven en `lib/home.ts` y se copian literalmente de `home.jsx`.

```ts
import type { Game } from "@/lib/games";

export type Feature = {
  icon: "GAMEPAD" | "FREE" | "TROPHY" | "ROCKET";
  title: string;
  description: string;
  color: Game["color"];
};

export type Stat = { value: string; unit: string; caption: string };

export type RecentScore = {
  player: string;
  game: string;
  score: number;
  ago: string; // ya formateado, p. ej. "hace 2 min"
  color: Game["color"];
};

export type TopPlayer = { rank: number; player: string; score: number };

export type Faq = { question: string; answer: string };

export const FEATURES: Feature[]; // 4
export const STATS: Stat[]; // 3
export const RECENT_SCORES: RecentScore[]; // 7
export const TOP_PLAYERS: TopPlayer[]; // 5
export const PRICE_PERKS: string[]; // 6
export const FAQS: Faq[]; // 3
```

Convenciones:

- «Juegos disponibles ahora» usa `GAMES.slice(0, 6)` de `lib/games.ts`; no se duplica ningún juego.
- Los textos, nombres y cifras se copian sin cambios, aunque no coincidan con los datos reales (p. ej. «12+» juegos).
- Los números se formatean con `toLocaleString("es-ES")`.

---

## Estructura de archivos

| Archivo                     | Contenido                                                                   |
| --------------------------- | --------------------------------------------------------------------------- |
| `app/page.tsx`              | Home. Server Component.                                                     |
| `lib/home.ts`               | Tipos y datos de la Home.                                                   |
| `components/home-icons.tsx` | `FloatingSilhouettes` y `FeatureIcon`.                                      |
| `components/reveal.tsx`     | Envoltorio que añade la clase `in` al entrar en pantalla. Client Component. |
| `app/globals.css`           | Añade los estilos nuevos.                                                   |
| `next.config.ts`            | Elimina `redirects`.                                                        |
| `components/nav.tsx`        | Añade «Inicio» y apunta el logo a `/`.                                      |
| `app/auth/page.tsx`         | Lee `tab` de la URL.                                                        |
| `components/auth-form.tsx`  | Recibe la pestaña inicial.                                                  |

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/` la documentación de Cache Components, `searchParams` y la conservación de estado al navegar.

1. Portar a `app/globals.css` los bloques «HOME PAGE», «ACTIVITY» y «PRICING», dentro de `@layer components`.
2. Crear `lib/home.ts` y `components/home-icons.tsx`.
3. Crear `app/page.tsx` con el hero, las características, los juegos y las cifras, y quitar la redirección de `next.config.ts`. Los botones y las tarjetas son `next/link`.
4. Completar `app/page.tsx` con actividad en vivo, precios y llamada final.
5. Crear `components/reveal.tsx` y envolver las secciones que en la plantilla tienen la clase `reveal`. El `IntersectionObserver` vive en un effect con cleanup.
6. Añadir «Inicio» en `components/nav.tsx`, en escritorio y móvil, y apuntar el logo a `/`. «Inicio» solo está activo en la ruta exacta `/`.
7. Hacer que `app/auth/page.tsx` lea `searchParams` dentro de `<Suspense>` y pase la pestaña inicial a `AuthForm`.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

**Generales**

- [x] `pnpm lint` y `pnpm build` terminan sin errores.
- [x] La consola no muestra errores ni avisos de hidratación en `/` ni en `/auth`.
- [x] `/` coincide visualmente con la Home de `references/templates/home-about/arcade-vault-standalone.html` en escritorio y a 375 px de ancho, salvo el enlace «Acerca de».

**Home**

- [x] `/` muestra la Home y no redirige.
- [x] Se ven 4 características, 6 juegos, 3 cifras, 7 puntuaciones recientes, 5 jugadores y 3 preguntas frecuentes.
- [x] Las secciones aparecen al hacer scroll hasta ellas.
- [x] Tras ir a otra ruta y volver a `/`, ninguna sección visitada o por visitar se queda invisible.

**Enlaces**

- [x] «EXPLORAR JUEGOS», «VER TODOS LOS JUEGOS» e «INSERTAR MONEDA» llevan a `/games`.
- [x] Cada tarjeta de juego lleva a `/games/[id]`.
- [x] «VER SALÓN» lleva a `/hall-of-fame`.
- [x] «CREAR CUENTA» y «EMPEZAR GRATIS» llevan a `/auth?tab=register` y abren la pestaña «CREAR CUENTA», también la segunda vez y después de haber cambiado de pestaña.
- [x] `/auth` sin parámetro, o con un valor desconocido, abre «INICIAR SESIÓN».

**Navegación**

- [ ] «Inicio» está activo solo en `/`, en escritorio y en el menú móvil (removido).
- [x] El logo lleva a `/`.
- [x] El acceso y los botones «VOLVER AL VAULT» siguen llevando a `/games`.
- [x] No aparece ningún enlace a «Acerca de».

---

## Decisiones

- **Sí:** solo la Home. «Acerca de» irá en su propio spec.
- **Sí:** copiar los datos literalmente, en `lib/home.ts`. Es una portada visual hasta que haya backend.
- **No:** derivar cifras y rankings de `lib/games.ts`. Se apartaría de la plantilla.
- **Sí:** mantener textos que aún no son ciertos («Guarda tus puntuaciones», «Sin anuncios entre partidas»). Se revisarán cuando existan esas funciones.
- **Sí:** `/auth?tab=register` para «CREAR CUENTA». La plantilla abre «Iniciar sesión».
- **Sí:** el acceso y «VOLVER AL VAULT» siguen en `/games`, donde se elige juego.
- **Sí:** `Reveal` observa su propio elemento. La plantilla busca `.reveal` en todo el documento.
- **Sí:** clases en `app/globals.css`, como en SPEC 01. No se reescriben en utilidades de Tailwind.

---

## Riesgos

| Riesgo                                                                                                                     | Mitigación                                                                                     |
| -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Con `cacheComponents`, el estado de `AuthForm` se conserva entre navegaciones y la pestaña puede no corresponder a la URL. | Restablecer la pestaña a la inicial al ocultarse la ruta y usar `key` según el valor de `tab`. |
| Un `<Link>` con clase `btn` o `mini-card` puede verse distinto del `<button>` o `<div>` de la plantilla.                   | Comparar con la plantilla y ajustar el CSS.                                                    |

---

## Qué **no** entra en este spec

- La página «Acerca de» y el formulario de contacto.
- Datos reales de actividad y rankings.
- Autenticación, persistencia y backend.
