# SPEC 04 — Integración de Supabase

> **Estado:** Implementado
> **Depende de:** SPEC 03
> **Fecha:** 2026-12-15
> **Objetivo:** Conectar la aplicación Next.js con el proyecto de Supabase mediante clientes de servidor y de navegador y un proxy que refresca la sesión, sin añadir lógica de negocio.

---

## Por qué existe este spec

La plataforma no tiene backend de datos ni autenticación.
El proyecto de Supabase ya existe (configurado en `.mcp.json`), pero la aplicación no se conecta a él y su base de datos está vacía.
Este spec deja la conexión lista para que los specs siguientes añadan funciones encima.

---

## Alcance

**Dentro:**

- Dependencias `@supabase/supabase-js` y `@supabase/ssr`.
- Cliente de Supabase para código de servidor.
- Cliente de Supabase para Client Components.
- `proxy.ts` que refresca la sesión en cada petición.
- Variables de entorno de Supabase en `.env.example` y `.env.local`.
- Comprobación temporal de la conexión, que se borra antes de terminar.

**Fuera de alcance (para specs futuros):**

- Registro, inicio de sesión, cierre de sesión y confirmación de correo.
- Proveedores OAuth (Google, GitHub).
- Cambios en `/auth`, en el `Nav` o en cualquier pantalla.
- Protección de rutas y redirecciones según la sesión.
- Tablas, políticas RLS, migraciones y Supabase CLI.
- Tipos generados de la base de datos.
- Puntuaciones, rankings y catálogo de juegos en base de datos.
- Clave `secret` / `service_role`.
- Endpoint de salud permanente.
- Tests automatizados.

---

## Modelo de datos

No se introducen datos ni tablas. Solo variables de entorno:

| Variable                               | Valor en `.env.example` |
| -------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | vacío                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | vacío                   |

Ambos valores son públicos y llegan al bundle del cliente. Los reales van en `.env.local`, que git ignora, sin borrar las variables de Resend.

---

## Estructura de archivos

| Archivo                  | Contenido                                                           |
| ------------------------ | ------------------------------------------------------------------- |
| `lib/supabase/client.ts` | `createClient()` con `createBrowserClient`.                         |
| `lib/supabase/server.ts` | `createClient()` asíncrono con `createServerClient` y `cookies()`.  |
| `lib/supabase/proxy.ts`  | `updateSession(request)`: refresca la sesión y propaga las cookies. |
| `proxy.ts`               | Llama a `updateSession` y define el `matcher`.                      |
| `.env.example`           | Añade las dos variables vacías.                                     |
| `.env.local`             | Añade los valores reales. No se versiona.                           |
| `package.json`           | Añade las dos dependencias.                                         |
| `pnpm-lock.yaml`         | Actualizado por `pnpm`.                                             |

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/` la documentación de Proxy, variables de entorno, `cookies()` y Cache Components.
Leer también la guía actual de Supabase «Creating a Supabase client for SSR» y seguirla salvo en lo que este spec indique.

1. Instalar `@supabase/supabase-js` y `@supabase/ssr` con `pnpm`.
2. Añadir las variables a `.env.example` y `.env.local`. La URL y la clave publishable se obtienen del proyecto de `.mcp.json`.
3. Crear `lib/supabase/client.ts` y `lib/supabase/server.ts`.
4. Crear `lib/supabase/proxy.ts` y `proxy.ts`. El refresco usa `supabase.auth.getClaims()`, sin redirecciones. Si falta alguna variable, el proxy deja pasar la petición sin tocarla. El `matcher` excluye `_next/static`, `_next/image`, `favicon.ico` e imágenes.
5. Comprobar la conexión con una ruta temporal que use el cliente de servidor para consultar una tabla inexistente. La respuesta esperada es el error `PGRST205` (tabla no encontrada), que prueba que la URL y la clave son válidas.
6. Comprobar el cliente de navegador de la misma forma desde un Client Component temporal.
7. Borrar la ruta y el componente temporales.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

- [x] `package.json` incluye `@supabase/supabase-js` y `@supabase/ssr`.
- [x] Existen `lib/supabase/client.ts`, `lib/supabase/server.ts`, `lib/supabase/proxy.ts` y `proxy.ts`.
- [x] `pnpm lint` y `pnpm build` terminan sin errores, con y sin las variables de Supabase.
- [x] Sin las variables de Supabase, todas las rutas se ven como antes.
- [x] La comprobación desde el cliente de servidor devolvió `PGRST205`.
- [x] La comprobación desde el cliente de navegador devolvió `PGRST205`.
- [x] No queda ningún archivo temporal de comprobación.
- [x] `/`, `/games`, `/games/[id]`, `/games/[id]/play`, `/hall-of-fame`, `/about` y `/auth` se ven igual que antes, sin errores en la consola ni en el servidor.
- [x] El formulario de contacto sigue enviando.
- [x] `git status` no muestra `.env.local`.
- [x] Ningún archivo ni variable contiene una clave `secret` o `service_role`.
- [x] La base de datos sigue sin tablas ni migraciones.

---

## Decisiones

- **Sí:** solo integración. La autenticación y los métodos de acceso van en otro spec.
- **Sí:** clientes y proxy. Deja la sesión lista para el spec de autenticación.
- **Sí:** clave publishable, no la clave `anon` heredada.
- **Sí:** comprobación temporal. **No:** endpoint de salud permanente.
- **No:** tipos, migraciones ni Supabase CLI. Sin tablas no aportan.
- **Sí:** el proxy no hace nada si faltan variables. Así un entorno sin configurar no rompe toda la aplicación.
- **No:** clave `service_role`. Nada en este spec necesita saltarse RLS.

---

## Riesgos

| Riesgo                                                                                            | Mitigación                                                                                   |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Con `cacheComponents`, el cliente de servidor lee `cookies()` y no puede usarse en `"use cache"`. | Usarlo solo en contenido dinámico, dentro de `<Suspense>` o en Route Handlers.               |
| Código entre `createServerClient` y `getClaims()` provoca cierres de sesión aleatorios.           | Seguir el orden de la guía de Supabase y devolver la misma respuesta que recibe las cookies. |
| El proxy se ejecuta en casi todas las peticiones y añade latencia.                                | `matcher` que excluye los estáticos.                                                         |
| Las variables `NEXT_PUBLIC_*` se fijan al compilar.                                               | Definirlas en el entorno de despliegue antes del build.                                      |

---

## Qué **no** entra en este spec

- Autenticación y perfiles.
- Tablas, RLS y migraciones.
- Puntuaciones y Salón de la Fama reales.

Cada una de esas, si llega, va en su propio spec.
