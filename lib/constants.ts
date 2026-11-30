export const STORAGE_BUCKET = "timberise-uploads";
export const MAIN_DROP_POINT = "Drop-Point Utama UPJ";
export const CO2_FACTOR_KG_PER_KG_WOOD = 1.65;
export const POINTS_PER_KG_WOOD = 1000;
export const KG_PER_CRAFT_ESTIMATE = 0.4;
export const ADMIN_FEE_RATE = 0.11;

export const UPJ_DROP_POINTS = [MAIN_DROP_POINT] as const;

export const WEIGHT_PRESETS_KG = [0.5, 1, 2.5, 5, 10] as const;

export const ORDER_STATUSES = [
  "Menunggu Pembayaran",
  "Diproses / Dikemas",
  "Selesai / Diambil",
] as const;

export const ACADEMIC_CITATIONS = [
  {
    number: "01",
    quote:
      "Pembakaran terbuka limbah kayu melepaskan emisi karbon dan partikel polutan berbahaya ke udara yang memicu ISPA.",
    source: "Jurnal Kesehatan & Lingkungan",
  },
  {
    number: "02",
    quote:
      "Metode upcycling limbah kayu mampu menghemat energi pemrosesan hingga 80% dibandingkan harus memproses kayu mentah.",
    source: "Sung, 2015",
  },
  {
    number: "03",
    quote:
      "Tumpukan sisa potongan kayu bengkel yang dibiarkan di area terbuka berpotensi menjadi sarang penyakit dan rayap.",
    source: "Kajian Ekologi Kampus",
  },
] as const;

export const WOOD_WASTE_IMPACTS = [
  {
    code: "01",
    tag: "Lahan TPA",
    title: "Krisis Lahan TPA",
    summary:
      "Potongan kayu berdimensi besar dari praktikum maket dan furnitur mempercepat kepenuhan TPA Tangerang Selatan ketika dibuang bercampur limbah domestik.",
    actionNote:
      "Solusi di TIMBERISE: seluruh setoran dikumpulkan terpusat di Drop-Point Utama UPJ agar siap dipilah pengrajin.",
  },
  {
    code: "02",
    tag: "Gas Rumah Kaca",
    title: "Emisi Gas Metana (CH₄)",
    summary:
      "Pembusukan anaerobik kayu yang tertimbun di lapisan TPA menghasilkan gas metana dengan potensi pemanasan global jauh di atas CO₂.",
    actionNote:
      "Setiap 1 Kg kayu yang dialihkan ke upcycling mencegah sekitar 1,65 Kg CO₂e emisi.",
  },
  {
    code: "03",
    tag: "Kesehatan Udara",
    title: "Polusi PM₂.₅ & Risiko ISPA",
    summary:
      "Pembakaran serbuk dan sisa kayu secara terbuka melepaskan partikel halus PM₂.₅ yang terhirup sivitas kampus dan warga sekitar.",
    actionNote:
      "Penyaluran lewat drop-point menghilangkan kebutuhan pemusnahan dengan pembakaran.",
  },
  {
    code: "04",
    tag: "Air & Tanah",
    title: "Pencemaran Lindi Cat & Lem",
    summary:
      "Sisa kayu berlapis pernis, cat, atau lem sintetis yang terkena hujan dapat melarutkan senyawa kimia ke aliran drainase sekitar bengkel.",
    actionNote:
      "Pemilahan awal memastikan kayu finishing kimia tidak tercampur dengan material daur ulang kering.",
  },
  {
    code: "05",
    tag: "Infrastruktur Studio",
    title: "Sarang Rayap & Jamur",
    summary:
      "Tumpukan kayu lembap di sudut studio menjadi media berkembang biaknya rayap dan spora jamur yang merusak stok material aktif.",
    actionNote:
      "Pencatatan berkala di Drop-Point Utama mempercepat distribusi stok sebelum material lapuk.",
  },
  {
    code: "06",
    tag: "Sumber Daya Hutan",
    title: "Tekanan Deforestasi",
    summary:
      "Membuang kayu layak pakai memaksa pengadaan kayu baru berulang kali untuk kebutuhan prototipe ringan dan aksesori kampus.",
    actionNote:
      "Potongan solid bengkel diolah kembali menjadi phone stand, organizer meja, hingga vas kayu.",
  },
] as const;

