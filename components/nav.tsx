"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Con "/" solo cuenta la coincidencia exacta: ningún pathname empieza por "//".
  const activeClass = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`) ? "active" : "";

  return (
    <>
      <nav className="av-nav">
        <Link href="/" className="logo" onClick={close}>
          <div className="logo-mark" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link href="/games" className={activeClass("/games")}>
            Biblioteca
          </Link>
          <Link href="/hall-of-fame" className={activeClass("/hall-of-fame")}>
            Salón de la Fama
          </Link>
          <Link href="/about" className={activeClass("/about")}>
            Sobre Nosotros
          </Link>
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" />
          <span>CRÉDITOS · 03</span>
        </div>
        <Link href="/auth" className="btn auth-btn">
          Iniciar Sesión
        </Link>
        <button
          type="button"
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
        >
          ≡
        </button>
      </nav>

      <div className={"av-mobile-backdrop" + (open ? " open" : "")} onClick={close} />
      <aside className={"av-mobile-panel" + (open ? " open" : "")}>
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <Link href="/" className={activeClass("/")} onClick={close}>
          Inicio
        </Link>
        <Link href="/games" className={activeClass("/games")} onClick={close}>
          Biblioteca
        </Link>
        <Link href="/hall-of-fame" className={activeClass("/hall-of-fame")} onClick={close}>
          Salón de la Fama
        </Link>
        <Link href="/about" className={activeClass("/about")} onClick={close}>
          Sobre Nosotros
        </Link>
        <Link href="/auth" className={activeClass("/auth")} onClick={close}>
          Iniciar Sesión
        </Link>
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{
            fontSize: 9,
            color: "var(--ink-faint)",
            letterSpacing: "0.16em",
          }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
