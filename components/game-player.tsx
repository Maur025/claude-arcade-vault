"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveScore } from "@/app/actions/scores";
import {
  AsteroidsCanvas,
  type AsteroidsHandle,
} from "@/components/asteroids-canvas";
import type { Game } from "@/lib/games";

const NEW_RUN = { score: 0, lives: 3, level: 1 };
const GUEST_NAME = "INVITADO";

export function GamePlayer({ game }: { game: Pick<Game, "id" | "title"> }) {
  const [{ score, lives, level }, setRun] = useState(NEW_RUN);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [name, setName] = useState(GUEST_NAME);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  // Invalida la respuesta de un guardado si la partida se reinició mientras tanto.
  const runId = useRef(0);
  const savingRef = useRef(false);
  const isAsteroids = game.id === "asteroids";
  const asteroidsRef = useRef<AsteroidsHandle>(null);

  // Al ocultarse la ruta (<Activity>) el motor se pausa: la UI debe reflejarlo.
  useEffect(() => {
    if (!isAsteroids) return;
    return () => setPaused(true);
  }, [isAsteroids]);

  useEffect(() => {
    if (isAsteroids || over || paused) return;
    const timer = setInterval(() => {
      const points = Math.floor(10 + Math.random() * 90);
      setRun((run) => {
        const next = run.score + points;
        const level = next % 2500 < 100 ? run.level + 1 : run.level;
        return { ...run, score: next, level };
      });
    }, 220);
    return () => clearInterval(timer);
  }, [isAsteroids, over, paused]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    if (next) asteroidsRef.current?.pause();
    else asteroidsRef.current?.resume();
    // Sin foco en el canvas, Espacio volvería a activar el botón.
    asteroidsRef.current?.focus();
  };

  const finish = () => {
    asteroidsRef.current?.pause();
    setOver(true);
  };

  const restart = () => {
    asteroidsRef.current?.restart();
    asteroidsRef.current?.focus();
    setRun(NEW_RUN);
    setPaused(false);
    setOver(false);
    setSaved(false);
    setSaving(false);
    setSaveError(null);
    savingRef.current = false;
    runId.current += 1;
  };

  const save = async () => {
    if (savingRef.current || saved) return;
    savingRef.current = true;
    setSaving(true);
    setSaveError(null);
    const run = runId.current;
    let result: Awaited<ReturnType<typeof saveScore>>;
    try {
      result = await saveScore({
        gameId: game.id,
        playerName: name,
        score,
      });
    } catch {
      result = { ok: false, error: "Sin conexión. Inténtalo de nuevo." };
    }
    if (run !== runId.current) return;
    savingRef.current = false;
    setSaving(false);
    if (result.ok) setSaved(true);
    else setSaveError(result.error);
  };

  // Con cacheComponents la ruta se conserva al salir: hay que reiniciarla a mano.
  const leave = () => {
    restart();
    setName(GUEST_NAME);
  };

  return (
    <div className="av-player fade-in">
      <div className="player-hud">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="hud-stat">
            <div className="l">Jugador</div>
            <div className="v" style={{ color: "var(--ink)" }}>
              {name}
            </div>
          </div>
          <div className="hud-stat">
            <div className="l">Puntuación</div>
            <div className="v">{score.toLocaleString("es-ES")}</div>
          </div>
          <div className="hud-stat lives">
            <div className="l">Vidas</div>
            <div className="v">{"♥ ".repeat(lives).trim() || "—"}</div>
          </div>
          <div className="hud-stat level">
            <div className="l">Nivel</div>
            <div className="v">{String(level).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="hud-actions">
          <button type="button" className="btn yellow" onClick={togglePause}>
            {paused ? "REANUDAR" : "PAUSA"}
          </button>
          <button type="button" className="btn magenta" onClick={finish}>
            FIN
          </button>
          <Link
            href={`/games/${game.id}`}
            className="btn ghost"
            onClick={leave}
          >
            SALIR
          </Link>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          {isAsteroids ? (
            <AsteroidsCanvas
              ref={asteroidsRef}
              onStats={setRun}
              onGameOver={() => setOver(true)}
            />
          ) : (
            <div className="game-arena">
              <div className="grid-floor" />
              <div className="enemy e1" />
              <div className="enemy e2" />
              <div className="enemy e3" />
              <div className="player-ship" />
            </div>
          )}
          {paused && (
            <div
              className="crt-content"
              style={{ background: "rgba(0,0,0,0.6)", zIndex: 5 }}
            >
              <div>
                <div className="pixel neon-yellow" style={{ fontSize: 22 }}>
                  EN PAUSA
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "var(--ink-dim)",
                    marginTop: 10,
                    letterSpacing: "0.16em",
                  }}
                >
                  PULSA REANUDAR PARA CONTINUAR
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>

      {over && (
        <div className="modal-bd">
          <div className="modal">
            <h2>FIN DEL JUEGO</h2>
            <div className="final-label">PUNTUACIÓN FINAL</div>
            <div className="final">{score.toLocaleString("es-ES")}</div>
            {!saved ? (
              <div className="input-row">
                <input
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value.toUpperCase().slice(0, 10))
                  }
                  placeholder="TUS INICIALES"
                />
                <button
                  type="button"
                  className="btn yellow"
                  onClick={save}
                  disabled={saving}
                >
                  {saving
                    ? "GUARDANDO…"
                    : saveError
                      ? "REINTENTAR"
                      : "GUARDAR PUNTUACIÓN"}
                </button>
              </div>
            ) : (
              <div className="toast-saved">▸ PUNTUACIÓN GUARDADA_</div>
            )}
            {saveError && !saved && (
              <div
                role="alert"
                style={{
                  color: "var(--magenta)",
                  fontSize: 12,
                  marginTop: 10,
                  letterSpacing: "0.08em",
                }}
              >
                {saveError}
              </div>
            )}
            <div className="actions">
              <button type="button" className="btn" onClick={restart}>
                JUGAR DE NUEVO
              </button>
              <Link href="/games" className="btn magenta" onClick={leave}>
                VOLVER AL VAULT
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
