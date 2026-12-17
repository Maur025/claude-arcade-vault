import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";

export type Game = {
  id: string; // slug usado en la URL, p. ej. "asteroids"
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string; // clase CSS, p. ej. "cover-asteroids"
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number; // máximo de scores del juego, 0 si no hay
  plays: number; // número de scores del juego
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string; // "DD/MM/AAAA"
  gameId: string;
};

type GameRecord = Omit<Game, "best" | "plays">;

const GAME_COLUMNS = "id, title, short, long, cat, cover, color";

// "12400" -> "12.4K". Se formatea al pintar, no al leer.
export function formatPlays(plays: number): string {
  if (plays < 1000) return String(plays);
  return `${(plays / 1000).toFixed(1)}K`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

async function withStats(
  supabase: ReturnType<typeof createPublicClient>,
  record: GameRecord,
): Promise<Game> {
  const [bestRes, countRes] = await Promise.all([
    supabase
      .from("scores")
      .select("score")
      .eq("game_id", record.id)
      .order("score", { ascending: false })
      .limit(1),
    supabase
      .from("scores")
      .select("id", { count: "exact", head: true })
      .eq("game_id", record.id),
  ]);
  if (bestRes.error) throw new Error(`scores (best): ${bestRes.error.message}`);
  if (countRes.error) {
    throw new Error(`scores (count): ${countRes.error.message}`);
  }
  return {
    ...record,
    best: bestRes.data[0]?.score ?? 0,
    plays: countRes.count ?? 0,
  };
}

export async function getGames(): Promise<Game[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("games", "scores");

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("games")
    .select(GAME_COLUMNS)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`games: ${error.message}`);
  return Promise.all((data as GameRecord[]).map((g) => withStats(supabase, g)));
}

export async function getGame(id: string): Promise<Game | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("games", `scores:${id}`);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("games")
    .select(GAME_COLUMNS)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`games: ${error.message}`);
  if (!data) return null;
  return withStats(supabase, data as GameRecord);
}

export async function getTopScores({
  gameId,
  limit,
}: {
  gameId?: string;
  limit: number;
}): Promise<ScoreRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("scores");
  if (gameId) cacheTag(`scores:${gameId}`);

  const supabase = createPublicClient();
  let query = supabase
    .from("scores")
    .select("game_id, player_name, score, created_at")
    .order("score", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(limit);
  if (gameId) query = query.eq("game_id", gameId);

  const { data, error } = await query;
  if (error) throw new Error(`scores: ${error.message}`);
  return data.map((row, i) => ({
    rank: i + 1,
    name: row.player_name,
    score: row.score,
    date: formatDate(row.created_at),
    gameId: row.game_id,
  }));
}
