# Design System — HRM Sakma

Dokumen ini menjadi acuan arah visual, token desain, tipografi, tata letak, dan perilaku komponen UI untuk aplikasi **HRM Sakma**. Acuan fungsional, alur pengguna, dan pesan feedback merujuk pada [`docs/prd.md`](./prd.md).

> **Catatan:** Kata *"latihan"* atau *"simulasi"* hanya digunakan di dokumentasi internal dan **dilarang** dimunculkan pada label, judul, pesan feedback, maupun elemen UI aplikasi mana pun.

---

## 1. Prinsip Adaptasi Visual

Desain antarmuka **HRM Sakma** menjadikan gambar referensi `Login_2.png` sebagai **inspirasi arah visual (bukan jiplakan 1:1)**:

- **Karakter Visual:** Tema gelap (*dark mode*) yang modern, bersih, dan kontras dengan aksen ungu cerah pada tombol utama serta panel visual kanan.
- **Fleksibilitas Web Modern:** Ukuran, jarak (*spacing*), kontras warna, dan bentuk komponen boleh disesuaikan agar selaras dengan konvensi web modern, ekosistem **shadcn/ui**, serta kenyamanan baca teks berbahasa Indonesia.
- **Prioritas Keterbacaan & Aksesibilitas:** Kontras teks dan status interaktif (terutama pada form gelap) diprioritaskan di atas kemiripan piksel-persis dengan gambar referensi.

---

## 2. Palet Warna & Token Semantik (shadcn/ui)

### 2.1 Palet Referensi dari Figma

| Peran Warna | Nilai Hex | Opasitas | Penggunaan Utama |
| :--- | :--- | :---: | :--- |
| **Putih Utama** | `#FFFFFF` | `100%` | Teks utama di kanvas gelap dan teks di atas aksen ungu |
| **Surface Sekunder** | `#333437` | `100%` | Latar kartu (*card*), tombol sekunder, permukaan *elevated* ringan |
| **Putih Redup (*Muted*)** | `#FFFFFF` | `50%` | Referensi teks sekunder, *placeholder*, dan garis halus |
| **Ungu Utama (Aksen)** | `#925FE2` | `100%` | Tombol utama (*primary button*) dan warna dasar panel kanan |
| **Ungu Lembut** | `#9C6FE4` | `60%` | Layer bentuk organik dekoratif di panel kanan (`--brand-blob`) |
| **Kanvas Gelap (Estimasi)** | `#1C1D21` *(estimasi)* | `100%` | Latar panel form yang lebih gelap dari `#333437`. Nilai ini adalah estimasi visual dan boleh diperhalus saat *slicing* di Frontend. |

> **Catatan Kontras (WCAG AA):**
> - Warna referensi `#FFFFFF` dengan opasitas `50%` (`rgba(255, 255, 255, 0.5)`) cocok untuk garis dekoratif halus, tetapi terlalu redup jika dipakai pada teks label, *helper*, atau *placeholder* kecil. Saat implementasi, **tingkatkan kontras** teks sekunder/label ke minimal `#FFFFFF` 65%–75% (setara sekitar `#B3B5BC` di atas `#1C1D21`) agar memenuhi **WCAG AA (rasio kontras ≥ 4.5:1 untuk teks normal)**.
> - Teks putih `#FFFFFF` di atas aksen `#925FE2` berada di kisaran kontras **~4.2:1** (sedikit di bawah 4.5:1 untuk teks normal). Gunakan `font-semibold` pada tombol utama, atau pertimbangkan ungu sedikit lebih gelap (sekitar `#7E4AD4`) bila ingin rasio ≥ 4.5:1 penuh.

### 2.2 Pemetaan ke Token CSS Variable shadcn/ui

Contoh pemetaan token semantik untuk tema gelap utama di **`src/index.css`** (konvensi Vite + Tailwind + shadcn/ui):

