"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Sección que aparece con una transición la primera vez que entra en pantalla. */
export function Reveal({
  className,
  children,
  "aria-hidden": ariaHidden,
}: {
  className: string;
  "aria-hidden"?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  // Con cacheComponents la ruta se oculta sin desmontarse: el cleanup desconecta
  // el observer y, al volver, las secciones aún no vistas se observan de nuevo.
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setShown(true);
      },
      { threshold: 0.12 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <section
      ref={ref}
      className={`${className} reveal${shown ? " in" : ""}`}
      aria-hidden={ariaHidden}
    >
      {children}
    </section>
  );
}
