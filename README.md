<div align="center">

# CipherKey

**CSPRNG Password & Cryptographic Token Studio**

Generator password, passphrase, token kriptografi, dan PIN modern berbasis **Web Crypto CSPRNG**.  
Minimalis, nyaman di mata, responsif untuk PC & HP, serta berjalan **100% lokal di browser tanpa server**.

**Live website:** [cipher-key-pi.vercel.app](https://cipher-key-pi.vercel.app/)

<p>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-7-1F2937?style=flat-square&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-1E1B4B?style=flat-square&logo=vite&logoColor=A78BFA" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Vitest-12%2F12_Passed-16302B?style=flat-square&logo=vitest&logoColor=4AA385" alt="Vitest" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Offline-16302B?style=flat-square&logo=shield&logoColor=64B89B" alt="100% Offline" />
</p>

[Fitur](#-fitur-utama) · [Keamanan](#-desain-kriptografi) · [Dukungan Bit](#-dukungan-bit-keamanan) · [Arsitektur](#-arsitektur-modular-monolith) · [Mulai Cepat](#-memulai)

</div>

---

## Sekilas Tentang CipherKey

CipherKey dirancang untuk menghasilkan kredensial yang **acak secara kriptografis** dan tidak dapat ditebak oleh manusia maupun model AI (seperti *PassGAN*), sambil tetap menjaga antarmuka yang tenang, bebas distraksi, dan nyaman dipakai di layar desktop maupun ponsel.

> [!IMPORTANT]
> **Zero Network & Zero Tracking.** Seluruh proses pembangkitan password, analisis entropi, ekspor batch, dan riwayat lokal dieksekusi sepenuhnya di memori perangkat Anda.

---

## Fitur Utama

| Modul | Deskripsi |
| :--- | :--- |
| **Password Acak** | Kombinasi `A-Z`, `a-z`, `0-9`, simbol umum/extended, mode aman URL & CLI, hindari karakter mirip (`0 O o 1 l I \|`), anti-duplikat, anti-berurutan (`abc`/`123`), wajib tiap kategori, serta include/exclude karakter kustom. |
| **Passphrase (Diceware)** | Kamus **1.719 kata Indonesia** & **2.235 kata English** (mode campuran **~3.900+ kata unik**, ~11,9 bit/kata) dengan pilihan pemisah, kapitalisasi, sisipan angka, dan simbol acak. |
| **Token & Kunci Kriptografi** | Format `Base64URL`, `Base64`, `Hex` (`lower`/`UPPER`), `Base32`, `Base58`, `API Key` (prefix kustom), `Recovery Key` (`XXXX-XXXX`), dan `UUID v4` (RFC 4122). |
| **PIN Numerik** | Panjang 4–32 digit dengan filter anti-urutan (`123`/`987`) dan anti-angka kembar bersebelahan. |
| **Analisis & Spektrum Keacakan** | Menghitung entropi efektif & *Shannon entropy*, visualisasi **Spektrum Keacakan** & tingkat kemerataan, komposisi karakter, deteksi pola lemah, dan estimasi waktu retas di 4 skenario serangan. |
| **Uji Password** | Audit kekuatan password yang sudah ada secara lokal untuk mendeteksi kata umum, jalur keyboard, pola tahun, dan repetisi. |
| **Batch Generator** | Hasilkan **5–50 item sekaligus** mengikuti konfigurasi aktif, salin sekaligus, atau ekspor ke `.TXT`, `.CSV`, dan `.JSON`. |
| **Entropi Tambahan (Opsional)** | Pad interaktif untuk mencampur *timing jitter* gerakan kursor/sentuhan atau teks acak ke pool `SHA-256` (*defense-in-depth*). |
| **Riwayat Lokal Privasi-Utama** | Default hanya disimpan di **RAM sesi** (hilang otomatis saat tab ditutup), dengan opsi toggle penyimpanan `localStorage`. |
| **Auto-Clear Clipboard** | Timer pembersihan clipboard opsional (`Off`, `15d`, `30d`, `60d`) dengan hitung mundur. |

---

## Desain Kriptografi

CipherKey **tidak pernah** menggunakan `Math.random()`. Setiap byte acak berasal langsung dari Web Crypto API (`crypto.getRandomValues`) milik sistem operasi.

```mermaid
flowchart LR
    A["OS CSPRNG<br/>crypto.getRandomValues"] --> D["Byte Acak Akhir"]
    B["Entropy Pool (Opsional)<br/>Pointer / Teks + SHA-256"] -. "XOR Mix" .-> D
    D --> E["Strict Rejection Sampling<br/>Zero Modulo Bias"]
    E --> F["Cryptographic<br/>Fisher-Yates Shuffle"]
    F --> G["Output Password<br/>& Analisis Entropi"]
```

### Prinsip Keamanan
- **Zero Modulo Bias** — Pemilihan indeks karakter menggunakan *rejection sampling* ketat di atas rentang `Uint32` sehingga distribusi peluang setiap karakter benar-benar seragam.
- **Additive Entropy Mixing** — Pool entropi manual dari pengguna hanya di-*XOR* bersama output segar OS CSPRNG, sehingga kualitas keacakan tidak pernah turun bahkan tanpa input manual.
- **Unbiased Position Shuffling** — Setelah memenuhi aturan kategori karakter, array diacak ulang memakai *Fisher-Yates* berbasis CSPRNG agar posisi kategori tidak berpola.
- **Pattern & Guessability Audit** — Mendeteksi urutan karakter, pola jalur keyboard (`qwerty`, `asdf`), repetisi berurutan, pola tahun, dan kata umum.

---

## Dukungan Bit Keamanan

Saat mode **Target Bit** aktif, panjang karakter (atau jumlah kata pada *Passphrase*) dihitung otomatis berdasarkan alfabet aktif:

$$L = \left\lceil \frac{\text{Target Bits}}{\log_2(\text{Ukuran Alfabet})} \right\rceil$$

| Preset Bit | Kombinasi | Rekomendasi Penggunaan |
| :---: | :---: | :--- |
| `64-bit` | $2^{64}$ | Kode sementara / kebutuhan ringan |
| `128-bit` | $2^{128}$ | Standar industri modern (akun utama, layanan harian) |
| `160-bit` | $2^{160}$ | Secret TOTP / Base32 & kredensial sensitif |
| `192-bit` | $2^{192}$ | Lingkungan enterprise & infrastruktur internal |
| `256-bit` | $2^{256}$ | Standar AES-256, API secret, password master |
| `384-bit` | $2^{384}$ | Kunci kriptografi tingkat lanjut |
| `512-bit` | $2^{512}$ | Kunci master, token internal berumur panjang |

---

## Palet Tema (Nyaman di Mata)

Dirancang dengan kontras lembut dan permukaan *matte* untuk meminimalkan kelelahan mata pada penggunaan lama.

| Token | Gelap (*Matte Charcoal*) | Terang (*Warm Alabaster*) | Fungsi |
| :--- | :---: | :---: | :--- |
| Canvas | `#111215` | `#F4F3EF` | Latar utama lembut tanpa silau |
| Surface | `#181A20` | `#FBFAF8` | Kartu & panel elevated |
| Inset | `#13151A` | `#F0EEE9` | Area output password & kontrol |
| Accent | `#4AA385` | `#2F7F66` | Aksen utama *muted sage-teal* |
| Primary Text | `#E4E6EB` | `#202328` | Teks utama (minim *halation*) |
| Digits / Symbols | `#7DB4D8` / `#6CBCA0` | `#2A6A91` / `#27735B` | Pewarnaan sintaks karakter |

---

## Arsitektur Modular Monolith

Logika kriptografi (`crypto`) dan analisis (`analyzer`) dipisahkan sepenuhnya sebagai **pure TypeScript** tanpa ketergantungan React agar mudah diaudit, diuji unit, dan diperluas.

```text
src/
├── app/
│   ├── App.tsx                       # Orchestrator shell & navigasi tab
│   ├── providers/
│   │   ├── ThemeProvider.tsx         # Sinkronisasi tema gelap/terang
│   │   └── useTheme.ts               # Hook akses konteks tema
│   └── styles/global.css             # Design tokens, tipografi & animasi
├── modules/
│   ├── crypto/                       # Pure TS — zero UI dependency
│   │   ├── csprng.ts                 # CSPRNG, rejection sampling, shuffle, UUID/Base*
│   │   ├── entropyPool.ts            # Pool SHA-256 & fingerprint
│   │   ├── charsets.ts               # Set karakter & kalkulasi panjang per bit
│   │   ├── generators/               # randomPassword, passphrase, cryptoToken, pin
│   │   ├── wordlists/                # indonesian.ts (1.719) & english.ts (2.235)
│   │   ├── __tests__/crypto.test.ts  # Unit test keacakan & generator
│   │   └── index.ts                  # Public barrel API
│   ├── analyzer/                     # Pure TS — zero UI dependency
│   │   ├── analyze.ts                # Entropi pool, Shannon & klasifikasi skor
│   │   ├── patterns.ts               # Deteksi pola umum & jalur keyboard
│   │   ├── crackTime.ts              # Estimasi waktu retas 4 skenario
│   │   ├── __tests__/analyzer.test.ts
│   │   └── index.ts
│   ├── generator/                    # Workspace generator, mode tabs & modal entropi
│   ├── inspector/                    # StrengthPanel, RandomnessStrip, CrackTimeGrid, Auditor
│   ├── batch/                        # BatchPanel & exporter TXT/CSV/JSON
│   └── history/                      # Riwayat sesi (RAM) & persistensi opsional
└── shared/
    ├── components/                   # Header, Footer, Toggle, Slider, Toast, PasswordTokens
    ├── hooks/useClipboard.ts         # Salin & auto-clear clipboard timer
    └── utils/format.ts               # Formatter bit, waktu & warna level kekuatan
```

---

## Memulai

### Prasyarat
- **Node.js** 18+ (disarankan LTS terbaru)
- **npm** 9+

### Instalasi & Pengembangan
```bash
git clone <url-repo-anda>
cd Password-Generator
npm install
npm run dev
```

### Skrip yang Tersedia

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run dev` | Menjalankan server pengembangan lokal (Vite HMR) |
| `npm test` | Menjalankan unit test kriptografi & analyzer (`vitest run`) |
| `npm run build` | Melakukan type-check TypeScript (`tsc -b`) dan build produksi (`vite build`) |
| `npm run lint` | Menjalankan pemeriksaan kode statis dengan `oxlint` |
| `npm run preview` | Menjalankan pratinjau lokal dari hasil folder `dist/` |

---

## Pintasan Keyboard (PC)

| Tombol | Aksi |
| :---: | :--- |
| `R` | Acak ulang password aktif |
| `C` | Salin password aktif ke clipboard |
| `E` | Buka / tutup panel Aduk Entropi |
| `Esc` | Tutup modal aktif |

> [!TIP]
> Gunakan font bawaan **JetBrains Mono** pada kotak hasil agar karakter mirip seperti `0`/`O` dan `1`/`l`/`I` selalu mudah dibedakan.

---

<div align="center">

Dibangun dengan fokus pada **keamanan nyata**, **arsitektur bersih**, dan **kenyamanan visual**.

</div>