```css
:root {
  /* Kanvas & Teks Utama */
  --background: #1C1D21;          /* Estimasi kanvas gelap (lebih gelap dari #333437) */
  --foreground: #FFFFFF;          /* Putih 100% */

  /* Surface / Kartu / Popover */
  --card: #333437;                /* Surface sekunder */
  --card-foreground: #FFFFFF;
  --popover: #333437;
  --popover-foreground: #FFFFFF;

  /* Aksen Utama (Ungu) */
  --primary: #925FE2;             /* Aksen utama tombol & dasar panel kanan */
  --primary-foreground: #FFFFFF;  /* Kontras teks putih di atas ungu (~4.2:1) */
  --primary-hover: #7E4AD4;       /* Ungu sedikit lebih gelap agar kontras putih tetap kuat saat hover */

  /* Sekunder, Muted & Accent (Konvensi shadcn/ui) */
  --secondary: #333437;           /* Tombol sekunder & elemen pendukung */
  --secondary-foreground: #FFFFFF;
  --muted: #2A2B30;               /* Latar halus untuk area nonaktif/surface minor */
  --muted-foreground: #B3B5BC;    /* Adaptasi #FFFFFF 50% agar terbaca (WCAG AA) */
  --accent: #3D3E43;              /* Warna hover netral gelap untuk komponen shadcn/ui */
  --accent-foreground: #FFFFFF;

  /* Dekorasi Panel Kanan */
  --brand-blob: rgba(156, 111, 228, 0.6); /* #9C6FE4 60% untuk layer bentuk organik */

  /* Border, Input, Ring */
  --border: rgba(255, 255, 255, 0.16); /* Garis halus terukur */
  --input: rgba(255, 255, 255, 0.22);  /* Batas input rounded */
  --input-bg: #25262B;                 /* Latar kolom input & autofill mode gelap */
  --ring: #925FE2;                     /* Indikator focus-visible */

  /* Status Error / Destructive */
  --destructive: #E5484D;
  --destructive-foreground: #FFFFFF;
  --destructive-surface: rgba(229, 72, 77, 0.14);
  --destructive-text: #F87171;         /* Merah terang yang kontras di kanvas gelap */

  /* Status Sukses (khususnya banner /forgot-password) */
  --success: #30A46C;
  --success-foreground: #FFFFFF;
  --success-surface: rgba(48, 164, 108, 0.14);
  --success-text: #4ADE80;             /* Hijau terang yang kontras di kanvas gelap */

  /* Radius Default */
  --radius: 0.75rem; /* 12px */
}
```

> **Catatan Konfigurasi Tailwind:** Token kustom di luar bawaan shadcn/ui — yaitu `--primary-hover`, `--brand-blob`, `--input-bg`, `--destructive-surface`, `--destructive-text`, `--success`, `--success-surface`, dan `--success-text` — **wajib ikut didaftarkan** di konfigurasi tema Tailwind (mis. `theme.extend.colors` atau `@theme` pada Tailwind v4) agar *utility class*-nya dikenali.

| Token Semantik | Nilai | Keterangan |
| :--- | :--- | :--- |
| `--background` | `#1C1D21` *(estimasi)* | Latar utama halaman Auth dan `/dashboard` |
| `--foreground` | `#FFFFFF` | Teks utama, judul, dan isi konten penting |
| `--card` | `#333437` | Kartu info akun di `/dashboard` dan wadah sekunder |
| `--primary` | `#925FE2` | Tombol **Masuk**, **Daftar**, **Kirim Tautan Atur Ulang**, dan dasar panel kanan |
| `--primary-foreground` | `#FFFFFF` | Teks di atas tombol ungu (~4.2:1; gunakan `font-semibold` atau ungu lebih gelap bila perlu ≥4.5:1) |
| `--primary-hover` | `#7E4AD4` | Warna *hover* tombol utama (lebih gelap agar kontras teks putih tetap kuat) |
| `--secondary` | `#333437` | Tombol navigasi sekunder (mis. tombol **Daftar** di bawah form `/login`) |
| `--muted` | `#2A2B30` | Latar lembut untuk elemen *disabled* / *surface* minor |
| `--muted-foreground` | `#B3B5BC` *(adaptasi)* | Teks keterangan, *placeholder*, dan tautan sekunder dengan kontras yang lebih aman |
| `--accent` | `#3D3E43` | Warna *hover* netral gelap (menghindari tabrakan konvensi shadcn/ui) |
| `--brand-blob` | `rgba(156, 111, 228, 0.6)` | Layer bentuk organik dekoratif di panel ungu kanan (`#9C6FE4` `60%`) |
| `--border` / `--input` | Putih `16%` / `22%` | Garis tepi kartu, pembatas, dan batas input *rounded* |
| `--input-bg` | `#25262B` | Latar kolom input *rounded* dan *autofill* browser mode gelap |
| `--ring` | `#925FE2` | Outline *focus-visible* saat navigasi keyboard |
| `--destructive` / `--destructive-text` | `#E5484D` / `#F87171` | Border/tombol **Keluar** dan teks error kontras di kanvas gelap |
| `--success` / `--success-text` | `#30A46C` / `#4ADE80` | Border/ikon dan teks *banner* sukses netral di `/forgot-password` |

