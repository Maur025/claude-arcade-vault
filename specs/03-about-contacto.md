# SPEC 03 — Página «Acerca de» y contacto

> **Estado:** Implementado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-14
> **Objetivo:** Añadir en `/about` la página «Acerca de» de `references/templates/home-about/`, con un formulario de contacto que envía un correo al equipo mediante Resend.

---

## Por qué existe este spec

SPEC 02 dejó fuera la página «Acerca de».
La plantilla `about.jsx` simula el envío: muestra el éxito sin mandar nada.
Este spec añade el primer código de servidor y los primeros secretos del proyecto.

---

## Alcance

**Dentro:**

- Página `/about` con todas las secciones de `about.jsx`: presentación, tres destacados, separador animado y contacto.
- Estilos del bloque «ABOUT PAGE» de `home-about/styles.css`.
- Enlace «Sobre Nosotros» en el `Nav` y en el menú móvil.
- Formulario de contacto con estados de envío, éxito y error.
- Endpoint `POST /api/contact`, que se comunica con Resend.
- Un único correo por envío, dirigido al equipo, con `replyTo` del visitante.
- Protección con campo trampa (honeypot) y longitud máxima por campo.
- Variables de entorno para Resend, con un `.env.example` versionado.

**Fuera de alcance (para specs futuros):**

- Correo de confirmación al visitante.
- Límite de envíos por IP, CAPTCHA y servicios externos anti-spam.
- Verificación de un dominio en Resend.
- Guardar los mensajes en una base de datos.
- Plantillas de correo en HTML.
- Los estilos de los bloques «GAMEPAD» y «Theme variants».
- Cambios en el footer.
- Tests automatizados.

---

## Modelo de datos

No se persiste nada. Los tipos y límites compartidos entre cliente y servidor viven en `lib/contact.ts`.

```ts
export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 } as const;

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot: una persona lo deja vacío
};

export type ContactResponse = { ok: true } | { ok: false; error: string };
```

### Contrato de `POST /api/contact`

El cuerpo es un `ContactPayload` en JSON y la respuesta es un `ContactResponse`.

| Caso                                                                        | Estado | ¿Envía correo? |
| --------------------------------------------------------------------------- | ------ | -------------- |
| Envío correcto                                                              | 200    | Sí             |
| `website` con contenido                                                     | 200    | No             |
| JSON inválido, campo vacío, correo mal formado o campo que supera su límite | 400    | No             |
| Falta `RESEND_API_KEY` o `CONTACT_TO_EMAIL`                                 | 500    | No             |
| Resend devuelve un error o no responde                                      | 502    | No             |

- Los campos se validan en el servidor después de aplicar `trim()`.
- El `error` es un texto en español apto para mostrarse. No incluye detalles internos, claves ni direcciones.

### Correo

- **Para:** `CONTACT_TO_EMAIL`.
- **De:** `CONTACT_FROM_EMAIL`.
- **replyTo:** el correo del visitante.
- **Asunto:** `[Arcade Vault] Mensaje de {nombre}`, con el nombre sin saltos de línea.
- **Cuerpo:** texto plano con nombre, correo y mensaje.

### Variables de entorno

| Variable             | Valor en `.env.example`                |
| -------------------- | -------------------------------------- |
| `RESEND_API_KEY`     | vacío                                  |
| `CONTACT_TO_EMAIL`   | vacío                                  |
| `CONTACT_FROM_EMAIL` | `Arcade Vault <onboarding@resend.dev>` |

Los valores reales van en `.env.local`, que git ignora.
Ninguna variable lleva el prefijo `NEXT_PUBLIC_`.
El correo de destino no se escribe en ningún archivo versionado.

---

## Estructura de archivos

| Archivo                       | Contenido                                                    |
| ----------------------------- | ------------------------------------------------------------ |
| `app/about/page.tsx`          | Página «Acerca de». Server Component.                        |
| `app/api/contact/route.ts`    | Handler `POST`: valida y envía con Resend.                   |
| `components/contact-form.tsx` | Formulario y terminal de éxito. Client Component.            |
| `components/about-icons.tsx`  | `HighlightIcon`.                                             |
| `components/reveal.tsx`       | Admite `aria-hidden` para el separador.                      |
| `components/nav.tsx`          | Añade «Sobre Nosotros».                                      |
| `lib/contact.ts`              | Tipos y límites.                                             |
| `app/globals.css`             | Añade el bloque «ABOUT PAGE» y el estilo del aviso de error. |
| `.env.example`                | Variables sin secretos.                                      |
| `.env.local`                  | Variables con los valores reales. No se versiona.            |
| `.gitignore`                  | Añade la excepción `!.env.example`.                          |
| `package.json`                | Añade la dependencia `resend`.                               |

---

## Plan de implementación

Antes de empezar, leer en `node_modules/next/dist/docs/` la documentación de Route Handlers, variables de entorno y Cache Components.
Leer también la documentación actual del SDK de Resend para Node.

