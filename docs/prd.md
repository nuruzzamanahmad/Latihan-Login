# Product Requirements Document (PRD) — Modul Autentikasi HRM Sakma

| Atribut | Detail |
| :--- | :--- |
| **Produk** | **HRM Sakma** |
| **Repositori (Monorepo)** | `latihan-login` *(keterangan "latihan" hanya berlaku di dokumentasi internal; tidak boleh muncul pada teks atau tampilan UI aplikasi)* |
| **Frontend (`frontend/`)** | React + Vite + Tailwind CSS + shadcn/ui (dikerjakan tim FE) |
| **Backend (`backend/`)** | Laravel + SQL (dikerjakan tim BE / Azka) |
| **Bahasa UI & Feedback** | Bahasa Indonesia penuh |
| **Target Perangkat** | Desktop-first, tetap responsif di mobile |
| **Status Dokumen** | v1.1 — Final |

> **Catatan Visual:** Detail visual seperti palet warna, tipografi, gaya input (*rounded*), serta efek *hover/focus* tidak dibahas dalam dokumen ini dan diatur terpisah di `docs/design.md`.

---

## 1. Ringkasan & Tujuan Produk

Dokumen ini mendefinisikan kebutuhan produk untuk **modul autentikasi** pada aplikasi **HRM Sakma** di repositori monorepo `latihan-login`.

Tujuan utama modul ini:
- Menyediakan alur masuk (`/login`), pendaftaran akun baru (`/register`), permintaan atur ulang kata sandi (`/forgot-password` — *dummy state*), dan halaman sambutan terproteksi (`/dashboard`).
- Menjamin pengalaman pengguna yang jelas, konsisten, dan sepenuhnya berbahasa Indonesia di sisi Frontend.
- Membangun fondasi autentikasi dan manajemen sesi yang aman di sisi Backend agar siap dikembangkan ke fitur HRM berikutnya.

> **Penting:** Kata *"latihan"* atau *"simulasi"* hanya digunakan di dalam dokumentasi (PRD/README) dan **dilarang** dimunculkan pada label, pesan feedback, judul halaman, atau elemen tampilan UI aplikasi mana pun.

---

## 2. Ruang Lingkup

### 2.1 Termasuk Ruang Lingkup (*In Scope*)
1. **`/login` (Halaman Masuk)**
   - Input **Email** (wajib).
   - Input **Kata Sandi** (wajib, default tersembunyi, dilengkapi ikon mata untuk tampilkan/sembunyikan).
   - Checkbox **"Ingat saya"**: Frontend hanya mengirim boolean `remember: true/false` ke Backend (**dilarang** menyimpan email atau kata sandi di `localStorage`). Backend mengatur durasi sesi/cookie aman sesuai nilai `remember`.
   - Tautan **"Lupa kata sandi?"** → mengarah ke `/forgot-password`.
   - Tombol **"Masuk"**.
   - Tautan/tombol **"Daftar"** → mengarah ke `/register`.
   - Validasi kata sandi di halaman Login cukup **wajib diisi**, tanpa memblokir dengan aturan kompleksitas baru agar akun lama tetap dapat masuk.

2. **`/register` (Halaman Daftar)**
   - Semua input wajib diisi: **Nama Lengkap**, **Email**, **Kata Sandi** (default tersembunyi + ikon mata), dan **Konfirmasi Kata Sandi** (default tersembunyi + ikon mata).
   - **Tanpa** input `Username` dan **tanpa** dropdown `Role` (role default `Karyawan` ditetapkan otomatis oleh Backend di database).
   - Aturan kata sandi: minimal **8 karakter**, maksimal **72 karakter**, wajib mengandung kombinasi **huruf, angka, dan simbol** (contoh simbol: `!@#$%^&*`). Konfirmasi kata sandi harus cocok.
   - Alur sukses: **auto-login** — setelah data valid, Backend menyimpan akun sekaligus menerbitkan sesi/token login baru, lalu Frontend langsung mengarahkan pengguna ke `/dashboard`.
   - Tautan kembali **"Sudah punya akun? Masuk"** → mengarah ke `/login`.

3. **`/forgot-password` (Halaman Lupa Kata Sandi — UI & *Dummy State*)**
   - Teks penjelasan singkat agar pengguna memasukkan email yang terhubung ke akunnya.
   - Input **Email** (wajib, format email standar).
   - Tombol **"Kirim Tautan Atur Ulang"**.
   - Jika format email valid dan dikirim, tampilkan pesan sukses netral (*dummy state* untuk fase ini, belum mengirim email SMTP asli). *Catatan: untuk fase ini, proses submit dummy state cukup ditangani di Frontend (belum memerlukan endpoint SMTP di Backend).*
   - Tautan **"Kembali ke Masuk"** → mengarah ke `/login`.

