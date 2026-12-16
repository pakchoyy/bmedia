"use client";

import { useEffect, useState } from "react";
import GameFrame from "./GameFrame";
import { isValidCode, normalizeCode } from "@/lib/soal";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Halaman game statis: parameter ?set= / Mabar Online / ?tutor= dibaca di browser lalu diteruskan ke game. */
export default function GameDariUrl({ title, src, versi, portraitOk, slug, needsKeyboard }:
  { title: string; src: string; versi: string; portraitOk?: boolean; slug: string; needsKeyboard?: boolean }) {
  const [full, setFull] = useState<string | null>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    // Teruskan hanya parameter yang valid ke game (kode set soal, dan data Mabar Online)
    const q = new URLSearchParams();
    const code = normalizeCode(p.get("set") ?? "");
    if (isValidCode(code)) q.set("set", code);
    const room = p.get("room") ?? "", pid = p.get("pid") ?? "", tok = p.get("tok") ?? "";
    if (/^\d{5}$/.test(room) && UUID.test(pid) && /^[0-9a-f]{32}$/i.test(tok)) {
      q.set("room", room);
      q.set("pid", pid);
      q.set("tok", tok);
    }
    if (p.get("tutor") === "1") q.set("tutor", "1");
    // Versi build: memaksa browser memuat file game terbaru setelah setiap deploy
    q.set("v", versi);
    setFull(`${src}?${q.toString()}`);
  }, [src, versi]);

  // Game baru dipasang setelah parameter terbaca, supaya iframe tidak dimuat dua kali
  if (!full) return <div className="min-h-screen bg-nb-cream dark:bg-[#1d1a3d]" aria-busy="true" />;
  return <GameFrame title={title} src={full} portraitOk={portraitOk} slug={slug} needsKeyboard={needsKeyboard} />;
}
