import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { isRoomCode, normalizeRoomCode, settleRoom, UUID } from "@/lib/ruang";

export const dynamic = "force-dynamic";

const clamp = (v: unknown, max: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.max(0, Math.min(max, n)) : 0;
};

interface Baris { room_id: string; status: string; habis: boolean; dikenal: boolean; id: string | null; name: string; score: number; caught: number; rank: number; total: number }

// Murid mengirim skor sementara/akhir. Balasan: peringkat sendiri + 5 teratas.
export async function POST(req: Request, { params }: { params: { code: string } }) {
  const code = normalizeRoomCode(params.code);
  if (!isRoomCode(code)) return NextResponse.json({ error: "Kode tidak valid." }, { status: 400 });
  const b = await req.json().catch(() => ({}));
  const pid = String(b.pid || ""), tok = String(b.tok || "");
  if (!UUID.test(pid) || !tok) return NextResponse.json({ error: "Tidak sah." }, { status: 401 });
  const final = b.final === true;

  // Satu kali ke database: cek ruang + token, simpan skor, hitung peringkat.
  // Skor diterima selama bermain (+6 dtk); kiriman yang terlalu rapat diabaikan kecuali skor akhir.
  // Papan membaca data sebelum UPDATE, jadi skor sendiri diambil dari hasil UPDATE (baru).
  const rows = (await sql`
    WITH r AS (
      SELECT id, status, ends_at FROM rooms
      WHERE code = ${code} AND created_at > now() - interval '12 hours' LIMIT 1
    ), saya AS (
      SELECT p.id FROM room_players p JOIN r ON p.room_id = r.id WHERE p.id = ${pid} AND p.token = ${tok}
    ), baru AS (
      UPDATE room_players p SET
        score = GREATEST(p.score, ${clamp(b.score, 20000)}),
        caught = GREATEST(p.caught, ${clamp(b.caught, 500)}),
        quiz_right = GREATEST(p.quiz_right, ${clamp(b.quizRight, 300)}),
        quiz_wrong = GREATEST(p.quiz_wrong, ${clamp(b.quizWrong, 300)}),
        finished = p.finished OR ${final}::boolean,
        updated_at = now()
      FROM r, saya
      WHERE p.id = saya.id AND r.status = 'playing' AND now() <= r.ends_at + interval '6 seconds'
        AND (${final}::boolean OR p.updated_at < now() - interval '600 milliseconds')
      RETURNING p.id, p.score, p.caught
    ), papan AS (
      SELECT p.id, p.name, p.joined_at, COALESCE(baru.score, p.score) AS score, COALESCE(baru.caught, p.caught) AS caught
      FROM room_players p JOIN r ON p.room_id = r.id LEFT JOIN baru ON baru.id = p.id
    ), urut AS (
      SELECT papan.*, (row_number() OVER (ORDER BY score DESC, joined_at))::int AS rank, (count(*) OVER ())::int AS total FROM papan
    )
    SELECT r.id AS room_id, r.status, (r.status = 'playing' AND now() > r.ends_at + interval '8 seconds') AS habis,
      EXISTS (SELECT 1 FROM saya) AS dikenal, u.id, u.name, u.score, u.caught, u.rank, u.total
    FROM r LEFT JOIN urut u ON u.rank <= 5 OR u.id = ${pid}
    ORDER BY u.rank
  `) as Baris[];

  if (!rows.length) return NextResponse.json({ error: "Ruang tidak ditemukan." }, { status: 404 });
  const me = rows.find((p) => p.id === pid.toLowerCase());
  // Token harus cocok; jika tidak, jangan bocorkan peringkat
  if (!rows[0].dikenal || !me) return NextResponse.json({ error: "Pemain tidak dikenali." }, { status: 401 });
  if (rows[0].habis) await settleRoom(rows[0].room_id);

  return NextResponse.json({
    ok: true,
    status: rows[0].habis ? "finished" : rows[0].status,
    rank: me.rank,
    total: me.total,
    score: me.score,
    top: rows.filter((p) => p.rank <= 5).map((p) => ({ name: p.name, score: p.score, caught: p.caught, me: p === me })),
  }, { headers: { "Cache-Control": "no-store" } });
}
