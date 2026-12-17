import Link from "next/link";
import { FeatureIcon, FloatingSilhouettes } from "@/components/home-icons";
import { Reveal } from "@/components/reveal";
import { getGames, type Game } from "@/lib/games";
import {
  FAQS,
  FEATURES,
  PRICE_PERKS,
  RECENT_SCORES,
  STATS,
  TOP_PLAYERS,
} from "@/lib/home";

export default async function HomePage() {
  let games: Game[] = [];
  let gamesError = false;
  try {
    games = await getGames();
  } catch {
    gamesError = true;
  }

  return (
    <div className="home fade-in">
      {/* HERO */}
      <section className="home-hero">
        <FloatingSilhouettes />
        <div className="home-hero-inner">
          <div className="hero-eyebrow pixel neon-yellow">
            ▸ INSERTA UNA MONEDA<span className="blink">_</span>
          </div>
          <h1 className="home-title">
            <span className="line-1">EL ARCADE</span>
            <span className="line-2">CLÁSICO ESTÁ</span>
            <span className="line-3">DE VUELTA</span>
          </h1>
          <p className="home-sub">
            Juega los mejores clásicos directamente en tu navegador.
            <br />
            Sin descargas. Sin costo. Solo diversión.
          </p>
          <div className="home-ctas">
            <Link className="btn xl pulse" href="/games">
              ▶ EXPLORAR JUEGOS
            </Link>
            <Link className="btn xl magenta" href="/auth?tab=register">
              ✦ CREAR CUENTA
            </Link>
          </div>
          <div className="hero-scroll" aria-hidden="true">
            <span>DESLIZA</span>
            <span className="arrow">▼</span>
          </div>
        </div>
      </section>

      {/* WHY */}
      <Reveal className="home-section">
        <div className="section-head">
          <div className="kicker pixel neon-magenta">{"// 01"}</div>
          <h2 className="section-title">¿POR QUÉ ARCADE VAULT?</h2>
          <div className="section-rule" />
        </div>
        <div className="feature-grid">
          {FEATURES.map((feature, i) => (
            <div
              key={feature.title}
              className={"feature-card " + feature.color}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              <FeatureIcon kind={feature.icon} />
              <div className="ft-title pixel">{feature.title}</div>
              <div className="ft-desc">{feature.description}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* GAMES PREVIEW */}
      <Reveal className="home-section">
        <div className="section-head">
          <div className="kicker pixel neon-cyan">{"// 02"}</div>
          <h2 className="section-title">JUEGOS DISPONIBLES AHORA</h2>
          <div className="section-rule" />
        </div>
        {gamesError && (
          <div
            role="alert"
            style={{
              textAlign: "center",
              padding: 24,
              color: "var(--ink-faint)",
            }}
          >
            NO SE PUDO CARGAR EL CATÁLOGO
          </div>
        )}
        <div className="mini-rail">
          {games.slice(0, 6).map((game) => (
            <Link key={game.id} className="mini-card" href={`/games/${game.id}`}>
              <div className="mini-cover">
                <div className={"cover-bg " + game.cover} />
              </div>
              <div className="mini-meta">
                <div className="mini-title">{game.title}</div>
                <div className="mini-cat">{game.cat}</div>
              </div>
            </Link>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <Link className="btn lg" href="/games">
            VER TODOS LOS JUEGOS →
          </Link>
        </div>
      </Reveal>

      {/* STATS */}
      <Reveal className="home-stats">
        <div className="stats-inner">
          {STATS.map((stat, i) => (
            <div
              key={stat.unit}
              className="stat-block"
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <div className="stat-n neon-yellow">{stat.value}</div>
              <div className="stat-u pixel">{stat.unit}</div>
              <div className="stat-s">{stat.caption}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* RECENT ACTIVITY / LEADERBOARD */}
      <Reveal className="home-section">
        <div className="section-head">
          <div className="kicker pixel neon-yellow">{"// 03"}</div>
          <h2 className="section-title">ACTIVIDAD EN VIVO</h2>
          <div className="section-rule" />
        </div>
        <div className="activity-grid">
          <div className="activity-card">
            <div className="ac-head">
              <div className="ac-title pixel">▸ ÚLTIMAS PUNTUACIONES</div>
            </div>
            <div className="ticker">
              {RECENT_SCORES.map((row, i) => (
                <div
                  key={row.player}
                  className="tick-row"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  <span className={"tk-p neon-" + row.color}>{row.player}</span>
                  <span className="tk-mid">▸ {row.game}</span>
                  <span className="tk-s">
                    +{row.score.toLocaleString("es-ES")}
                  </span>
                  <span className="tk-t">{row.ago}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="activity-card">
            <div className="ac-head">
              <div className="ac-title pixel neon-magenta">
                ▸ TOP JUGADORES · HOY
              </div>
              <Link className="lb-link" href="/hall-of-fame">
                VER SALÓN →
              </Link>
            </div>
            <div className="top-list">
              {TOP_PLAYERS.map((row) => (
                <div
                  key={row.rank}
                  className={
                    row.rank <= 3 ? `top-row top${row.rank}` : "top-row"
                  }
                >
                  <span className="tp-rk">
                    #{String(row.rank).padStart(2, "0")}
                  </span>
                  <span className="tp-p">{row.player}</span>
                  <span className="tp-s">
                    {row.score.toLocaleString("es-ES")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* PRICING */}
      <Reveal className="home-section">
        <div className="section-head">
          <div className="kicker pixel neon-green">{"// 04"}</div>
          <h2 className="section-title">PRECIOS</h2>
          <div className="section-rule" />
        </div>
        <div className="pricing-grid">
          <div className="price-card">
            <div className="pc-label pixel">PLAN ÚNICO</div>
            <div className="pc-name pixel">JUGADOR VAULT</div>
            <div className="pc-amount">
              <span className="pc-amount-n">$0</span>
              <span className="pc-amount-u">/ SIEMPRE</span>
            </div>
            <div className="pc-tag">SIN TRUCOS · SIN LETRA PEQUEÑA</div>
            <ul className="pc-list">
              {PRICE_PERKS.map((perk) => (
                <li key={perk}>✔ {perk}</li>
              ))}
            </ul>
            <Link
              className="btn xl pulse"
              style={{ width: "100%" }}
              href="/auth?tab=register"
            >
              EMPEZAR GRATIS →
            </Link>
            <div className="pc-foot">No pedimos tarjeta. Nunca lo haremos.</div>
            <div className="pc-stamp pixel">
              FREE
              <br />
              PLAY
            </div>
          </div>

          <div className="pricing-faq">
            {FAQS.map((faq) => (
              <div key={faq.question} className="faq-item">
                <div className="faq-q pixel">{faq.question}</div>
                <div className="faq-a">{faq.answer}</div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* FINAL CTA */}
      <Reveal className="home-final">
        <h2 className="final-title pixel">¿LISTO PARA JUGAR?</h2>
        <Link className="btn xl pulse final-cta" href="/games">
          INSERTAR MONEDA →
        </Link>
        <div className="final-tag">
          Gratis. Sin registro obligatorio. Empieza en segundos.
        </div>
      </Reveal>
    </div>
  );
}
