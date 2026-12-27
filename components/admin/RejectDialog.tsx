"use client";

import { useState } from "react";
import Dialog from "../Dialog";
import Icon from "../Icon";

interface RejectDialogProps {
  title: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  busy: boolean;
}

export default function RejectDialog({ title, onClose, onConfirm, busy }: RejectDialogProps) {
  const [reason, setReason] = useState("");

  return (
    <Dialog label="Tolak karya" onClose={onClose} locked={busy} className="bg-white rounded-2xl shadow-lg w-[calc(100%-2rem)] max-w-md">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-ink">Tolak Karya</h3>
          <button onClick={onClose} disabled={busy} aria-label="Tutup" className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500">
            <Icon name="xmark" />
          </button>
        </div>
        <p className="text-sm text-gray-600 mb-3">
          <span className="font-semibold text-ink">{title}</span> akan ditolak.
          Berikan alasan penolakan agar guru bisa memperbaiki karyanya.
        </p>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Alasan penolakan (wajib diisi)..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-ink outline-none focus:border-primary-light focus:ring-2 focus:ring-primary-light/20 min-h-[100px] resize-y"
        />
        <div className="flex justify-end gap-3 mt-5">
          <button onClick={onClose} disabled={busy} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-60">
            Batal
          </button>
          <button onClick={() => onConfirm(reason)} disabled={busy || !reason.trim()} className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-danger text-white hover:bg-red-700 transition-colors disabled:opacity-60">
            {busy ? "Menolak..." : "Tolak Karya"}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