---

## 3. Tipografi

- **Keluarga Font:** **Poppins** (diimpor melalui Google Fonts), dengan fallback `ui-sans-serif, system-ui, sans-serif`.
- **Referensi Judul Figma:** `Poppins Bold 48px`, `Line-height: Auto`, `Letter-spacing: 0%` (menjadi acuan untuk *headline* besar di panel visual kanan).

### Skala Tipografi Web (Tailwind CSS)

| Peran Teks | Kelas Tailwind (Acuan) | Ketebalan (*Weight*) | Penggunaan |
| :--- | :--- | :---: | :--- |
| **Headline Panel Kanan** | `text-4xl lg:text-5xl leading-tight` | `Bold (700)` | Teks sambutan di panel ungu kanan (mis. *"Selamat datang di HRM Sakma"*) |
| **Subheadline Panel Kanan** | `text-base lg:text-lg` | `Regular (400)` | Keterangan singkat di bawah *headline* panel kanan |
| **Judul Form / Halaman** | `text-2xl sm:text-3xl tracking-tight` | `Bold (700)` | Judul utama form (`Masuk`, `Daftar`, `Lupa Kata Sandi`) & sapaan `/dashboard` |
| **Subjudul Form** | `text-sm` | `Regular (400)` | Deskripsi singkat di bawah judul form |
| **Label Input & Tombol** | `text-sm` | `Medium (500)` | `<label>` kolom form, teks tombol, tautan utama |
| **Teks Input & Konten** | `text-sm` | `Regular (400)` | Nilai input, isi kartu info akun |
| **Helper / Error / Badge** | `text-xs sm:text-sm` | `Regular/Medium` | Pesan validasi *inline*, teks `"Ingat saya"`, *badge* role `Karyawan` |

---

## 4. Tata Letak & Responsivitas (Desktop-First)

### 4.1 Halaman Autentikasi (`/login`, `/register`, `/forgot-password`)
- **Desktop (`lg` ke atas — Split-Screen 50:50):**
  - **Panel Kiri (`50%`):** Kanvas gelap (`--background`), konten form dipusatkan secara vertikal & horizontal dengan lebar maksimum nyaman (`max-w-md` / sekitar `400–440px`) dan *padding* lapang agar alur baca tidak melebar.
  - **Panel Kanan (`50%`):** Latar ungu utama (`#925FE2`) dengan aksen bentuk organik lembut beropasitas (`#9C6FE4` `60%` / variasi lembut), teks sambutan **HRM Sakma**, dan ruang ilustrasi bertema HRM di bagian bawah.
  - **Catatan Form Panjang (`/register`):** Karena memiliki 4 kolom input, pastikan panel kiri tetap proporsional dan nyaman digulir secara vertikal pada layar laptop beresolusi pendek (mis. `1366×768`) tanpa memotong tombol utama.
- **Mobile & Tablet Kecil (`< lg`):**
  - Panel kanan disembunyikan (`hidden lg:flex`) atau diringkas menjadi penanda merek **HRM Sakma** yang ringan di bagian atas form agar fokus penuh pada pengisian form.
  - Gunakan *padding* samping minimal `px-4 sm:px-6` dan tombol selebar penuh (`w-full`).

