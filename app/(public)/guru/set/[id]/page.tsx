import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { MEDIA_SITE_ORIGIN } from "@/lib/constants";
import { sql } from "@/lib/db";
import { requireGuru } from "@/lib/guru";
import type { QuestionSet } from "@/lib/soal";
import SetEditor from "@/components/guru/SetEditor";
import SharePanel from "@/components/guru/SharePanel";
import CariSoalOpts from "@/components/guru/CariSoalOpts";

export const metadata: Metadata = { title: "Edit Set Soal" };
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditSetPage({ params }: { params: { id: string } }) {
  const guru = await requireGuru();
  if (!UUID.test(params.id)) notFound();
  const rows = await sql`
    SELECT id, title, subject, grade, questions, code, game, plays, updated_at, opts
    FROM question_sets WHERE id = ${params.id} AND teacher_id = ${guru.guruId} LIMIT 1
  `;
  const set = rows[0] as QuestionSet | undefined;
  if (!set) notFound();
  const joinUrl = `${MEDIA_SITE_ORIGIN}/main/${set.code}`;
  const qr = await QRCode.toDataURL(joinUrl, { margin: 1, width: 480, color: { dark: "#1e293b", light: "#ffffff" } });

  return (
    <div className="container mx-auto max-w-[1100px] px-4 py-6">
      <Link href="/guru" className="text-sm text-gray-500 hover:text-nb-orange">&larr; Set Soal Saya</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px] mt-3">
        <SetEditor set={set} />
        <div className="space-y-4">
          {set.game === "cari-soal" && <CariSoalOpts id={set.id} opts={(set as unknown as { opts?: Record<string, number> }).opts || {}} n={set.questions.length} />}
          <SharePanel id={set.id} code={set.code} game={set.game} joinUrl={joinUrl} qr={qr} />
        </div>
      </div>
    </div>
  );
}
