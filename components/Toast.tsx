"use client";

import { useEffect } from "react";
import Icon from "./Icon";

export interface ToastData { text: string; error?: boolean }

/** Pesan singkat di pojok. Pemilik state mengosongkannya lewat onDone, jadi pesan yang sama bisa muncul lagi. */
export default function Toast({ toast, onDone }: { toast: ToastData | null; onDone: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [toast]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div role="status" className="fixed right-5 bottom-5 z-[9999] max-w-[calc(100vw-2.5rem)]">
      {toast && (
        <div className={`sheet-up ${toast.error ? "bg-danger" : "bg-success"} text-white px-8 py-4 rounded-lg shadow-lg flex items-center gap-4 font-semibold`}>
          <Icon name={toast.error ? "xmark" : "circle-check"} className="text-2xl shrink-0" />
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
