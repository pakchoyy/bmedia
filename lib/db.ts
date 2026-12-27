import { neon } from "@neondatabase/serverless";
import { AsyncLocalStorage } from "node:async_hooks";
import { unstable_cache } from "next/cache";

// Normal: query tidak di-cache Next.js (Data Cache bisa menyimpan respons HTTP Neon
// sehingga halaman menampilkan data basi).
const live = neon(process.env.DATABASE_URL!, { fetchOptions: { cache: "no-store" } });
// Untuk halaman publik ISR: di-cache 1 jam supaya Neon bisa tidur; admin membuangnya lewat revalidatePath.
const cached = neon(process.env.DATABASE_URL!, { fetchOptions: { next: { revalidate: 3600 } } });
const inCache = new AsyncLocalStorage<{ gagal: boolean }>();

type Sql = typeof live;
export const sql = ((strings: TemplateStringsArray, ...values: unknown[]) =>
{
  const baca = inCache.getStore();
  if (!baca) return live(strings, ...values);
  return Promise.resolve(cached(strings, ...values)).catch((e) => { baca.gagal = true; throw e; });
}) as unknown as Sql;

// Tiap deploy memakai kunci cache baru, supaya build tidak memakai data lama dari cache build sebelumnya.
const VERSI = process.env.VERCEL_DEPLOYMENT_ID || process.env.VERCEL_GIT_COMMIT_SHA || "lokal";

/** Bacaan data publik yang di-cache (ISR). Dibuang otomatis oleh revalidatePath halaman terkait. */
export function cachedRead<T>(key: string, fn: () => Promise<T>, revalidate = 3600) {
  return unstable_cache(async () => {
    const baca = { gagal: false };
    const hasil = await inCache.run(baca, fn);
    // Query di lib/queries menelan galat jadi daftar kosong. Jangan simpan itu 1 jam: lempar, ISR tetap menampilkan halaman lama.
    if (baca.gagal && process.env.NEXT_PHASE !== "phase-production-build") throw new Error("Database gagal dibaca: " + key);
    return hasil;
  }, [key, VERSI], { revalidate });
}