4. **`/dashboard` (Halaman Sambutan Sederhana — *Protected Route*)**
   - Jika pengguna belum memiliki sesi login yang valid dan mengakses `/dashboard`, otomatis arahkan ke `/login`.
   - Berisi:
     - Header/navbar ringkas bertuliskan **HRM Sakma**.
     - Sapaan **`"Selamat datang, [Nama Lengkap]"`**.
     - Kartu informasi akun singkat: **Email** dan *badge* role **Karyawan**.
     - Tombol **"Keluar"** (*Logout*) yang mengakhiri/mencabut sesi di Backend lalu mengarahkan pengguna kembali ke `/login`.

### 2.2 Di Luar Ruang Lingkup (*Out of Scope*)
- Pengiriman email SMTP asli dan verifikasi kepemilikan email.
- Halaman `/reset-password` (form pembuatan kata sandi baru dari tautan email). *Catatan: rancangan `/forgot-password` harus tetap mudah diperluas untuk fitur ini nanti tanpa merombak struktur yang ada.*
- Login Google/SSO dan verifikasi OTP.
- Pemilihan `Role` oleh pengguna saat pendaftaran.
- Fitur dashboard HRM kompleks (grafik, tabel absensi, cuti, *payroll*).

---

## 3. Peran Pengguna

| Role | Penetapan | Deskripsi & Hak Akses (Fase Ini) |
| :--- | :--- | :--- |
| **Karyawan** *(default)* | Otomatis oleh Backend saat registrasi | Dapat mendaftar, masuk, meminta tautan atur ulang kata sandi (*dummy state*), mengakses `/dashboard` miliknya sendiri, dan keluar (*logout*). |

> Frontend tidak mengirimkan maupun menentukan nilai `role` saat pendaftaran. Segala penetapan role dilakukan sepenuhnya oleh Backend di sisi server.

---

## 4. Daftar Fitur & Alur Pengguna (*User Flow*)

### 4.1 Daftar Fitur per Halaman

| Rute | Nama Halaman | Status Akses | Aksi Utama |
| :--- | :--- | :--- | :--- |
| `/` | Rute Akar | *Redirect* | Otomatis mengarahkan ke `/dashboard` jika sesi valid, atau ke `/login` jika belum login. |
| `/login` | Masuk | *Guest Route* | Login dengan email & kata sandi, toggle *Ingat saya*, toggle visibilitas kata sandi, navigasi ke `/register` dan `/forgot-password`. |
| `/register` | Daftar | *Guest Route* | Registrasi akun baru (role default `Karyawan`), validasi kompleksitas kata sandi, toggle visibilitas kata sandi, *auto-login* ke `/dashboard`. |
| `/forgot-password` | Lupa Kata Sandi | *Guest Route* | Validasi format email, tampilkan pesan sukses netral (*dummy state* di Frontend, belum perlu endpoint SMTP di Backend), kembali ke `/login`. |
| `/dashboard` | Dasbor Sambutan | Terproteksi | Tampilkan sapaan `[Nama Lengkap]`, email, *badge* `Karyawan`, dan tombol **Keluar** yang mencabut sesi di Backend. |

### 4.2 Diagram Alur Pengguna

```mermaid
flowchart TD
    A["Pengguna membuka /"] --> B{"Sesi login valid?"}
    B -- "Tidak" --> C["/login (Halaman Masuk)"]
    B -- "Ya" --> G["/dashboard (Sambutan & Info Akun)"]

    C -- "Tautan 'Daftar'" --> D["/register (Halaman Daftar)"]
    D -- "Sudah punya akun? Masuk" --> C
    D -- "Submit valid (auto-login)" --> G

    C -- "Tautan 'Lupa kata sandi?'" --> E["/forgot-password"]
    E -- "Kirim email valid (dummy state)" --> F["Pesan sukses netral"]
    F -- "Kembali ke Masuk" --> C
    E -- "Kembali ke Masuk" --> C

    C -- "Submit valid" --> G
    G -- "Klik 'Keluar' (cabut sesi di BE)" --> C
```

