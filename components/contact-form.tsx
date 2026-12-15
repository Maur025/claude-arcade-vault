"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CONTACT_LIMITS,
  EMAIL_PATTERN,
  type ContactPayload,
  type ContactResponse,
} from "@/lib/contact";

const EMPTY_FORM: ContactPayload = {
  name: "",
  email: "",
  message: "",
  website: "",
};
const SHAKE_MS = 400;
// Mayor que la espera del servidor, para que llegue antes su respuesta.
const REQUEST_TIMEOUT_MS = 15_000;
const SEND_ERROR = "No se pudo enviar el mensaje. Inténtalo de nuevo.";
const NETWORK_ERROR =
  "No se pudo enviar el mensaje. Revisa tu conexión e inténtalo de nuevo.";

async function sendMessage(payload: ContactPayload): Promise<ContactResponse> {
  let response: Response;
  try {
    response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
  try {
    return (await response.json()) as ContactResponse;
  } catch {
    return { ok: false, error: SEND_ERROR };
  }
}

export function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [shake, setShake] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentName, setSentName] = useState<string | null>(null);

  // En un effect para que el timer se limpie si la ruta se oculta.
  useEffect(() => {
    if (!shake) return;
    const timer = setTimeout(() => setShake(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shake]);

  const update = (field: keyof ContactPayload, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !message || !EMAIL_PATTERN.test(email)) {
      setShake(true);
      return;
    }

    setSending(true);
    setError(null);
    const result = await sendMessage({ ...form, name, email, message });
    setSending(false);
    if (result.ok) {
      setSentName(name);
    } else {
      setError(result.error);
    }
  };

  const reset = () => {
    setForm(EMPTY_FORM);
    setSentName(null);
  };

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={onSubmit}
    >
      {sentName === null ? (
        <>
          <div className="field">
            <label htmlFor="contact-name">NOMBRE</label>
            <input
              id="contact-name"
              autoComplete="name"
              maxLength={CONTACT_LIMITS.name}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="px_kai"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-email">CORREO ELECTRÓNICO</label>
            <input
              id="contact-email"
              type="email"
              autoComplete="email"
              maxLength={CONTACT_LIMITS.email}
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor="contact-message">MENSAJE</label>
            <textarea
              id="contact-message"
              rows={5}
              maxLength={CONTACT_LIMITS.message}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Cuéntanos qué tienes en mente…"
            />
          </div>

          {/* Honeypot: fuera de pantalla y del orden de tabulación. */}
          <div
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px" }}
          >
            <label htmlFor="contact-website">Sitio web</label>
            <input
              id="contact-website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>

          {error && (
            <p className="contact-error" role="alert">
              {error}
            </p>
          )}
          <button
            className="btn xl press"
            type="submit"
            style={{ width: "100%" }}
            disabled={sending}
          >
            {sending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className="terminal-success" role="status">
          <div className="term-bar">
            <span className="dot r" />
            <span className="dot y" />
            <span className="dot g" />
            <span className="term-title">{"VAULT-OS // TERMINAL"}</span>
          </div>
          <div className="term-body">
            <div className="line">
              <span className="prompt">vault@arcade:~$</span>
              ./send_message --to=team
            </div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success">
              &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS,{" "}
              {sentName.toUpperCase()}.<span className="caret">_</span>
            </div>
            <div style={{ marginTop: 18 }}>
              <button className="btn ghost" type="button" onClick={reset}>
                ENVIAR OTRO MENSAJE
              </button>
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
