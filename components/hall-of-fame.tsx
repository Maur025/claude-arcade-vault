"use client";

import Link from "next/link";
import { useState } from "react";

import type { Game, ScoreRow } from "@/lib/games";

const GENERAL = "GENERAL";

type Props = {
  games: Pick<Game, "id" | "title">[];
  general: ScoreRow[];
  byGame: Record<string, ScoreRow[]>;
  error?: boolean;
};

export function HallOfFame({ games, general, byGame, error = false }: Props) {
  const [tab, setTab] = useState(GENERAL);
  const isGeneral = tab === GENERAL;
  const rows = (isGeneral ? general : byGame[tab]) ?? [];
  const titles = Object.fromEntries(games.map((g) => [g.id, g.title]));
  const podium = [rows[0], rows[1], rows[2]];
  const [first, second, third] = podium;

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p className="pixel" style={{ fontSize: 10 }}>
          LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA
        </p>
      </div>

      <div className="hall-tabs">
        {[{ id: GENERAL, title: GENERAL }, ...games].map((g) => (
          <button
            key={g.id}
            type="button"
            className={"chip" + (tab === g.id ? " active" : "")}
            onClick={() => setTab(g.id)}
          >
            {g.title}
          </button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          style={{ textAlign: "center", padding: 40, color: "var(--magenta)" }}
        >
          NO SE PUDIERON CARGAR LAS PUNTUACIONES
        </div>
      )}

      {!error && rows.length === 0 && (
        <div
          className="pixel"
          style={{
            textAlign: "center",
            padding: "60px 16px",
            fontSize: 12,
            color: "var(--ink-faint)",
            letterSpacing: "0.1em",
          }}
        >
          AÚN SIN PUNTUACIONES
        </div>
      )}

      {rows.length > 0 && (
        <>
      <div className="podium">
        <div className="podium-slot silver">
          <div className="rank-num">02</div>
          <div className="name">{second?.name ?? "—"}</div>
          <div className="score">{second?.score.toLocaleString("es-ES") ?? "—"}</div>
          <div className="date">{second?.date}</div>
        </div>
        <div className="podium-slot gold">
          <div
            className="pixel"
            style={{
              fontSize: 9,
              color: "var(--gold)",
              letterSpacing: "0.18em",
            }}
          >
            CAMPEÓN
          </div>
          <div className="rank-num" style={{ fontSize: 36, marginTop: 4 }}>
            01
          </div>
          <div className="name">{first.name}</div>
          <div className="score" style={{ fontSize: 20 }}>
            {first.score.toLocaleString("es-ES")}
          </div>
          <div className="date">{first.date}</div>
        </div>
        <div className="podium-slot bronze">
          <div className="rank-num">03</div>
          <div className="name">{third?.name ?? "—"}</div>
          <div className="score">{third?.score.toLocaleString("es-ES") ?? "—"}</div>
          <div className="date">{third?.date}</div>
        </div>
      </div>

      <div className={"hall-table" + (isGeneral ? " with-game" : "")}>
        <div className="th">
          <div>RANGO</div>
          <div>JUGADOR</div>
          {isGeneral && <div>JUEGO</div>}
          <div>PUNTUACIÓN</div>
          <div>FECHA</div>
        </div>
        {rows.map((r, i) => (
          <div
            key={`${r.gameId}-${r.rank}`}
            className={"tr" + (i < 3 ? ` top${i + 1}` : "")}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{String(r.rank).padStart(2, "0")}</div>
            <div className="pl">{r.name}</div>
            {isGeneral && (
              <div className="gm">{titles[r.gameId] ?? r.gameId}</div>
            )}
            <div className="sc">{r.score.toLocaleString("es-ES")}</div>
            <div className="dt">{r.date}</div>
          </div>
        ))}
      </div>
      </>
      )}

      <div style={{ textAlign: "center", marginTop: 32 }}>
        <Link href="/games" className="btn lg">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    </div>
  );
}
