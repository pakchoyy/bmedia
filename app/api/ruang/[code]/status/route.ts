import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isRoomCode, normalizeRoomCode, settleRoom, UUID } from "@/lib/ruang";

export const dynamic = "force-dynamic";

interface Baris { id: string; status: string; habis: boolean; duration_s: number; quiz_every: number; t: string; s: string | null; e: string | null; n: number; me: string | null }

// Murid memeriksa status ruang (lobi / mulai / selesai). Balasan memuat waktu server untuk sinkronisasi.
export async function GET(req: Request, { params }: { params: { code: string } }) {
  const code = normalizeRoomCode(params.code);
  if (!isRoomCode(code)) return NextResponse.json({ error: "Kode tidak valid." }, { status: 400 });
  const q = new URL(req.url).searchParams;
  const pid = UUID.test(q.get("pid") || "") ? q.get("pid") : null;
  const tok = q.get("tok") || "";

  const rows = (await sql`
    SELECT r.id, r.status, (r.status = 'playing' AND now() > r.ends_at + interval '8 seconds') AS habis,
      r.duration_s, r.quiz_every,
      (extract(epoch from now()) * 1000)::bigint AS t,
      (extract(epoch from r.starts_at) * 1000)::bigint AS s,
      (extract(epoch from r.ends_at) * 1000)::bigint AS e,
      (SELECT count(*)::int FROM room_players WHERE room_id = r.id) AS n,
      (SELECT name FROM room_players WHERE room_id = r.id AND id = ${pid}::uuid AND token = ${tok}) AS me
    FROM rooms r WHERE r.code = ${code} AND r.created_at > now() - interval '12 hours' LIMIT 1
  `) as Baris[];
  const r = rows[0];
  if (!r) return NextResponse.json({ error: "Ruang tidak ditemukan atau sudah ditutup." }, { status: 404 });
  if (r.habis) await settleRoom(r.id);

  return NextResponse.json({
    status: r.habis ? "finished" : r.status,
    duration: r.duration_s,
    quizEvery: r.quiz_every,
    players: r.n,
    serverNow: Number(r.t),
    startsAt: r.s ? Number(r.s) : null,
    endsAt: r.e ? Number(r.e) : null,
    me: r.me,
  }, { headers: { "Cache-Control": "no-store" } });
}
