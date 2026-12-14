# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Proyecto

Arcade Vault es una plataforma para jugar online y competir por la mayor cantidad de puntos. Por ahora el código es solo el scaffold de `create-next-app`: no hay juegos, puntuaciones, backend ni persistencia.

El proyecto sigue Spec Driven Design con `/spec` y `/spec-impl`, siguiendo las prácticas de https://github.com/Klerith/fernando-skills. Esas skills se instalan con `npx skills@latest add Klerith/fernando-skills`.

## Comandos

Usar `pnpm` (fijado en `packageManager`).

```bash
pnpm dev                                        # servidor de desarrollo
pnpm build                                      # build de producción
pnpm start                                      # servir el build
pnpm lint                                       # ESLint; para un archivo: pnpm lint app/page.tsx
pnpm exec next typegen && pnpm exec tsc --noEmit  # type-check
```

`next typegen` genera los tipos globales de rutas (como `LayoutProps<"/">`), que `tsc` necesita.

No hay framework de tests configurado.

## Arquitectura

Next.js 16 (App Router, en `app/`), React 19 y Tailwind CSS 4. El alias `@/*` apunta a la raíz del repositorio. La documentación de esta versión de Next.js está en `node_modules/next/dist/docs/`.

`next.config.ts` cambia el comportamiento por defecto y condiciona cómo se escribe el código:

- `cacheComponents: true`: los datos son dinámicos por defecto y se cachea de forma explícita con `"use cache"`, `cacheLife` y `cacheTag`. Las páginas se prerenderizan como un shell estático y el contenido dinámico llega por streaming. No se admite el export `runtime` en los segmentos.
- Con `cacheComponents`, la navegación en cliente oculta las rutas con `<Activity>` en lugar de desmontarlas: el estado se conserva y los effects se limpian y se vuelven a crear. Los juegos deben pausar y reanudar sus loops, timers y listeners desde effects.
- `partialPrefetching: true`: los links precargan solo el App Shell de cada ruta; para precargar además el contenido que depende de la URL se usa `<Link prefetch={true}>`.
- Tailwind se procesa con el loader `@tailwindcss/turbopack` definido en `turbopack.rules`. No hay configuración de PostCSS, así que el proyecto depende de Turbopack.

Los tokens del tema se definen en `app/globals.css` con `@theme inline` (no hay `tailwind.config`); el modo oscuro sigue `prefers-color-scheme`.
