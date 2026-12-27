"use client";

import Dialog from "../Dialog";
import Icon from "../Icon";

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => void;
  busy: boolean;
}

export default function ConfirmDialog({ title, message, confirmLabel, onClose, onConfirm, busy }: ConfirmDialogProps) {
  return (
    <Dialog label={title} onClose={onClose} locked={busy} className="bg-white rounded-2xl shadow-lg w-[calc(100%-2rem)] max-w-md">
      <div className="p-6">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-danger/10 text-danger mx-auto mb-4">
          <Icon name="trash" className="text-xl" />
        </div>
        <h3 className="text-lg font-bold text-ink text-center mb-2">{title}</h3>
        <p className="text-sm text-gray-600 text-center mb-5">{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} disabled={busy} className="px-5 py-2.5 rounded-lg text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-60">
            Batal
          </button>
          <button onClick={onConfirm} disabled={busy} className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-danger text-white hover:bg-red-700 transition-colors disabled:opacity-60">
            {busy ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
