export interface GameInfo {
  slug: string;
  title: string;
  /** Nama yang tampil di pilihan (editor guru, tombol coba). Default = title */
  label?: string;
  /** Jika diisi, ini adalah mode/varian dari game induk dan tidak tampil sebagai kartu sendiri */
  parent?: string;
  src: string; // file game statis di /public
  tagline: string;
  preview: string;
  modes: string[];
  /** Boleh dimainkan tegak di HP (tanpa paksa landscape) */
  portraitOk?: boolean;
  /** Game tidak memakai set soal guru (tidak muncul di editor soal) */
  noSet?: boolean;
  /** Perangkat yang dibutuhkan: game ketik perlu keyboard (laptop/komputer) */
  perlu?: "keyboard";
  /** Bawaan badge & halaman info (bisa diubah admin di Tampilan & Cover) */
  mapel: string;
  fase: string;
  caraMain: string[];
  /** Cara main yang didukung: sendiri, layar kelas (IFP), Mabar online */
  cara: Cara[];
}

export type Cara = "sendiri" | "ifp" | "online";
export const CARA_LABEL: Record<Cara, { icon: string; label: string }> = {
  sendiri: { icon: "🙋", label: "Main sendiri" },
  ifp: { icon: "🖥️", label: "Layar IFP 1–4" },
  online: { icon: "🌐", label: "Mabar online" },
};

/** Game yang bisa memakai set soal guru */
export const SET_GAMES_FILTER = (g: { noSet?: boolean }) => !g.noSet;

