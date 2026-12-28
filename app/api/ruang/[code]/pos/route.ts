import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentGuru } from "@/lib/guru";
import { isRoomCode, normalizeRoomCode, UUID } from "@/lib/ruang";

export const dynamic = "force-dynamic";

const num = (v: unknown, lim: number) => { const n = Number(v); return Number.isFinite(n) ? Math.max(-lim, Math.min(lim, n)) : 0; };

// Cari Soal Yuk: murid mengirim posisinya, menerima posisi murid lain di ruang yang sama.
export async function POST(req: Request, { params }: { params: { code: string } }) {
  const code = normalizeRoomCode(params.code);
  if (!isRoomCode(code)) return NextResponse.json({ error: "Kode tidak valid." }, { status: 400 });
  const b = await req.json().catch(() => ({}));
  const pid = String(b.pid || ""), tok = String(b.tok || "");
  if (!UUID.test(pid) || !tok) return NextResponse.json({ error: "Tidak sah." }, { status: 401 });
  const pos = { x: num(b.x, 100), z: num(b.z, 100), r: num(b.r, 10), f: Math.max(0, Math.min(50, Math.round(num(b.f, 50)))), vx: num(b.vx, 8), vz: num(b.vz, 8), t: Date.now() };
  // Satu kali ke database (cek ruang + token, simpan posisi, ambil posisi teman) supaya hemat CPU
  const res = (await sql`
    WITH me AS (
      UPDATE room_players p SET pos = ${JSON.stringify(pos)}::jsonb FROM rooms r
      WHERE r.code = ${code} AND r.created_at > now() - interval '12 hours'
        AND p.room_id = r.id AND p.id = ${pid} AND p.token = ${tok}
      RETURNING p.id AS mid, p.room_id
    )
    SELECT o.id, o.name, o.pos FROM me
    LEFT JOIN room_players o ON o.room_id = me.room_id AND o.id <> me.mid AND o.pos IS NOT NULL
      AND (o.pos->>'t')::bigint > ${Date.now() - 15000}
    ORDER BY o.name LIMIT 60
  `) as { id: string | null; name: string; pos: { x: number; z: number; r: number; f: number; vx?: number; vz?: number; t: number } }[];
  if (!res.length) return NextResponse.json({ error: "Pemain tidak dikenali." }, { status: 401 });
  const rows = res.filter((p) => p.id);
  return NextResponse.json(
    { players: rows.map((p) => ({ id: p.id, name: p.name, x: p.pos.x, z: p.pos.z, r: p.pos.r, f: p.pos.f, vx: p.pos.vx, vz: p.pos.vz, t: p.pos.t })) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// Guru pemilik ruang: posisi semua murid (peta mini)
export async function GET(_req: Request, { params }: { params: { code: string } }) {
  const guru = await getCurrentGuru();
  if (!guru) return NextResponse.json({ error: "Silakan masuk." }, { status: 401 });
  const rows = (await sql`
    SELECT p.name, p.pos FROM room_players p JOIN rooms r ON r.id = p.room_id
    WHERE r.code = ${normalizeRoomCode(params.code)} AND r.teacher_id = ${guru.guruId} AND p.pos IS NOT NULL
  `) as { name: string; pos: { x: number; z: number; f: number } }[];
  return NextResponse.json({ players: rows.map((p) => ({ name: p.name, x: p.pos.x, z: p.pos.z, f: p.pos.f })) }, { headers: { "Cache-Control": "no-store" } });
}
