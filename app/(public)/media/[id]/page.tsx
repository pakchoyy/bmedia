import { cachedRead } from "@/lib/db";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getApprovedMedia, getMediaById } from "@/lib/queries";
import MediaThumb from "@/components/MediaThumb";
import MediaPlayPanel from "@/components/MediaPlayPanel";
import GameCard from "@/components/GameCard";
import Icon from "@/components/Icon";
import { MEDIA_SITE_ORIGIN } from "@/lib/constants";

export const revalidate = 3600; // ISR
// dibuat saat pertama dibuka, lalu di-cache (ISR)
export function generateStaticParams() { return []; }

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const media = await cachedRead("media-" + params.id, () => getMediaById(params.id))();
  if (!media) return { title: "Media Tidak Ditemukan" };
  return {
    title: media.title,
    description: media.description,
  };
}

export default async function MediaDetailPage({ params }: Props) {
  const media = await cachedRead("media-" + params.id, () => getMediaById(params.id))();
  if (!media) notFound();

  const allMedia = await cachedRead("approved-media", getApprovedMedia)();
  const sameMapel = allMedia.filter((m) => m.id !== media.id && m.mapel === media.mapel);
  const recommendations = (
    sameMapel.length >= 3
      ? sameMapel
      : allMedia.filter((m) => m.id !== media.id)
  )
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);

  return (
    <div className="container mx-auto max-w-[1200px] px-6 py-6 fade-in">
      {/* Detail header */}
      <div className="nb bg-white dark:bg-slate-900 rounded-2xl overflow-hidden mb-8">
        <div className="w-full h-[400px] max-md:h-[220px] border-b-[3px] border-nb-ink dark:border-[var(--nb-ink)]">
          <MediaThumb media={media} className="w-full h-full" />
        </div>

        <div className="p-8 max-md:p-5">
          <div className="flex flex-wrap gap-2 mb-3 text-xs font-semibold">
            <span className="nb-flat bg-nb-mint/40 text-nb-ink dark:text-white px-2.5 py-1 rounded-full">{media.category}</span>
            <span className="nb-flat bg-nb-yellow/50 text-nb-ink dark:text-white px-2.5 py-1 rounded-full">{media.mapel}</span>
            <span className="nb-flat bg-nb-blue/15 text-nb-ink dark:text-white px-2.5 py-1 rounded-full">
              {media.jenjang === "Umum" ? "Semua jenjang" : `${media.jenjang} · ${media.kelas}`}
            </span>
          </div>

          <h2 className="font-display text-3xl font-bold text-nb-ink dark:text-white leading-tight mb-3 max-md:text-2xl">
            {media.title}
          </h2>

          <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed mb-5 max-w-2xl">
            {media.description}
          </p>

          <MediaPlayPanel
            mediaId={media.id}
            linkUrl={media.link_url}
            initialPlays={media.plays}
          />

          <a
            href={`https://wa.me/?text=${encodeURIComponent(`${media.title}\n${media.description}\n\n${MEDIA_SITE_ORIGIN}/media/${media.id}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 mt-4 text-sm font-bold text-nb-ink dark:text-white underline decoration-nb-mint decoration-4 underline-offset-4"
          >
            <Icon name="whatsapp" />
            Bagikan ke grup WA
          </a>

          {media.featured && <p className="mt-4 inline-flex items-center gap-1.5 nb-flat rounded-full bg-nb-yellow text-nb-ink px-3 py-1 text-xs font-extrabold"><Icon name="star" /> Pilihan Main-yuk</p>}

          <p className="text-sm text-gray-500 dark:text-slate-400 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700">
            Dibuat oleh <strong className="text-nb-ink dark:text-white">{media.guru_name}</strong>
            {media.sekolah && media.sekolah !== "-" ? ` · ${media.sekolah}` : ""}
            {media.tool && media.tool !== "Lainnya" ? ` · ${media.tool}` : ""}
          </p>
          <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Karya ini milik pembuatnya. Main-yuk hanya menautkan.</p>
        </div>
      </div>

      <Link
        href="/catalog"
        className="nb-sm nb-press inline-flex items-center gap-2 bg-white dark:bg-slate-900 text-nb-ink dark:text-white rounded-xl px-5 py-2.5 font-extrabold my-6"
      >
        <Icon name="arrow-left" />
        Kembali ke Koleksi
      </Link>

      {/* Recommendations */}
      <h3 className="font-display text-3xl font-bold text-nb-ink dark:text-white mt-6 mb-6">
        Rekomendasi Media Serupa
      </h3>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {recommendations.map((m) => (
          <GameCard key={m.id} media={m} />
        ))}
      </div>
      {recommendations.length === 0 && (
        <p className="text-gray-500">Belum ada rekomendasi lain.</p>
      )}
    </div>
  );
}