### 4.3 Ringkasan Perilaku *Protected Route* & *Guest Route*
- Saat pengguna mengakses rute akar `/`, sistem mengarahkan ke `/dashboard` jika sesi valid, atau ke `/login` jika belum memiliki sesi.
- **Protected Route:** Saat pengguna yang **belum login** membuka `/dashboard`, sistem langsung mengalihkan (*redirect*) ke `/login`.
- **Guest Route:** Pengguna yang **sudah login** tidak dapat membuka `/login`, `/register`, atau `/forgot-password` dan otomatis diarahkan ke `/dashboard`.
- Saat pengguna berhasil **Daftar** (`/register`), Backend membuat akun dan langsung membuat sesi login sehingga pengguna tiba di `/dashboard` tanpa perlu mengisi ulang form `/login`.
- Saat pengguna menekan **Keluar** di `/dashboard`, Backend mencabut sesi/token yang aktif, lalu Frontend mengarahkan pengguna ke `/login`.

---

## 5. Aturan Validasi Input & Tabel Pesan Feedback

### 5.1 Aturan Validasi Input

| Halaman | Kolom | Wajib | Aturan Validasi |
| :--- | :--- | :---: | :--- |
| `/login` | Email | Ya | Di-*trim* dan dinormalisasi ke huruf kecil (*lowercase*). Format email standar `nama@domain.ekstensi` tanpa spasi. Berlaku untuk semua domain valid (mis. `@gmail.com`, `@yahoo.com`, `@outlook.com`, `@perusahaan.com`); **jangan** dikunci ke satu domain saja. |
| `/login` | Kata Sandi | Ya | Tidak di-*trim*. Cukup tidak boleh kosong (tanpa aturan kompleksitas baru agar akun lama tetap bisa masuk). |
| `/login` | Ingat saya | Tidak | Boolean (`true`/`false`), default `false`. Dikirim ke Backend; **dilarang** menyimpan kredensial di `localStorage`. |
| `/register` | Nama Lengkap | Ya | Tidak boleh kosong (di-*trim* dari spasi berlebih di awal/akhir), panjang wajar **2–100 karakter**. |
| `/register` | Email | Ya | Di-*trim* dan dinormalisasi ke huruf kecil (*lowercase*). Format email standar `nama@domain.ekstensi` tanpa spasi, berlaku untuk semua domain valid, dan harus unik (belum terdaftar). |
| `/register` | Kata Sandi | Ya | Tidak di-*trim*. Minimal **8 karakter**, maksimal **72 karakter**, wajib kombinasi **huruf** (huruf besar **atau** kecil; tidak mewajibkan keduanya), **angka**, dan **simbol** (contoh: `!@#$%^&*`). |
| `/register` | Konfirmasi Kata Sandi | Ya | Tidak di-*trim*. Harus sama persis dengan kolom **Kata Sandi**. |
| `/forgot-password` | Email | Ya | Di-*trim* dan dinormalisasi ke huruf kecil (*lowercase*). Format email standar `nama@domain.ekstensi` tanpa spasi; berlaku untuk semua domain valid. |

### 5.2 Tabel Skenario & Pesan Feedback (Bahasa Indonesia)

| Skenario | HTTP Status (BE) | Lokasi Tampilan | Pesan Feedback |
| :--- | :---: | :--- | :--- |
| Input wajib kosong | `422` (jika via BE) | *Inline* di bawah input | `"[Nama kolom] wajib diisi."` |
| Format email tidak valid | `422` | *Inline* di bawah input Email | `"Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com"` |
| Kata sandi Register < 8 karakter | `422` | *Inline* di bawah Kata Sandi | `"Kata sandi minimal 8 karakter."` |
| Kata sandi Register > 72 karakter | `422` | *Inline* di bawah Kata Sandi | `"Kata sandi maksimal 72 karakter."` |
| Kata sandi Register kurang kompleks (tidak mengandung huruf, angka, dan simbol) | `422` | *Inline* di bawah Kata Sandi | `"Kata sandi wajib mengandung kombinasi huruf, angka, dan simbol (contoh: !@#$%^&*)."` |
| Konfirmasi kata sandi tidak cocok | `422` | *Inline* di bawah Konfirmasi Kata Sandi | `"Konfirmasi kata sandi tidak cocok."` |
| Email sudah terdaftar saat Register | `409` / `422` | *Inline* di bawah Email atau *banner* error | `"Email sudah terdaftar. Gunakan email lain atau silakan masuk."` |
| Email atau kata sandi salah saat Login | `401` | *Banner* error umum (netral) | `"Email atau kata sandi salah."` |
| Permintaan lupa kata sandi terkirim (*dummy state*) | — | *Banner*/pesan sukses netral | `"Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam."` |
| Terlalu banyak percobaan *(wajib di BE sebelum rilis)* | `429` | *Banner* error umum | `"Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit."` |
| Koneksi terputus / server tidak merespons | — *(network error)* | *Banner* error umum | `"Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi."` |
| Error internal server | `500` | *Banner* error umum | `"Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."` |

