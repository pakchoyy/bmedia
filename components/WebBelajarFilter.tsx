"use client";

import { useEffect, useState } from "react";
import WebLuarCard from "./WebLuarCard";
import type { WebLuar } from "@/lib/links";

/** Filter kategori Web Belajar di browser, supaya halamannya bisa statis (ISR). Alamat tetap ?k=Kategori. */
export default function WebBelajarFilter({ all, kats }: { all: WebLuar[]; kats: string[] }) {
  const [aktif, setAktif] = useState("");

  useEffect(() => {
    const baca = () => {
      const k = new URLSearchParams(window.location.search).get("k") ?? "";
      setAktif(kats.includes(k) ? k : "");
    };
    baca();
    window.addEventListener("popstate", baca);
    return () => window.removeEventListener("popstate", baca);
  }, [kats]);

  const pilih = (k: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setAktif(k);
    window.history.pushState(null, "", k ? `/web-belajar?k=${encodeURIComponent(k)}` : "/web-belajar");
  };

  const links = aktif ? all.filter((w) => w.kategori === aktif) : all;
  const groups = aktif ? [aktif] : kats;

  const chip = (label: string, k: string, n: number) => (
    <a key={label} href={k ? `/web-belajar?k=${encodeURIComponent(k)}` : "/web-belajar"} onClick={pilih(k)} aria-current={aktif === k ? "page" : undefined}
      className={`nb-sm nb-press rounded-full px-3.5 py-1.5 text-sm font-extrabold ${aktif === k ? "bg-nb-yellow text-nb-ink" : "bg-white dark:bg-slate-900 text-nb-ink dark:text-white"}`}>
      {label} <span className="opacity-60">{n}</span>
    </a>
  );

  return (
    <>
      <nav aria-label="Kategori" className="flex flex-wrap gap-2 justify-center">
        {chip("Semua", "", all.length)}
        {kats.map((k) => chip(k, k, all.filter((w) => w.kategori === k).length))}
      </nav>
      {groups.map((g) => {
        const items = links.filter((w) => w.kategori === g);
        if (!items.length) return null;
        return (
          <section key={g} className="mt-8" aria-labelledby={`k-${g}`}>
            <h2 id={`k-${g}`} className="font-display font-bold text-2xl text-nb-ink dark:text-white mb-4">{g}</h2>
            <ul className="grid gap-3 sm:gap-5 grid-cols-2 lg:grid-cols-3">
              {items.map((w, i) => <li key={w.id}><WebLuarCard w={w} i={i} /></li>)}
            </ul>
          </section>
        );
      })}
    </>
  );
}
