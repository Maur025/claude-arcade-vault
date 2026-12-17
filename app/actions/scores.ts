"use server";

import { updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type SaveScoreResult = { ok: true } | { ok: false; error: string };

const GENERIC_ERROR = "No se pudo guardar la puntuación. Inténtalo de nuevo.";

export async function saveScore({
  gameId,
  playerName,
  score,
}: {
  gameId: string;
  playerName: string;
  score: number;
}): Promise<SaveScoreResult> {
  if (
    typeof gameId !== "string" ||
    typeof playerName !== "string" ||
    !Number.isInteger(score)
  ) {
    return { ok: false, error: GENERIC_ERROR };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("scores").insert({
      game_id: gameId,
      player_name: playerName.trim() || "INVITADO",
      score,
    });
    if (error) return { ok: false, error: GENERIC_ERROR };
  } catch {
    return { ok: false, error: GENERIC_ERROR };
  }

  updateTag("scores");
  updateTag(`scores:${gameId}`);
  updateTag("games");
  return { ok: true };
}
