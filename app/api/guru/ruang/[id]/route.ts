import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentGuru } from "@/lib/guru";
import { settleRoom, UUID } from "@/lib/ruang";

export const dynamic = "force-dynamic";

interface Baris { id: string; code: string; status: string; habis: boolean; duration_s: number; quiz_every: number; t: string; s: string | null; e: string | null; players: unknown[] }

// Guru memantau ruangnya (lobi, skor langsung, hasil)
export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const guru = await getCurrentGuru();
  if (!guru) return NextResponse.json({ error: "Silakan masuk." }, { status: 401 });
  if (!UUID.test(params.id)) return NextResponse.json({ error: "Tidak ditemukan." }, { status: 404 });

  const rows = (await sql`
    SELECT r.id, r.code, r.status, (r.status = 'playing' AND now() > r.ends_at + interval '8 seconds') AS habis,
      r.duration_s, r.quiz_every,
      (extract(epoch from now()) * 1000)::bigint AS t,
      (extract(epoch from r.starts_at) * 1000)::bigint AS s,
      (extract(epoch from r.ends_at) * 1000)::bigint AS e,
      (SELECT COALESCE(json_agg(json_build_object('id', p.id, 'name', p.name, 'score', p.score, 'caught', p.caught,
          'quiz_right', p.quiz_right, 'quiz_wrong', p.quiz_wrong, 'finished', p.finished) ORDER BY p.score DESC, p.joined_at), '[]'::json)
        FROM room_players p WHERE p.room_id = r.id) AS players
    FROM rooms r WHERE r.id = ${params.id} AND r.teacher_id = ${guru.guruId}
  `) as Baris[];
  const r = rows[0];
  if (!r) return NextResponse.json({ error: "Tidak ditemukan." }, { status: 404 });
  if (r.habis) await settleRoom(r.id);

  return NextResponse.json({
    code: r.code,
    status: r.habis ? "finished" : r.status,
    duration: r.duration_s,
    quizEvery: r.quiz_every,
    serverNow: Number(r.t),
    startsAt: r.s ? Number(r.s) : null,
    endsAt: r.e ? Number(r.e) : null,
    players: r.players,
  }, { headers: { "Cache-Control": "no-store" } });
}
