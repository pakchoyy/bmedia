import { neon } from "@neondatabase/serverless";
import { AsyncLocalStorage } from "node:async_hooks";
import { unstable_cache } from "next/cache";

// Normal: query tidak di-cache Next.js (Data Cache bisa menyimpan respons HTTP Neon
// sehingga halaman menampilkan data basi).
const live = neon(process.env.DATABASE_URL!, { fetchOptions: { cache: "no-store" } });
// Untuk halaman publik ISR: boleh di-cache maks. 60 dtk, supaya halaman bisa prerender.
const cached = neon(process.env.DATABASE_URL!, { fetchOptions: { next: { revalidate: 60 } } });
const inCache = new AsyncLocalStorage<boolean>();

type Sql = typeof live;
export const sql = ((strings: TemplateStringsArray, ...values: unknown[]) =>
  (inCache.getStore() ? cached : live)(strings, ...values)) as unknown as Sql;

/** Bacaan data publik yang di-cache (ISR). Dibuang otomatis oleh revalidatePath halaman terkait. */
export function cachedRead<T>(key: string, fn: () => Promise<T>, revalidate = 60) {
  return unstable_cache(() => inCache.run(true, fn), [key], { revalidate });
}
