import { HallOfFame } from "@/components/hall-of-fame";
import {
  getGames,
  getTopScores,
  type Game,
  type ScoreRow,
} from "@/lib/games";

const LIMIT = 50;

export default async function HallOfFamePage() {
  let games: Game[] = [];
  let general: ScoreRow[] = [];
  let perGame: ScoreRow[][] = [];
  let error = false;

  try {
    games = await getGames();
    [general, ...perGame] = await Promise.all([
      getTopScores({ limit: LIMIT }),
      ...games.map((g) => getTopScores({ gameId: g.id, limit: LIMIT })),
    ]);
  } catch {
    error = true;
  }

  const byGame = Object.fromEntries(games.map((g, i) => [g.id, perGame[i]]));

  return (
    <HallOfFame
      games={games.map(({ id, title }) => ({ id, title }))}
      general={general}
      byGame={byGame}
      error={error}
    />
  );
}
