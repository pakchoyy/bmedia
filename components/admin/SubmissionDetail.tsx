"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Media } from "@/types/media";
import {
  approveSubmission,
  deleteMedia,
  rejectSubmission,
} from "@/app/admin/actions";
import { MEDIA_SITE_ORIGIN } from "@/lib/constants";
import { formatDate, formatPlays, normalizeUrl, waNumber } from "@/lib/utils";
import StatusBadge from "./StatusBadge";
import RejectDialog from "./RejectDialog";
import ConfirmDialog from "./ConfirmDialog";
import AdminMediaForm from "./AdminMediaForm";
import MediaThumb from "../MediaThumb";
import Icon from "../Icon";
import Toast, { type ToastData } from "../Toast";

function InfoItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="bg-pagebg rounded-lg px-4 py-3">
      <div className="text-xs text-gray-500 uppercase tracking-wide mb-0.5">
        {label}
      </div>
      <div className={`font-semibold text-ink ${mono ? "break-all" : ""}`}>
        {value || "-"}
      </div>
    </div>
  );
}

export default function SubmissionDetail({ media }: { media: Media }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);

  const reviewLink = normalizeUrl(media.link_url);

  const notify = (text: string, error = false) => setToast({ text, error });

  const waTo = waNumber(media.guru_wa);
  const waText =
    media.status === "approved"
      ? `Halo ${media.guru_name}, karya "${media.title}" sudah tayang di Main-yuk. Terima kasih sudah berbagi!\n\n${MEDIA_SITE_ORIGIN}/media/${media.id}`
      : media.status === "rejected"
        ? `Halo ${media.guru_name}, karya "${media.title}" belum bisa ditayangkan di Main-yuk.\n\nAlasan: ${media.rejection_reason ?? "-"}\n\nSilakan perbaiki lalu kirim ulang ya. Terima kasih!`
        : null;

  const handleApprove = async () => {
    setBusy(true);
    const res = await approveSubmission(media.id);
    setBusy(false);
    if (res.ok) {
      notify("Karya berhasil disetujui dan tampil di website.");
      router.refresh();
    } else notify(res.error, true);
  };

  const handleReject = async (reason: string) => {
    setBusy(true);
    const res = await rejectSubmission(media.id, reason);
    setBusy(false);
    setRejectOpen(false);
    if (res.ok) {
      notify("Karya berhasil ditolak.");
      router.refresh();
    } else notify(res.error, true);
  };

  const handleDelete = async () => {
    setBusy(true);
    const res = await deleteMedia(media.id);
    setBusy(false);
    setDeleteOpen(false);
    if (res.ok) {
      notify("Karya berhasil dihapus.");
      router.push("/admin/submissions");
      router.refresh();
    } else notify(res.error, true);
  };

  return (
    <div>
      <Link
        href="/admin/submissions"
        className="inline-flex items-center gap-2 text-primary text-sm font-semibold mb-4 hover:underline"
      >
        <Icon name="arrow-left" /> Kembali ke Submissions
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="relative w-full h-52 md:h-64">
          <MediaThumb media={media} className="w-full h-full" />
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <StatusBadge status={media.status} />
                <span className="text-sm text-gray-500">
                  Dikirim {formatDate(media.submitted_at)}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight">
                {media.title}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              {media.status === "pending" && (
                <button
                  onClick={handleApprove}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-success text-white text-sm font-semibold hover:bg-green-700 transition-colors disabled:opacity-60"
                >
                  <Icon name="check" /> Approve
                </button>
              )}
              {(media.status === "pending" || media.status === "approved") && (
                <button
                  onClick={() => setRejectOpen(true)}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-danger text-white text-sm font-semibold hover:bg-red-700 transition-colors disabled:opacity-60"
                >
                  <Icon name="xmark" /> Reject
                </button>
              )}
              {waTo && waText && (
                <a
                  href={`https://wa.me/${waTo}?text=${encodeURIComponent(waText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] text-white text-sm font-semibold hover:opacity-90 transition-opacity"
                >
                  <Icon name="whatsapp" /> Kabari via WA
                </a>
              )}
              <button
                onClick={() => setEditing((v) => !v)}
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-light text-white text-sm font-semibold hover:bg-primary transition-colors disabled:opacity-60"
              >
                <Icon name="pen" /> {editing ? "Tutup Edit" : "Edit"}
              </button>
              <button
                onClick={() => setDeleteOpen(true)}
                disabled={busy}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-danger text-danger text-sm font-semibold hover:bg-danger hover:text-white transition-colors disabled:opacity-60"
              >
                <Icon name="trash" /> Hapus
              </button>
            </div>
          </div>

          <p className="text-gray-600 leading-relaxed mb-6">
            {media.description}
          </p>

          {media.rejection_reason && (
            <div className="bg-danger/10 border border-danger/30 rounded-lg px-4 py-3 mb-6">
              <div className="text-sm font-semibold text-danger mb-1">
                Alasan Penolakan
              </div>
              <p className="text-sm text-gray-700">{media.rejection_reason}</p>
            </div>
          )}

          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 mb-6">
            <InfoItem label="Nama Guru" value={media.guru_name} />
            <InfoItem label="Sekolah" value={media.sekolah} />
            <InfoItem label="Nomor WA" value={media.guru_wa} mono />
            <InfoItem label="Mata Pelajaran" value={media.mapel} />
            <InfoItem label="Jenjang" value={media.jenjang} />
            <InfoItem label="Kelas" value={media.kelas} />
            <InfoItem label="Kategori" value={media.category} />
            <InfoItem label="Tool" value={media.tool} />
            <InfoItem label="Plays / Klik" value={formatPlays(media.plays)} />
            <InfoItem label="Link Media" value={media.link_url} mono />
            {media.thumbnail_url && (
              <InfoItem label="Thumbnail" value={media.thumbnail_url} mono />
            )}
          </div>

          {reviewLink ? (
            <a
              href={reviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#e06c0d] transition-colors"
            >
              <Icon name="arrow-up-right-from-square" />
              Buka Link Media untuk Review
              <span className="text-xs opacity-80">(tab baru)</span>
            </a>
          ) : (
            <div className="inline-flex items-center gap-2 bg-danger/10 text-danger px-6 py-3 rounded-lg font-semibold">
              <Icon name="info" />
              Link media tidak valid atau belum diisi.
            </div>
          )}
        </div>
      </div>

      {/* Edit form */}
      {editing && (
        <div className="mt-6">
          <h2 className="text-lg font-bold text-ink mb-3">Edit Metadata</h2>
          <AdminMediaForm
            media={media}
            onCancel={() => setEditing(false)}
            onSaved={() => { notify("Perubahan berhasil disimpan."); setEditing(false); router.refresh(); }}
          />
        </div>
      )}

      {rejectOpen && (
        <RejectDialog title={media.title} onClose={() => setRejectOpen(false)} onConfirm={handleReject} busy={busy} />
      )}
      {deleteOpen && (
        <ConfirmDialog
          title="Hapus Karya"
          message={`Apakah Anda yakin ingin menghapus karya "${media.title}"? Tindakan ini tidak dapat dibatalkan.`}
          confirmLabel="Hapus"
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
          busy={busy}
        />
      )}
      <Toast toast={toast} onDone={() => setToast(null)} />
    </div>
  );
}