> Pesan pada skenario Login gagal (`401`) dan Lupa Kata Sandi terkirim sengaja dibuat **netral** agar tidak membocorkan apakah suatu email terdaftar atau bagian kredensial mana yang salah.

---

## 6. State UI Fungsional & Kebutuhan Non-Fungsional

### 6.1 Empat State UI Wajib (di Setiap Form/Halaman)

| State | Perilaku yang Diharapkan |
| :--- | :--- |
| **Normal** | Form tampil siap diisi, tombol utama aktif sesuai kebutuhan, belum ada pesan error atau sukses. Pada halaman `/dashboard`, data pengguna tampil lengkap. |
| **Loading** | Saat permintaan dikirim ke Backend (atau proses *submit* `/forgot-password`), tombol utama dikunci (*disabled*) dan menampilkan indikator proses untuk mencegah *double submit*. Pada `/dashboard`, tampilkan status pemuatan saat mengecek sesi atau memproses *logout*. |
| **Error** | Menampilkan pesan error berbahasa Indonesia secara jelas: *inline* di bawah input terkait untuk kesalahan validasi kolom, dan/atau *banner* error umum untuk kesalahan autentikasi, koneksi, batas percobaan (`429`), atau error server (`500`). |
| **Sukses** | Pada `/login` dan `/register`, pengguna langsung diarahkan ke `/dashboard` (*auto-login* untuk registrasi). Pada `/forgot-password`, form menampilkan pesan sukses netral. |

