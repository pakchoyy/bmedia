import { notFound } from "next/navigation";
import { GAMES, gameLabel, getGame } from "@/lib/games";
import GameFrame from "@/components/GameFrame";
import GameDariUrl from "@/components/GameDariUrl";

// Statis: semua game dibuat saat build; parameter URL dibaca di browser (components/GameDariUrl)
export const dynamicParams = false;
export const generateStaticParams = () => GAMES.map((g) => ({ slug: g.slug }));

export function generateMetadata({ params }: { params: { slug: string } }) {
  const game = getGame(params.slug);
  return { title: game ? gameLabel(game) : "Game" };
}

export default function GamePage({ params }: { params: { slug: string } }) {
  const game = getGame(params.slug);
  if (!game) notFound();
  if (/^https?:/.test(game.src)) return <GameFrame title={game.title} src={game.src} portraitOk={game.portraitOk} slug={game.slug} needsKeyboard={game.perlu === "keyboard"} />;
  return <GameDariUrl title={game.title} src={game.src} versi={(process.env.VERCEL_GIT_COMMIT_SHA || "dev").slice(0, 7)} portraitOk={game.portraitOk} slug={game.slug} needsKeyboard={game.perlu === "keyboard"} />;
}
