import { Resend } from "resend";
import {
  CONTACT_LIMITS,
  EMAIL_PATTERN,
  type ContactResponse,
} from "@/lib/contact";

const DEFAULT_FROM = "Arcade Vault <onboarding@resend.dev>";
const SEND_TIMEOUT_MS = 10_000;

function reply(body: ContactResponse, status = 200) {
  return Response.json(body, { status });
}

function fail(error: string, status: number) {
  return reply({ ok: false, error }, status);
}

async function readBody(request: Request) {
  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  const body = await readBody(request);
  if (!body) return fail("La solicitud no es válida.", 400);

  // Se responde como si fuera un envío correcto, para no avisar al bot.
  if (body.website) return reply({ ok: true });

  const name = text(body.name);
  const email = text(body.email);
  const message = text(body.message);

  if (!name || !email || !message) {
    return fail("Completa todos los campos.", 400);
  }
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    message.length > CONTACT_LIMITS.message
  ) {
    return fail("Algún campo supera la longitud permitida.", 400);
  }
  if (!EMAIL_PATTERN.test(email)) {
    return fail("El correo no tiene un formato válido.", 400);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("[contact] Falta RESEND_API_KEY o CONTACT_TO_EMAIL.");
    return fail("El contacto no está disponible en este momento.", 500);
  }

  const sendError = "No se pudo enviar el mensaje. Inténtalo de nuevo.";
  try {
    // El SDK no lanza excepción cuando falla: devuelve `error`.
    const { error } = await new Resend(apiKey).emails.send(
      {
        from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
        to,
        replyTo: email,
        subject: `[Arcade Vault] Mensaje de ${name.replace(/[\r\n]+/g, " ")}`,
        text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`,
      },
      { signal: AbortSignal.timeout(SEND_TIMEOUT_MS) },
    );
    if (error) {
      console.error("[contact] Resend:", error.name, error.message);
      return fail(sendError, 502);
    }
  } catch (error) {
    console.error("[contact] Fallo al enviar:", error);
    return fail(sendError, 502);
  }

  return reply({ ok: true });
}
