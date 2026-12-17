import { Library } from "@/components/library";
import { getGames, type Game } from "@/lib/games";

export default async function GamesPage() {
  let games: Game[] = [];
  let error = false;
  try {
    games = await getGames();
  } catch {
    error = true;
  }

  return <Library games={games} error={error} />;
}