export const COMPARISON_FLOW = {
  bad: {
    title: "Dibuang atau Dibakar",
    points: [
      "Menambah beban TPA dan memicu emisi gas metana (CH₄) saat tertimbun.",
      "Pembakaran terbuka menghasilkan asap pekat dan partikel PM₂.₅ pemicu ISPA.",
      "Nilai material hilang seluruhnya setelah satu kali praktikum studio.",
    ],
  },
  good: {
    title: "Di-Upcycle di TIMBERISE",
    points: [
      "Sisa potongan disalurkan terpusat melalui Drop-Point Utama UPJ.",
      "Mahasiswa memperoleh poin kontribusi (1 Kg = 1.000 poin) dan mencegah 1,65 Kg CO₂e/Kg.",
      "Mitra pengrajin mengolah kayu layak pakai menjadi produk bernilai guna di marketplace.",
    ],
  },
} as const;

export const CONTRIBUTION_STEPS = [
  {
    step: "Langkah 01",
    title: "Pilah sisa potongan kayu di studio",
    description:
      "Pisahkan kayu kering bebas paku dan bahan kimia cair setelah sesi praktikum atau pengerjaan maket.",
  },
  {
    step: "Langkah 02",
    title: "Antar ke Drop-Point Utama UPJ",
    description:
      "Timbang estimasi berat (Kg), unggah foto bukti, dan catat setoran untuk memperoleh 1.000 poin per Kg.",
  },
  {
    step: "Langkah 03",
    title: "Salurkan ke pengrajin & katalog",
    description:
      "Volume Drop-Point Utama UPJ terpantau real-time dan bahan baku diolah mitra menjadi kerajinan siap jual.",
  },
] as const;

export const WOOD_SORTING_GUIDE = {
  accepted: [
    "Potongan solid kayu jati belanda, pinus, mahoni, atau sungkai bekas maket",
    "Triplek dan multiplex kering tanpa lapuk atau jamur aktif",
    "Serbuk dan blok kayu bersih yang bebas dari paku atau sekrup menonjol",
  ],
  rejected: [
    "Kayu lapuk basah, berjamur parah, atau sudah terserang rayap",
    "Kayu berujung paku karat, baut tanam, atau pecahan kaca/logam",
    "Limbah berlumur cat minyak basah, tiner, atau bahan kimia pelarut",
  ],
} as const;

export interface EcoLevelInfo {
  name: "Eco Starter" | "Wood Saver" | "Eco Champion" | "Timber Guardian";
  nextName: string;
  minPoints: number;
  nextPoints: number;
  progressPct: number;
}

export function getEcoLevel(totalPoints: number): EcoLevelInfo {
  const safePoints = Math.max(0, Math.round(totalPoints));

  if (safePoints < 3000) {
    return {
      name: "Eco Starter",
      nextName: "Wood Saver",
      minPoints: 0,
      nextPoints: 3000,
      progressPct: Math.min(100, Math.round((safePoints / 3000) * 100)),
    };
  }

  if (safePoints < 10000) {
    return {
      name: "Wood Saver",
      nextName: "Eco Champion",
      minPoints: 3000,
      nextPoints: 10000,
      progressPct: Math.min(
        100,
        Math.round(((safePoints - 3000) / (10000 - 3000)) * 100)
      ),
    };
  }

  if (safePoints < 25000) {
    return {
      name: "Eco Champion",
      nextName: "Timber Guardian",
      minPoints: 10000,
      nextPoints: 25000,
      progressPct: Math.min(
        100,
        Math.round(((safePoints - 10000) / (25000 - 10000)) * 100)
      ),
    };
  }

  return {
    name: "Timber Guardian",
    nextName: "Level Maksimal",
    minPoints: 25000,
    nextPoints: safePoints,
    progressPct: 100,
  };
}

export function calculateAdminFee(baseAmount: number): number {
  const safe = Math.max(0, Math.round(baseAmount));
  return Math.round(safe * ADMIN_FEE_RATE);
}

