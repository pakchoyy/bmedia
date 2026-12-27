"use client";

import { useEffect, useRef } from "react";

interface DialogProps {
  label: string;
  onClose: () => void;
  /** Sedang memproses: Esc dan ketuk latar diabaikan. */
  locked?: boolean;
  className?: string;
  children: React.ReactNode;
}

/** <dialog> bawaan browser: Esc, fokus, dan latar sudah tersedia. Tampilkan dengan me-render-nya. */
export default function Dialog({ label, onClose, locked = false, className = "", children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const mulaiDiLatar = useRef(false); // menyeret pilihan teks keluar kotak bukan berarti menutup

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => { e.preventDefault(); if (!locked) onClose(); }}
      onPointerDown={(e) => { mulaiDiLatar.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && mulaiDiLatar.current && !locked) onClose(); }}
      className={`m-auto p-0 text-left backdrop:bg-nb-ink/55 ${className}`}
    >
      {children}
    </dialog>
  );
}

/** Tampilan panel publik: bottom sheet di HP, kotak di tengah pada layar lebar. */
export const SHEET = "w-full max-w-full max-sm:mb-0 max-h-[88vh] overflow-y-auto bg-white dark:bg-slate-900 text-ink dark:text-slate-200 border-[3px] border-nb-ink rounded-t-3xl sm:rounded-3xl shadow-[6px_6px_0_#1b1a3a] sheet-up";
