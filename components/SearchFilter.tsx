"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Media } from "@/types/media";
import { CATEGORIES, JENJANG_OPTIONS } from "@/lib/constants";
import GameCard from "./GameCard";
import Icon from "./Icon";

const PAGE_SIZE = 12;

interface SearchFilterProps {
  media: Media[];
  initialCategory?: string;
  initialQuery?: string;
  /** Halaman statis: ambil ?kategori= dan ?q= dari alamat setelah halaman terbuka. */
  bacaUrl?: boolean;
}

export default function SearchFilter({
  media,
  initialCategory = "",
  initialQuery = "",
  bacaUrl = false,
}: SearchFilterProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>(initialCategory);
  const [jenjang, setJenjang] = useState("");
  const [tool, setTool] = useState("");
  const [sort, setSort] = useState<"terbaru" | "populer">("terbaru");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!bacaUrl) return;
    const p = new URLSearchParams(window.location.search);
    if (p.get("q")) setQuery(p.get("q")!);
    if (p.get("kategori")) setCategory(p.get("kategori")!);
  }, [bacaUrl]);

  const tools = useMemo(() => {
    const t = new Set<string>();
    media.forEach((m) => t.add(m.tool.trim()));
    return Array.from(t).sort((a, b) => a.localeCompare(b));
  }, [media]);

  const filtered = useMemo(() => {
    let list = [...media];

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.mapel.toLowerCase().includes(q) ||
          m.guru_name.toLowerCase().includes(q) ||
          m.jenjang.toLowerCase().includes(q)
      );
    }

    if (category) list = list.filter((m) => m.category === category);
    if (jenjang) list = list.filter((m) => m.jenjang === jenjang);
    if (tool) list = list.filter((m) => m.tool.trim().toLowerCase() === tool.toLowerCase());

    if (sort === "terbaru") {
      list = list.sort(
        (a, b) =>
          new Date(b.submitted_at).getTime() - new Date(a.submitted_at).getTime()
      );
    } else {
      list = list.sort((a, b) => b.plays - a.plays);
    }

    return list;
  }, [media, query, category, jenjang, tool, sort]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category, jenjang, tool, sort]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => c + PAGE_SIZE);
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const visible = filtered.slice(0, visibleCount);

  return (
    <div>
      {/* Search + Filters */}
      <section className="px-4 mb-6 pt-4">
        <div className="container mx-auto max-w-[1200px]">
          <div className="nb flex items-center gap-3 bg-white dark:bg-slate-900 rounded-2xl px-4 sm:px-6 py-3 sm:py-4 max-w-[800px] mx-auto">
            <Icon name="magnifying-glass" className="text-nb-orange text-xl shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul, mata pelajaran, guru, atau jenjang..."
              className="w-full bg-transparent outline-none text-base font-semibold dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 justify-center mt-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="nb-sm px-3 py-2 rounded-lg text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-nb-ink dark:text-slate-100 outline-none"
            >
              <option value="">Semua Kategori</option>
              {CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={jenjang}
              onChange={(e) => setJenjang(e.target.value)}
              className="nb-sm px-3 py-2 rounded-lg text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-nb-ink dark:text-slate-100 outline-none"
            >
              <option value="">Semua Jenjang</option>
              {JENJANG_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>

            <select
              value={tool}
              onChange={(e) => setTool(e.target.value)}
              className="nb-sm px-3 py-2 rounded-lg text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-nb-ink dark:text-slate-100 outline-none"
            >
              <option value="">Semua Tool</option>
              {tools.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "terbaru" | "populer")}
              className="nb-sm px-3 py-2 rounded-lg text-xs sm:text-sm font-bold bg-white dark:bg-slate-900 text-nb-ink dark:text-slate-100 outline-none"
            >
              <option value="terbaru">Terbaru</option>
              <option value="populer">Terpopuler</option>
            </select>

            <span className="nb-flat rounded-full bg-white dark:bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-nb-ink dark:text-slate-200">
              {filtered.length} media
            </span>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="container mx-auto max-w-[1200px] px-4 sm:px-6 pb-10">
        <div className="grid gap-4 sm:gap-5 grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((m) => (
            <GameCard key={m.id} media={m} />
          ))}
        </div>

        {visible.length === 0 && (
          <p className="text-center text-gray-500 py-10">
            Tidak ada media yang cocok dengan filter Anda.
          </p>
        )}

        <div ref={sentinelRef} className="h-4" />

        {visible.length < filtered.length && (
          <div className="text-center mt-6">
            <button
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="nb nb-hover nb-press bg-nb-ink text-white px-8 py-3 rounded-xl font-extrabold"
            >
              Muat Lebih Banyak
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