export const GAMES: GameInfo[] = [
  {
    slug: "bianglala-ceria",
    title: "Bianglala Ceria",
    src: "/games/bianglala-ceria/index.html",
    tagline: "Jadi operator bianglala di pasar malam! Bagi anak ke dalam kabin dan selesaikan 20 misi pembagian.",
    preview: "/bianglala-ceria.webp",
    modes: ["Bagi rata", "Muat berapa?", "Bersisa", "Putaran"],
    portraitOk: true,
    noSet: true,
    mapel: "Matematika · Pembagian",
    fase: "SD Fase A–B (Kelas 2–4)",
    caraMain: [
      "Baca misi dan pilih jawabanmu.",
      "Seret anak ke kabin atau tekan Naikkan 1 grup. Ketuk kabin untuk menurunkan satu anak.",
      "Tekan PUTAR dan lihat cara menghitungnya. Kumpulkan hingga 60 bintang!",
    ],
    cara: ["sendiri"],
  },
  {
    slug: "kupu-kupu",
    title: "Tangkap Kupu",
    src: "/games/kupu-kupu/index.html",
    tagline: "Tangkap kupu-kupu di taman. Tiap beberapa tangkapan, jawab soal untuk poin ekstra!",
    preview: "/games/kupu-kupu/cover.webp",
    modes: ["Belajar Metamorfosis", "Misi Sendiri", "Kerja Sama 2 Pemain"],
    mapel: "Semua mapel",
    fase: "SD (Fase A–C)",
    caraMain: ["Pilih Belajar untuk mengenal metamorfosis kupu-kupu.", "Main Sendiri: ikuti misi, misalnya tangkap 2 kupu biru atau temukan ulat.", "Kerja Sama: dua pemain menyelesaikan misi bersama dengan skor tim."],
    cara: ["sendiri", "ifp", "online"],
  },
  {
    slug: "kupu-bersama",
    title: "Tangkap Kupu",
    label: "Tangkap Kupu · Layar Bersama (IFP)",
    parent: "kupu-kupu",
    src: "/games/kupu-bersama/index.html",
    tagline: "Layar dibagi per pemain. Jawab soal dengan benar untuk menangkap kupu, siapa paling dulu memenuhi toplesnya menang!",
    preview: "/games/kupu-bersama/preview.webp",
    modes: ["2–4 Pemain", "Satu Layar", "Cocok untuk IFP"],
    mapel: "Semua mapel",
    fase: "SD (Fase A–C)",
    caraMain: ["Pilih 2–4 pemain dan target kupu.", "Setiap pemain menjawab soal di kolomnya sendiri.", "Jawaban benar menangkap satu kupu; yang pertama memenuhi toples menang."],
    cara: ["ifp"],
  },
  {
    slug: "gowes",
    title: "Gowes ke Sekolah",
    src: "/games/gowes/index.html",
    tagline: "Balap sepeda ke sekolah! Jawab soal matematika dengan benar untuk mengayuh. 1 lawan robot atau 2–4 pemain satu layar.",
    preview: "/games/gowes/cover.webp",
    modes: ["Matematika Otomatis", "Soal Guru", "1 vs Robot", "2–4 Pemain (IFP)"],
    mapel: "Matematika",
    fase: "SD–SMP",
    caraMain: ["Pilih jumlah pemain (1 lawan robot atau 2–4 orang).", "Pilih jenis soal (20 jenis, dari tambah sampai FPB/KPK) dan tingkat kesulitan.", "Jawab benar untuk mengayuh; yang pertama sampai sekolah menang."],
    cara: ["sendiri", "ifp", "online"],
  },
  {
    slug: "balon",
    title: "Balon Pecah",
    src: "/games/balon/index.html",
    tagline: "Balon jawaban terbang ke atas. Pecahkan yang benar sebelum lepas! Soal matematika otomatis atau soal guru, 1–4 pemain di IFP.",
    preview: "/games/balon/cover.webp",
    modes: ["Soal Guru", "Matematika Otomatis", "1–4 Pemain (IFP)"],
    mapel: "Matematika",
    fase: "SD–SMP",
    caraMain: ["Pilih jumlah pemain dan jenis soal.", "Balon berisi jawaban terbang ke atas; ketuk balon yang benar.", "Pecahkan target balon paling dulu untuk menang."],
    cara: ["sendiri", "ifp"],
  },
  {
    slug: "tebak-emoji",
    title: "Tebak Emoji",
    src: "/games/tebak-emoji/index.html",
    tagline: "🏠 + 🤒 = ? Tebak kata dari gabungan emoji. Main sendiri atau 2 tim bergantian di layar kelas.",
    preview: "/games/tebak-emoji/cover.webp",
    modes: ["2 Tim Bergantian", "Kuis Kelas", "50+ Teka-teki"],
    portraitOk: true,
    noSet: true,
    mapel: "Bahasa Indonesia",
    fase: "SD",
    caraMain: ["Lihat gabungan emoji di layar.", "Pilih kata yang paling cocok dari 4 pilihan.", "Main sendiri atau 2 tim bergantian; tim dengan skor tertinggi menang."],
    cara: ["sendiri", "ifp"],
  },
  {
    slug: "susun-kata",
    title: "Susun Kata",
    src: "/games/susun-kata/index.html",
    tagline: "Ini apa? Lihat gambarnya, lalu seret huruf jadi kata. Benda di kelas, rumah, hewan, buah, dan lainnya.",
    preview: "/games/susun-kata/cover.webp",
    modes: ["7 Kategori Gambar", "Seret Huruf", "Soal Guru"],
    portraitOk: true,
    mapel: "Bahasa Indonesia",
    fase: "SD Kelas 1–3",
    caraMain: ["Lihat gambarnya: ini apa?", "Seret huruf ke kotak, atau ketuk hurufnya.", "Buntu? Tekan Bantuan."],
    cara: ["sendiri"],
  },
  {
    slug: "capit-boneka",
    title: "Capit Boneka",
    src: "/games/capit-boneka/index.html",
    tagline: "Mesin capit pasar malam! Geser capit, bidik boneka yang membawa jawaban, lalu angkat ke lubang hadiah. Kumpulkan 18 boneka.",
    preview: "/games/capit-boneka/cover.webp",
    modes: ["Misi Matematika", "Bermain Bebas", "Album 18 Boneka"],
    portraitOk: true,
    noSet: true,
    mapel: "Matematika",
    fase: "SD Kelas 1–6",
    caraMain: ["Tahan tuas ke kiri atau kanan sampai cahaya capit tepat di atas boneka.", "Tekan CAPIT untuk mengambil boneka yang membawa jawaban.", "Belum tepat? Baca caranya, lalu coba lagi."],
    cara: ["sendiri"],
  },
  {
    slug: "sepeda-kampung",
    title: "Sepeda Keliling Kampung",
    src: "/games/sepeda-kampung/index.html",
    tagline: "Kayuh sepedamu keliling kampung! Ambil pesanan di warung, hitung barang dan uangnya, lalu antar ke rumah warga. Kumpulkan upah untuk menghias sepeda.",
    preview: "/games/sepeda-kampung/cover.webp",
    modes: ["9 Misi Antar Pesanan", "Tantangan Waktu", "Hias Sepeda"],
    portraitOk: true,
    noSet: true,
    mapel: "Matematika",
    fase: "SD Kelas 1–6",
    caraMain: ["Tahan KAYUH untuk maju dan REM untuk berhenti. Bunyikan BEL supaya ayam menepi.", "Berhenti di warung, lalu ambil barang sesuai catatan pesanan.", "Antar ke rumah warga. Salah hitung? Baca petunjuknya, lalu perbaiki."],
    cara: ["sendiri"],
  },
  {
    slug: "selamatkan-desa",
    title: "Misi Selamatkan Desa",
    src: "/games/selamatkan-desa/index.html",
    tagline: "Hujan membawa sampah ke sungai desa. Seret sampah ke tempat Organik atau Anorganik. Ada mode Belajar, Battle, dan Kerja Sama.",
    preview: "/games/selamatkan-desa/cover.webp",
    modes: ["Seret & Pilah", "Battle 2–4 Pemain", "Kerja Sama · Belajar"],
    noSet: true,
    mapel: "IPAS · Lingkungan",
    fase: "SD Fase B (Kelas 3–4)",
    caraMain: ["Sentuh sampah yang hanyut di sungai.", "Seret ke tempat sampah Organik atau Anorganik.", "Bingung? Buka Belajar atau tekan tombol Bantuan."],
    cara: ["sendiri", "ifp"],
  },
  {
    slug: "cari-soal",
    title: "Cari Soal Yuk",
    src: "/games/cari-soal/index.html",
    tagline: "Kertas soal tersebar di sekolah 3D: di pohon, dinding, mading, dan bangku. Murid menjelajah bareng, menemukan, lalu menjawab.",
    preview: "/games/cari-soal/cover.webp",
    modes: ["Jelajah Sekolah 3D", "Mabar Bareng", "Soal Guru per Kertas"],
    portraitOk: true,
    mapel: "Semua mapel",
    fase: "SD–SMP",
    caraMain: ["Guru membuat soal; tiap soal jadi satu kertas di sekolah.", "Murid berjalan mencari kertas di pohon, dinding, mading, dan bangku.", "Jawab di game, atau catat di kertas lalu dikoreksi guru."],
    cara: ["sendiri", "ifp", "online"],
  },
  {
    slug: "misi-sekolah-hijau",
    title: "Misi Sekolah Hijau",
    src: "https://misisekolahhijau.vercel.app/",
    tagline: "Bantu Bimo dan Siti menjaga sekolah tetap bersih dan hijau. Pilah sampah dan rawat tanaman.",
    preview: "/games/misi-sekolah-hijau/cover.webp",
    modes: ["Peduli Lingkungan", "Cerita Bergambar", "Musik"],
    noSet: true,
    mapel: "IPAS · Lingkungan",
    fase: "SD",
    caraMain: ["Tekan Mulai Bermain.", "Ikuti misi Bimo dan Siti di sekolah.", "Selesaikan semua misi agar sekolah hijau."],
    cara: ["sendiri", "ifp"],
  },
  {
    slug: "pahlawan-ketik",
    title: "Pahlawan Ketik",
    src: "/games/pahlawan-ketik/index.html",
    tagline: "Monster 3D menyerang sekolah! Ketik kata atau angka untuk menembaknya. 10 gelombang, kalimat, dan bos.",
    preview: "/games/pahlawan-ketik/cover.webp",
    modes: ["Kata & Angka", "Kalimat + Bos", "💻 Pakai keyboard"],
    perlu: "keyboard",
    portraitOk: true,
    noSet: true,
    mapel: "Mengetik & Bahasa",
    fase: "SD–SMP",
    caraMain: ["Ketik huruf pertama untuk mengunci monster.", "Ketik sampai habis. Monster meledak.", "Jaga perisai sekolah sampai gelombang 10."],
    cara: ["sendiri"],
  },
  {
    slug: "hujan-kata",
    parent: "pahlawan-ketik",
    title: "Hujan Kata",
    src: "/games/hujan-kata/index.html",
    tagline: "Kata dan soal hitungan jatuh dari awan. Ketik jawabannya sebelum menyentuh sawah! Latihan mengetik dan berhitung cepat.",
    preview: "/games/hujan-kata/cover.webp",
    modes: ["Latihan Mengetik", "Hitung Cepat", "3 Tingkat", "💻 Pakai keyboard"],
    portraitOk: true,
    perlu: "keyboard",
    noSet: true,
    mapel: "Mengetik & Hitung",
    fase: "SD–SMP",
    caraMain: ["Kata atau soal hitungan jatuh dari awan.", "Ketik kata atau hasilnya sebelum menyentuh sawah.", "Jaga nyawa tetap ada; hujan makin cepat."],
    cara: ["sendiri"],
  },
  {
    slug: "petak-umpet",
    title: "Petak Umpet",
    src: "/games/petak-umpet/index.html",
    tagline: "Jelajahi kampung dan temukan teman yang bersembunyi. Main santai, adu ingatan, atau misi belajar dengan soal buatan guru.",
    preview: "/games/petak-umpet/cover.webp",
    modes: ["Cari Teman", "Ingat Tempatnya", "Misi Belajar", "Paket Guru"],
    portraitOk: true,
    noSet: true,
    mapel: "Semua mapel",
    fase: "SD",
    caraMain: ["Gerakkan anak dengan tuas, dekati tempat sembunyi, lalu tekan Periksa.", "Ingat Tempatnya: amati dulu posisi teman, lalu cari satu per satu.", "Misi Belajar: jawab soal di kotak petunjuk. Guru bisa membuat soalnya lewat Paket Guru di dalam game."],
    cara: ["sendiri", "ifp"],
  },
  {
    slug: "lompat-tali",
    title: "Lompat Tali Kampung",
    src: "/games/lompat-tali/index.html",
    tagline: "Lompat tali karet bersama teman di halaman kampung. Atur waktu lompatanmu, lalu berhitung lewat misi kelipatan dan kelompok.",
    preview: "/games/lompat-tali/cover.webp",
    modes: ["Main Bebas", "Misi Berhitung", "Santai & Tantangan"],
    portraitOk: true,
    noSet: true,
    mapel: "Matematika · PJOK",
    fase: "SD",
    caraMain: ["Ketuk layar sebelum tali sampai di kaki; lingkaran hijau menandai waktu yang pas.", "Pilih Misi berhitung untuk latihan menghitung, kelipatan 2, 3, 5, dan kelompok.", "Kumpulkan koin untuk membuka karakter dan warna tali."],
    cara: ["sendiri", "ifp"],
  },
];

/** Game yang tampil sebagai kartu (tanpa varian/mode) */
export const MAIN_GAMES = GAMES.filter((g) => !g.parent);

export function variantsOf(slug: string): GameInfo[] {
  return GAMES.filter((g) => g.parent === slug);
}

export function gameLabel(g: GameInfo): string {
  return g.label ?? g.title;
}

export function getGame(slug: string): GameInfo | undefined {
  return GAMES.find((g) => g.slug === slug);
}

/** Game yang bisa dipakai untuk Mabar Online (ruang 5 angka) */
export const ONLINE_GAMES = GAMES.filter((g) => g.cara.includes("online") && !g.parent);
