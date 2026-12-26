import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

/** Palet + huruf gaya Fakta Aneh 3D. */
export const font = loadFont("normal", { weights: ["800"], subsets: ["latin"] }).fontFamily;
/** Tinta gelap kecokelatan: garis tepi tokoh, benda, dan teks. */
export const INK = "#14110F";
/** Kuning kata kunci (kata yang sedang diucapkan). */
export const KUNING = "#FFD21F";
/** Merah tanda ? / ! dan pita peringatan. */
export const MERAH = "#FF3B2F";
export const PUTIH = "#FFFFFF";

/** Warna kulit beragam (terang ke gelap). Jangan pakai kulit kuning. */
export const KULIT = ["#F2D6BE", "#E6C3A3", "#D3AA88", "#BC8F6C", "#9C7052", "#7B5540"] as const;
/** Warna baju yang terbaca jelas di set mana pun. */
export const BAJU = { biru: "#2E9BD6", oranye: "#EF8B2C", hijau: "#6BAA75", ungu: "#7D5BA6", pink: "#E8679A", mint: "#9FD9C4", teal: "#2FA39A", putih: "#F4F4F0", merah: "#D9443A", kuning: "#F2B33D" } as const;
/** Warna rambut. */
export const RAMBUT = { hitam: "#1E1614", cokelat: "#5A3A22", pirang: "#C9A04A", merah: "#B5502A", abu: "#5A5552" } as const;
