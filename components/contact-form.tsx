"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CONTACT_LIMITS,
  EMAIL_PATTERN,
  type ContactPayload,
} from "@/lib/contact";

const EMPTY_FORM: ContactPayload = {
  name: "",
  email: "",
  message: "",
  website: "",
};
const SHAKE_MS = 400;

export function ContactForm() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [shake, setShake] = useState(false);

  // En un effect para que el timer se limpie si la ruta se oculta.
  useEffect(() => {
    if (!shake) return;
    const timer = setTimeout(() => setShake(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shake]);

  const update = (field: keyof ContactPayload, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim();
    const message = form.message.trim();
    if (!name || !message || !EMAIL_PATTERN.test(email)) {
      setShake(true);
    }
  };

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={onSubmit}
    >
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

      <button className="btn xl press" type="submit" style={{ width: "100%" }}>
        ▶  ENVIAR MENSAJE
      </button>
    </form>
  );
}
