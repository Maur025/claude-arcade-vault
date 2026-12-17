"use client";

import { useEffect, useRef } from "react";
import { createAsteroids } from "@/lib/games/asteroids/engine";
import type {
  AsteroidsCallbacks,
  AsteroidsGame,
} from "@/lib/games/asteroids/types";

/**
 * Monta el motor de Asteroids en un <canvas>.
 *
 * Con cacheComponents la ruta se oculta con <Activity>: los effects se limpian
 * y se vuelven a ejecutar al mostrarla. Por eso el motor se crea una sola vez
 * (ref) y el effect solo llama a `attach` y `detach`.
 */
export function AsteroidsCanvas({
  onStats,
  onGameOver,
}: AsteroidsCallbacks) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<AsteroidsGame | null>(null);

  // Los callbacks del motor leen siempre los handlers más recientes.
  const handlersRef = useRef<AsteroidsCallbacks>({ onStats, onGameOver });
  useEffect(() => {
    handlersRef.current = { onStats, onGameOver };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    gameRef.current ??= createAsteroids(canvas, {
      onStats: (stats) => handlersRef.current.onStats(stats),
      onGameOver: (finalScore) => handlersRef.current.onGameOver(finalScore),
    });
    const game = gameRef.current;
    game.attach();
    return () => game.detach();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="asteroids-canvas"
      width={800}
      height={600}
      tabIndex={0}
      aria-label="Asteroids: ← → girar, ↑ propulsar, espacio disparar"
    />
  );
}
