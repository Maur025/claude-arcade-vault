export const CONTACT_LIMITS = { name: 80, email: 254, message: 2000 } as const;

/** Lo comparten la validación del formulario y la del endpoint. */
export const EMAIL_PATTERN = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

export type ContactPayload = {
  name: string;
  email: string;
  message: string;
  website: string; // honeypot: una persona lo deja vacío
};

export type ContactResponse = { ok: true } | { ok: false; error: string };