export function calculateSellingPrice(hargaVendor: number): {
  hargaVendor: number;
  biayaAdmin: number;
  hargaJual: number;
} {
  const safeVendor = Math.max(0, Math.round(hargaVendor));
  const biayaAdmin = calculateAdminFee(safeVendor);
  return {
    hargaVendor: safeVendor,
    biayaAdmin,
    hargaJual: safeVendor + biayaAdmin,
  };
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatNumberId(value: number, decimals = 1): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getSellerMeta(rawSeller?: string | null) {
  const trimmed = (rawSeller ?? "").trim();
  const lower = trimmed.toLowerCase();
  const isOfficial =
    trimmed === "" ||
    lower === "admin" ||
    lower === "admin timberise" ||
    lower === "hasil timberise";

  if (isOfficial) {
    return {
      type: "admin" as const,
      key: "admin",
      store: "TIMBERISE Official",
      badge: "Official Admin",
      display: "Official TIMBERISE",
    };
  }

  return {
    type: "mitra" as const,
    key: trimmed,
    store: trimmed,
    badge: `Mitra: ${trimmed}`,
    display: trimmed,
  };
}

export const MIN_WITHDRAWAL_RP = 1000;

export const PAYOUT_CHANNELS = [
  {
    id: "DANA",
    name: "DANA",
    kind: "ewallet" as const,
    accountLabel: "Nomor HP Terdaftar DANA",
    placeholder: "0812xxxxxxxx",
    shortCode: "DN",
    accentBg: "bg-[#118EEA]/12 text-[#0D75C4] dark:text-[#5CB6FA]",
    badgeClass: "border-[#118EEA]/35 bg-[#118EEA]/10",
  },
  {
    id: "GoPay",
    name: "GoPay",
    kind: "ewallet" as const,
    accountLabel: "Nomor HP Terdaftar GoPay",
    placeholder: "0812xxxxxxxx",
    shortCode: "GP",
    accentBg: "bg-[#00AED6]/12 text-[#0088AA] dark:text-[#4AD9FA]",
    badgeClass: "border-[#00AED6]/35 bg-[#00AED6]/10",
  },
  {
    id: "OVO",
    name: "OVO",
    kind: "ewallet" as const,
    accountLabel: "Nomor HP Terdaftar OVO",
    placeholder: "0812xxxxxxxx",
    shortCode: "OV",
    accentBg: "bg-[#4C3494]/12 text-[#4C3494] dark:text-[#B39DF7]",
    badgeClass: "border-[#4C3494]/35 bg-[#4C3494]/10",
  },
  {
    id: "ShopeePay",
    name: "ShopeePay",
    kind: "ewallet" as const,
    accountLabel: "Nomor HP Terdaftar ShopeePay",
    placeholder: "0812xxxxxxxx",
    shortCode: "SP",
    accentBg: "bg-[#EE4D2D]/12 text-[#C8371B] dark:text-[#FF856D]",
    badgeClass: "border-[#EE4D2D]/35 bg-[#EE4D2D]/10",
  },
  {
    id: "LinkAja",
    name: "LinkAja",
    kind: "ewallet" as const,
    accountLabel: "Nomor HP Terdaftar LinkAja",
    placeholder: "0812xxxxxxxx",
    shortCode: "LA",
    accentBg: "bg-[#E31F26]/12 text-[#BD161C] dark:text-[#FF7C80]",
    badgeClass: "border-[#E31F26]/35 bg-[#E31F26]/10",
  },
  {
    id: "Transfer Bank BCA",
    name: "Bank BCA",
    kind: "bank" as const,
    accountLabel: "Nomor Rekening BCA",
    placeholder: "Contoh: 5470123456",
    shortCode: "BCA",
    accentBg: "bg-[#005BAA]/12 text-[#005BAA] dark:text-[#66B2F5]",
    badgeClass: "border-[#005BAA]/35 bg-[#005BAA]/10",
  },
  {
    id: "Transfer Bank Mandiri",
    name: "Bank Mandiri",
    kind: "bank" as const,
    accountLabel: "Nomor Rekening Mandiri",
    placeholder: "Contoh: 1230009876543",
    shortCode: "MDR",
    accentBg: "bg-[#003D79]/12 text-[#003D79] dark:text-[#7FB8F2]",
    badgeClass: "border-[#003D79]/35 bg-[#003D79]/10",
  },
  {
    id: "Transfer Bank BRI",
    name: "Bank BRI",
    kind: "bank" as const,
    accountLabel: "Nomor Rekening BRI",
    placeholder: "Contoh: 034101001234567",
    shortCode: "BRI",
    accentBg: "bg-[#00529C]/12 text-[#00529C] dark:text-[#74B9FA]",
    badgeClass: "border-[#00529C]/35 bg-[#00529C]/10",
  },
] as const;

export type PayoutChannelId = (typeof PAYOUT_CHANNELS)[number]["id"];