### 6.2 Kebutuhan Non-Fungsional
- **Bahasa:** Seluruh teks antarmuka, label, *placeholder*, tombol, tautan, dan pesan feedback wajib menggunakan **Bahasa Indonesia** yang baik dan konsisten.
- **Responsivitas:** Diutamakan untuk tampilan **desktop**, namun tetap nyaman digunakan, tidak terpotong, dan dapat dioperasikan dengan baik di layar **mobile**.
- **Aksesibilitas Dasar:**
  - Setiap input wajib memiliki `<label>` yang terhubung dengan benar (tidak hanya mengandalkan *placeholder*).
  - Ikon mata (tampilkan/sembunyikan kata sandi) dapat diakses menggunakan keyboard dan memiliki label aksesibilitas (`aria-label`).
  - Seluruh alur form, checkbox, tautan, dan tombol dapat dinavigasi menggunakan keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`).
  - Pesan error dan sukses terhubung secara semantik agar mudah dikenali pengguna.
- **Ekstensibilitas:** Struktur halaman `/forgot-password` disiapkan agar di fase mendatang dapat dihubungkan ke endpoint pengiriman email nyata dan halaman `/reset-password` tanpa merombak struktur komponen utama.

---

## 7. Prinsip Keamanan Dasar Backend

Bagian ini merupakan panduan umum bagi tim Backend. Detail *endpoint*, format *request/response*, serta skema database dilengkapi terpisah oleh Azka di **`docs/api-contract.md`** dan **`docs/erd.md`**.

1. **Validasi Ganda di Backend:** Backend wajib memvalidasi ulang seluruh input (format email, kewajiban kolom, aturan kata sandi registrasi, dan konfirmasi kata sandi) meskipun sudah divalidasi di Frontend.
2. **Hashing Kata Sandi:** Kata sandi wajib disimpan dalam bentuk *hash* yang kuat menggunakan **bcrypt** atau **Argon2** (dilarang menyimpan *plain text*).
3. **Proteksi Data Sensitif pada Response:** Backend dilarang mengembalikan kata sandi, *hash* kata sandi, maupun detail *stack trace* / error internal ke Frontend.
4. **Manajemen Sesi Aman:** Gunakan mekanisme sesi/autentikasi aman (misalnya cookie `HttpOnly` yang sesuai atau Laravel Sanctum). Pengaturan checkbox **"Ingat saya"** (`remember: true/false`) dikendalikan di Backend untuk menentukan masa berlaku sesi/cookie.
5. **Pencabutan Sesi saat Logout:** Endpoint *logout* wajib mengakhiri dan mencabut sesi/token aktif di sisi server, bukan sekadar menghapus state di Frontend.
6. **Rate Limiting:** Wajib diterapkan di sisi Backend sebelum rilis selesai pada *endpoint* autentikasi (khususnya Login dan Register) dan kembalikan HTTP `429` jika batas terlampaui.
7. **Penetapan Role oleh Server:** Nilai role default **`Karyawan`** wajib ditetapkan secara otomatis oleh Backend saat pendaftaran akun baru; abaikan nilai `role` apa pun jika dikirim dari *client*.
8. **Pesan Netral:** Pertahankan pesan error Login yang netral (`"Email atau kata sandi salah."`) untuk mencegah enumerasi akun.

---

## 8. Kriteria Selesai (*Acceptance Criteria*)

### 8.1 Umum & Navigasi
- [ ] Tidak ada kata `"latihan"` atau `"simulasi"` pada seluruh teks dan tampilan UI aplikasi.
- [ ] Seluruh label, tombol, tautan, dan pesan feedback menggunakan Bahasa Indonesia.
- [ ] Tampilan rapi dan dapat digunakan di desktop maupun mobile.
- [ ] Semua input memiliki `<label>`, dapat dinavigasi dengan keyboard, dan ikon mata memiliki label aksesibilitas.
- [ ] Keempat state (**Normal**, **Loading**, **Error**, **Sukses**) berfungsi di setiap halaman/form; tombol terkunci saat *loading* untuk mencegah *double submit*.

### 8.2 Halaman `/login`
- [ ] Input Email dan Kata Sandi wajib diisi; validasi kata sandi di Login tidak memblokir akun lama dengan aturan kompleksitas baru.
- [ ] Kata Sandi default tersembunyi dan dapat ditampilkan/disembunyikan lewat ikon mata.
- [ ] Checkbox **"Ingat saya"** hanya mengirim `remember: true/false` ke Backend dan tidak menyimpan email/kata sandi di `localStorage`.
- [ ] Tautan **"Lupa kata sandi?"** mengarah ke `/forgot-password` dan **"Daftar"** mengarah ke `/register`.
- [ ] Kredensial salah (`401`) menampilkan pesan netral `"Email atau kata sandi salah."`.
- [ ] Login berhasil mengarahkan pengguna ke `/dashboard`.

### 8.3 Halaman `/register`
- [ ] Hanya memiliki input **Nama Lengkap**, **Email**, **Kata Sandi**, dan **Konfirmasi Kata Sandi** (tanpa `Username` dan tanpa dropdown `Role`).
- [ ] Validasi email menerima semua domain valid standar (tidak dikunci ke satu domain).
- [ ] Kata Sandi dan Konfirmasi Kata Sandi default tersembunyi dan masing-masing dapat ditampilkan/disembunyikan lewat ikon mata.
- [ ] Kata Sandi divalidasi: tidak di-*trim*, minimal 8 karakter, maksimal 72 karakter, wajib kombinasi huruf (besar atau kecil), angka, dan simbol.
- [ ] Konfirmasi kata sandi harus cocok; jika tidak, muncul pesan error *inline*.
- [ ] Email yang sudah terdaftar (`409`/`422`) menampilkan pesan `"Email sudah terdaftar. Gunakan email lain atau silakan masuk."`.
- [ ] Registrasi berhasil menetapkan role default `Karyawan` di Backend, melakukan *auto-login*, dan langsung mengarahkan pengguna ke `/dashboard`.

### 8.4 Halaman `/forgot-password`
- [ ] Menampilkan penjelasan singkat, input Email wajib, tombol **"Kirim Tautan Atur Ulang"**, dan tautan **"Kembali ke Masuk"**.
- [ ] Validasi format email berjalan sesuai aturan standar.
- [ ] Submit dengan email valid menampilkan pesan sukses netral (*dummy state*) tanpa mengirim email SMTP asli.

### 8.5 Halaman `/dashboard` & Keamanan Backend
- [ ] Akses `/dashboard` tanpa sesi login otomatis mengarahkan pengguna ke `/login`.
- [ ] Menampilkan header/navbar ringkas **HRM Sakma**, sapaan `"Selamat datang, [Nama Lengkap]"`, Email, dan *badge* role **Karyawan**.
- [ ] Tombol **"Keluar"** mencabut sesi/token di Backend dan mengarahkan pengguna ke `/login`; jika *logout* gagal, pengguna tetap berada di `/dashboard` dengan pesan error yang jelas.
- [ ] Jika sesi kedaluwarsa (`401`) saat mengakses `/dashboard` atau endpoint terproteksi, pengguna otomatis diarahkan ke `/login`.
- [ ] Backend memvalidasi ulang input, menyimpan *hash* kata sandi (bcrypt/Argon2), tidak mengembalikan data sensitif/*stack trace*, dan wajib menerapkan *rate limiting* (HTTP `429`) sebelum rilis selesai.
- [ ] Penanganan koneksi terputus dan HTTP `500` menampilkan pesan error ramah dalam Bahasa Indonesia.
