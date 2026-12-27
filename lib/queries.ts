import type { PublicMedia } from "@/types/media";
import { sql } from "./db";

// Halaman publik mengirim baris ini ke browser: sebut kolomnya satu per satu, jangan SELECT * (ada nomor WA guru).

export async function getApprovedMedia(): Promise<PublicMedia[]> {
  try {
    const rows = await sql`
      SELECT id, title, mapel, jenjang, kelas, category, tool, link_url, thumbnail_url, thumbnail_position,
        thumbnail_pos_y, thumbnail_zoom, description, guru_name, sekolah, plays, submitted_at, featured
      FROM media WHERE status = 'approved'
      ORDER BY submitted_at DESC
    `;
    return rows as PublicMedia[];
  } catch (e) {
    console.error("getApprovedMedia error:", e);
    return [];
  }
}

export async function getMediaById(id: string): Promise<PublicMedia | null> {
  // Alamat ngawur (bot, tautan rusak) langsung 404 tanpa membangunkan database
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  try {
    const rows = await sql`
      SELECT id, title, mapel, jenjang, kelas, category, tool, link_url, thumbnail_url, thumbnail_position,
        thumbnail_pos_y, thumbnail_zoom, description, guru_name, sekolah, plays, submitted_at, featured
      FROM media WHERE id = ${id} AND status = 'approved'
      LIMIT 1
    `;
    return (rows[0] as PublicMedia) ?? null;
  } catch (e) {
    console.error("getMediaById error:", e);
    return null;
  }
}

export interface SiteStats {
  totalMedia: number;
  totalTeachers: number;
  totalPlays: number;
}

export async function getSiteStats(): Promise<SiteStats> {
  try {
    const rows = await sql`
      SELECT guru_name, plays FROM media WHERE status = 'approved'
    `;
    const teachers = new Set(rows.map((m) => m.guru_name));
    const totalPlays = rows.reduce((acc, m) => acc + (m.plays || 0), 0);
    return { totalMedia: rows.length, totalTeachers: teachers.size, totalPlays };
  } catch (e) {
    console.error("getSiteStats error:", e);
    return { totalMedia: 0, totalTeachers: 0, totalPlays: 0 };
  }
}

export interface Kontributor {
  name: string;
  sekolah: string | null;
  karya: number;
  dibuka: number;
}

/** Daftar guru kontributor (dikelompokkan per nama, tanpa membedakan huruf besar/kecil) */
export async function getKontributor(): Promise<Kontributor[]> {
  try {
    const rows = await sql`
      SELECT max(guru_name) AS name,
             max(NULLIF(NULLIF(trim(sekolah), '-'), '')) AS sekolah,
             count(*)::int AS karya,
             coalesce(sum(plays), 0)::int AS dibuka
      FROM media WHERE status = 'approved' AND trim(guru_name) <> ''
      GROUP BY lower(trim(guru_name))
      ORDER BY karya DESC, dibuka DESC, name ASC
    `;
    return rows as Kontributor[];
  } catch (e) {
    console.error("getKontributor error:", e);
    return [];
  }
}

/** Karya kontributor untuk beranda: Pilihan dulu, lalu yang terbaru */
export async function getHomeKarya(limit = 8): Promise<PublicMedia[]> {
  try {
    const rows = await sql`
      SELECT id, title, mapel, jenjang, kelas, category, tool, link_url, thumbnail_url, thumbnail_position,
        thumbnail_pos_y, thumbnail_zoom, description, guru_name, sekolah, plays, submitted_at, featured
      FROM media WHERE status = 'approved'
      ORDER BY featured DESC, submitted_at DESC LIMIT ${limit}
    `;
    return rows as PublicMedia[];
  } catch (e) {
    console.error("getHomeKarya error:", e);
    return [];
  }
}

export interface Ulasan { id: string; nama: string; peran: string; pesan: string; rating: number }

/** Ulasan pengguna yang sudah disetujui admin untuk tampil di beranda */
export async function getUlasan(limit = 20): Promise<Ulasan[]> {
  try {
    return (await sql`SELECT id, nama, peran, pesan, rating FROM usulan WHERE jenis = 'Ulasan' AND tampil = true ORDER BY created_at DESC LIMIT ${limit}`) as Ulasan[];
  } catch (e) {
    console.error("getUlasan error:", e);
    return [];
  }
}

/** Jumlah dimainkan tiap Karya Admin: { slug: plays } */
export async function getGamePlays(): Promise<Record<string, number>> {
  try {
    const rows = (await sql`SELECT slug, plays FROM game_plays`) as { slug: string; plays: number }[];
    return Object.fromEntries(rows.map((r) => [r.slug, Number(r.plays)]));
  } catch (e) {
    console.error("getGamePlays error:", e);
    return {};
  }
}
