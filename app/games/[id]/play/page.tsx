import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GamePlayer } from "@/components/game-player";
import { GAMES } from "@/lib/games-legacy";

export function generateStaticParams() {
  return GAMES.map(({ id }) => ({ id }));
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
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer game={{ id: game.id, title: game.title }} />;
}