### 4.2 Halaman Sambutan (`/dashboard`)
- **Header / Navbar Ringkas:**
  - Kiri: Nama/logo teks **HRM Sakma**.
  - Kanan: Tombol **Keluar** (varian *destructive/outline* atau *secondary* dengan penekanan yang jelas).
- **Area Konten Utama:**
  - Latar kanvas gelap (`--background`) dengan lebar konten nyaman (`max-w-4xl mx-auto`).
  - Sapaan utama: **`"Selamat datang, [Nama Lengkap]"`**.
  - **Kartu Info Akun (`--card` `#333437`):** Menampilkan **Email** pengguna dan **Badge Role `Karyawan`** dengan kontras jelas.
  - Di mobile, elemen header dan isi kartu ditata ulang secara fleksibel agar tidak meluap ke samping.

---

## 5. Aturan Komponen (shadcn/ui)

Semua komponen dibangun di atas **shadcn/ui** dan disesuaikan agar seragam dengan tema gelap-ungu:

### 5.1 Input (Teks, Email, & Kata Sandi)
- **Bentuk Rounded (Bukan Underline Mentah):** Berbeda dari gaya *underline* tipis pada referensi, gunakan kotak penuh bersudut membulat (`rounded-lg` atau `rounded-xl`) dengan latar `var(--input-bg)` (`#25262B`) dan border `--input`.
- **Label:** Wajib selalu tampil di atas input (`<label>`), terhubung dengan `htmlFor`/`id`.
- **Kolom Kata Sandi:** Dilengkapi tombol ikon mata (*show/hide*) di sisi kanan dalam kotak input, dapat difokuskan via keyboard (`Tab`), dan memiliki `aria-label` yang jelas (mis. `"Tampilkan kata sandi"` / `"Sembunyikan kata sandi"`).
- **Styling Autofill Browser (Mode Gelap):** Wajib menambahkan aturan CSS khusus agar browser (Chrome/Edge/Safari) tidak mengubah latar input menjadi putih atau biru pucat saat *autofill*:
  ```css
  input:-webkit-autofill,
  input:-webkit-autofill:hover,
  input:-webkit-autofill:focus,
  input:-webkit-autofill:active {
    -webkit-box-shadow: 0 0 0 1000px var(--input-bg) inset !important;
    -webkit-text-fill-color: #FFFFFF !important;
    caret-color: #FFFFFF;
    transition: background-color 5000s ease-in-out 0s;
  }
  ```
- **State Interaktif Input:**
  - *Default:* Border `--input`, teks `#FFFFFF`, *placeholder* `--muted-foreground`.
  - *Hover:* Border sedikit lebih terang.
  - *Focus-visible:* Border `--ring` (`#925FE2`) + *ring* lembut agar mudah terlihat saat navigasi keyboard.
  - *Error:* Border `--destructive` + pesan *inline* berwarna `--destructive-text` (`#F87171`) di bawah input.
  - *Disabled:* Opasitas diturunkan (`opacity-60`), kursor `not-allowed`.

### 5.2 Button
- **Radius:** Bersudut membulat (`rounded-lg` atau `rounded-xl`), tinggi nyaman (`h-11` untuk aksi utama form).
- **Varian:**
  - **Primary (Utama):** Latar `#925FE2`, teks `#FFFFFF` (`font-semibold`). Saat *hover*, gunakan `--primary-hover` (`#7E4AD4`) yang sedikit lebih gelap agar kontras teks putih tetap kuat. Dipakai untuk **Masuk**, **Daftar**, dan **Kirim Tautan Atur Ulang**.
  - **Secondary (Sekunder):** Latar `#333437`, teks `#FFFFFF`, border halus. Saat *hover*, latar sedikit lebih terang. Dipakai untuk tombol navigasi sekunder seperti **Daftar** di bagian bawah `/login`.
  - **Destructive / Outline (Keluar):** Untuk tombol **Keluar** di `/dashboard`, gunakan varian *outline* dengan aksen border/teks `--destructive` (atau *destructive* saat *hover*) agar jelas menandakan aksi mengakhiri sesi tanpa terlalu mendominasi halaman.
