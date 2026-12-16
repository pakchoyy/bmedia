import { cachedRead } from "@/lib/db";
import type { Metadata } from "next";
import { getWebLinks, WEB_KATEGORI } from "@/lib/links";
import WebBelajarFilter from "@/components/WebBelajarFilter";

export const metadata: Metadata = {
  title: "Web Belajar Lain",
  description: "Rekomendasi platform belajar pihak ketiga untuk kelas dan IFP: pembuat kuis, simulasi 3D, latihan matematika, dan kolaborasi.",
};
// ISR: admin memanggil revalidatePath("/web-belajar") saat daftar berubah; filter ?k= dibaca di browser
export const revalidate = 3600;

export default async function WebBelajarPage() {
  const all = await cachedRead("web-links", getWebLinks)();
  const kats = WEB_KATEGORI.filter((k) => all.some((w) => w.kategori === k));

  return (
    <div className="fade-in pb-12">
      <div className="bg-nb-cream dark:bg-[#1d1a3d] border-b-[3px] border-nb-ink dark:border-[var(--nb-ink)] py-10 text-center px-4">
        <h1 className="font-display font-bold text-3xl sm:text-5xl text-nb-ink dark:text-white">
          Web Belajar <span className="nb-mark">Lain</span>
        </h1>
        <p className="mt-2 text-slate-700 dark:text-slate-300 max-w-xl mx-auto">
          Platform pilihan untuk melengkapi pembelajaran di kelas dan IFP. Semuanya dibuka di tab baru.
        </p>
      </div>
      <div className="container mx-auto max-w-[1200px] px-4 py-6">
        <WebBelajarFilter all={all} kats={kats} />
        <p className="mt-10 text-center text-xs text-slate-500 max-w-xl mx-auto">
          Web di atas dikelola pihak ketiga, bukan Main-yuk. Main-yuk hanya menautkan dan tidak bertanggung jawab atas isi maupun biayanya.
        </p>
      </div>
    </div>
  );
}
