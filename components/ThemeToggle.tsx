"use client";

import Icon from "./Icon";

// Kelas "dark" di <html> adalah satu-satunya sumber; ikon mengikuti lewat CSS.
function toggle() {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.setItem("bgy-theme", dark ? "dark" : "light");
  } catch {
    /* penyimpanan dimatikan: tema tetap berganti untuk halaman ini */
  }
}

export default function ThemeToggle() {
  return (
    <button
      onClick={toggle}
      aria-label="Ganti mode terang/gelap"
      className="nb-sm nb-press w-11 h-11 flex items-center justify-center rounded-lg text-nb-ink dark:text-white bg-white dark:bg-slate-800"
    >
      <Icon name="moon" className="text-lg dark:hidden" />
      <Icon name="sun" className="text-lg hidden dark:block" />
    </button>
  );
}