1. Instalar `resend` con `pnpm`. Crear `.env.example` y `.env.local`, y añadir `!.env.example` a `.gitignore`. `.env.local` queda sin la clave, que la pone la persona usuaria.
2. Portar a `app/globals.css` el bloque «ABOUT PAGE», incluido `@keyframes shake`, dentro de `@layer components`.
3. Crear `components/about-icons.tsx` y `app/about/page.tsx` con la presentación, los destacados y el separador.
4. Añadir «Sobre Nosotros» en `components/nav.tsx`, en escritorio y móvil.
5. Crear `lib/contact.ts` y `app/api/contact/route.ts` con la validación, el honeypot y el envío. Probar con `curl` los casos 400 y 500.
6. Crear `components/contact-form.tsx` con los campos, la validación en cliente y la sacudida. Añadir la sección de contacto a `/about`.
7. Conectar el formulario con `/api/contact`: estado de envío, terminal de éxito y aviso de error.

Cada paso termina con `pnpm lint` y `pnpm build` sin errores.

---

## Criterios de aceptación

**Generales**

- [x] `pnpm lint` y `pnpm build` terminan sin errores, también sin las variables de entorno definidas.
- [x] La consola no muestra errores ni avisos de hidratación en `/about`.
- [x] `/about` coincide visualmente con «Acerca de» de `arcade-vault-standalone.html` en escritorio y a 375 px de ancho, antes de enviar.

**Página y navegación**

- [x] Se ven la presentación, 3 destacados, el separador con 24 píxeles, 3 avisos de contacto y el formulario.
- [x] Las secciones con la clase `reveal` aparecen al hacer scroll y no quedan invisibles tras ir a otra ruta y volver.
- [x] «Sobre Nosotros» aparece en el `Nav` y en el menú móvil, y está activo en `/about`.

**Formulario**

- [x] Con un campo vacío o solo con espacios, el formulario se sacude y no hace ninguna petición.
- [x] Con un correo mal formado, no se hace ninguna petición.
- [x] Los campos no admiten más caracteres que su límite.
- [x] Mientras se envía, el botón está deshabilitado y muestra «ENVIANDO…».
- [x] Un doble clic produce una sola petición.
- [x] La terminal de éxito aparece solo tras una respuesta `ok: true`, con el nombre en mayúsculas.
- [x] «ENVIAR OTRO MENSAJE» muestra el formulario vacío.
- [x] Si el envío falla o no hay red, aparece un aviso sobre el botón, los campos conservan su contenido y se puede reintentar.

**Envío**

- [x] Con `.env.local` completo, un envío llega al correo de destino con el asunto y el cuerpo descritos.
- [x] Al responder ese correo, el destinatario es el visitante.
- [x] Cada caso de la tabla del contrato devuelve el estado indicado.
- [x] Una petición con `website` relleno no envía ningún correo.

**Secretos**

- [x] `git status` no muestra `.env.local`, y `.env.example` está versionado.
- [x] Ningún archivo versionado contiene la clave de Resend ni el correo de destino.
- [x] El bundle del cliente y las respuestas de la API no contienen la clave ni el correo de destino.

---

## Decisiones

- **Sí:** Route Handler en `/api/contact`, pedido expresamente.
- **No:** Server Action. No daría el endpoint pedido.
- **Sí:** destinatario y remitente en variables de entorno. El correo personal no entra en el repositorio.
- **Sí:** remitente `onboarding@resend.dev`. Se asume que aún no hay dominio verificado; al tenerlo solo cambia `CONTACT_FROM_EMAIL`.
- **No:** confirmación al visitante. Requiere dominio y permitiría mandar correos a terceros.
- **Sí:** honeypot y límites de longitud.
- **No:** límite por IP. En memoria no es fiable en serverless.
- **Sí:** responder 200 cuando salta el honeypot, para no avisar al bot.
- **Sí:** correo en texto plano. Evita inyectar HTML con lo que escribe el visitante.
- **Sí:** aviso de error dentro del formulario. La plantilla no define el fallo.
- **Sí:** se conserva el borrador al navegar y volver, por `cacheComponents`. La plantilla lo reinicia.
- **Sí:** validación manual, sin librería. Son tres campos.

---

## Riesgos

| Riesgo                                                                                                                 | Mitigación                                                                       |
| ---------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Sin dominio verificado, Resend solo entrega al correo de la cuenta. Si la cuenta usa otra dirección, todo envío falla. | Crear la cuenta de Resend con la dirección de destino, o verificar un dominio.   |
| El endpoint es público y alguien puede llamarlo en bucle, agotando la cuota de Resend y llenando el buzón.             | Riesgo aceptado en esta versión. El límite por IP irá en otro spec si hay abuso. |
| El autocompletado del navegador rellena el honeypot y descarta un mensaje legítimo.                                    | `autoComplete="off"`, `tabIndex={-1}` y campo fuera de pantalla.                 |
| El SDK de Resend devuelve `{ error }` sin lanzar excepción y el fallo pasa por éxito.                                  | Comprobar `error` y además capturar excepciones.                                 |

---

## Qué **no** entra en este spec

- Confirmación por correo al visitante.
- Límite por IP ni CAPTCHA.
- Dominio propio en Resend.
- Almacenamiento de los mensajes.

Cada una de esas, si llega, va en su propio spec.
