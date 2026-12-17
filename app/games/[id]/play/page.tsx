import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GamePlayer } from "@/components/game-player";
import { getGame, getGames } from "@/lib/games";

export async function generateStaticParams() {
  try {
    const games = await getGames();
    return games.map(({ id }) => ({ id }));
  } catch {
    // Sin BD en el build: los segmentos se generan bajo demanda.
    return [];
  }
}

export default function GamePlayPage({
  params,
}: PageProps<"/games/[id]/play">) {
  return (
    <Suspense fallback={<GamePlayFallback />}>
      <GamePlay params={params} />
    </Suspense>
  );
}

function GamePlayFallback() {
  return (
    <div className="av-player" aria-busy="true">
      <div className="crt">
        <div className="crt-screen">
          <div className="crt-content" role="status">
            CARGANDO JUEGO
          </div>
        </div>
      </div>
    </div>
  );
}

async function GamePlay({
  params,
}: Pick<PageProps<"/games/[id]/play">, "params">) {
  const { id } = await params;
  const game = await getGame(id);
  if (!game) notFound();

  return <GamePlayer game={{ id: game.id, title: game.title }} />;
}