- **State Loading:** Saat proses kirim berlangsung, tombol otomatis `disabled`, menampilkan ikon spinner (`Loader2` berputar dari Lucide), dan mencegah *double submit*.

### 5.3 Checkbox (`"Ingat saya"`)
- Menggunakan komponen `Checkbox` shadcn/ui dengan radius halus (`rounded`), border `--input`.
- Saat dicentang (*checked*), latar berubah menjadi `#925FE2` dengan ikon centang `#FFFFFF`.
- Label `"Ingat saya"` dapat diklik langsung untuk mengubah status centang dan mendukung *focus-visible* keyboard (`Space`).

### 5.4 Alert / Banner Feedback
- Digunakan untuk pesan error umum (HTTP `401`, `429`, `500`, koneksi terputus) dan pesan sukses netral (`/forgot-password`).
- Radius `rounded-lg`/`rounded-xl` dengan padding cukup (`px-4 py-3`), ikon indikator dari Lucide di sisi kiri, dan teks `text-sm`.
- **Error Banner:** Latar `--destructive-surface`, border `border-destructive/40`, teks `--destructive-text` (`#F87171`).
- **Success Banner:** Latar `--success-surface`, border `border-success/40`, teks `--success-text` (`#4ADE80`).

### 5.5 Badge Role (`Karyawan`)
- Menggunakan komponen `Badge` shadcn/ui berbentuk pil (`rounded-full`) dengan ukuran ringkas (`text-xs font-medium px-3 py-1`).
- Warna: latar ungu transparan (`bg-primary/20`), border halus (`border-primary/40`), dan teks terang (`#FFFFFF` atau ungu sangat muda) agar tetap elegan dan kontras di atas kartu `#333437`.

### 5.6 Ringkasan State Interaktif Komponen

| State | Perilaku Visual |
| :--- | :--- |
| **Default** | Tampilan tenang sesuai token tema gelap-ungu |
| **Hover** | Perubahan latar/border halus (tanpa pergeseran layout) |
| **Focus-visible** | *Focus ring* ungu `#925FE2` yang jelas untuk navigasi keyboard |
| **Disabled** | Opasitas `50%–60%`, tidak dapat diklik (`pointer-events-none` / `cursor-not-allowed`) |
| **Loading** | Tombol terkunci dengan indikator putar (`Loader2`) |
| **Error** | Aksen `--destructive` pada border input dan pesan *inline* / *banner* error |
| **Success** | Aksen `--success` pada *banner* sukses (khususnya `/forgot-password`) |

---

## 6. Ikon & Aset Ilustrasi

- **Ikon UI:** Gunakan **Lucide Icons** (bawaan shadcn/ui), misalnya:
  - `Eye` / `EyeOff` — ikon tampilkan/sembunyikan kata sandi.
  - `Loader2` — indikator *loading* tombol.
  - `AlertCircle` — ikon *banner* error.
  - `CheckCircle2` — ikon *banner* sukses di `/forgot-password`.
  - `LogOut` — ikon tombol **Keluar** di `/dashboard`.
  - `Mail` / `ShieldCheck` / `User` — ikon pendukung kartu informasi akun di `/dashboard`.
- **Ilustrasi Panel Kanan (Tema HRM):**
  - Sediakan ruang untuk aset gambar eksternal yang disimpan di `frontend/public/images/` (mis. `hrm-illustration.svg` atau `.png`) sehingga mudah diganti di kemudian hari.
  - **Dilarang** menggambar ulang ilustrasi karakter/manusia yang kompleks menggunakan kode SVG manual.
  - Jika file ilustrasi belum tersedia, panel kanan tetap terlihat rapi hanya dengan latar `#925FE2`, layer bentuk organik `#9C6FE4` `60%`, dan teks sambutan **HRM Sakma**.
