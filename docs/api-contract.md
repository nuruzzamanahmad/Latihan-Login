# API Contract — Modul Autentikasi HRM Sakma

| Atribut | Detail |
| :--- | :--- |
| **Produk** | **HRM Sakma** |
| **Base URL Backend (Lokal)** | `http://localhost:8000` |
| **Origin Frontend (Lokal)** | `http://localhost:5173` |
| **Mekanisme Autentikasi** | Laravel Sanctum SPA Cookie Authentication (`HttpOnly` session cookie + CSRF token) |
| **Format Data** | `application/json` |
| **Bahasa Pesan Feedback** | Bahasa Indonesia |
| **Status Dokumen** | Draft, menunggu persetujuan FE |

> **Acuan Terkait:** Kebutuhan fungsional dan tabel pesan feedback merujuk pada [`docs/prd.md`](./prd.md), serta arah visual merujuk pada [`docs/design.md`](./design.md).
> Kata *"latihan"* atau *"simulasi"* hanya digunakan di dokumentasi internal dan **dilarang** muncul pada response API maupun tampilan UI.

---

## 1. Ringkasan Endpoint

| # | Method | URL | Middleware | Fungsi | Status Sukses |
| :---: | :--- | :--- | :--- | :--- | :---: |
| 1 | `GET` | `/sanctum/csrf-cookie` | Bawaan Sanctum (`web`) | Menginisialisasi cookie `XSRF-TOKEN` & session | `204` |
| 2 | `POST` | `/api/register` | `guest` *(JSON `403`)*, `throttle:register` | Mendaftarkan akun baru (role `Karyawan`) & *auto-login* | `201` |
| 3 | `POST` | `/api/login` | `guest` *(JSON `403`)*, `throttle:login` | Masuk dengan email & kata sandi | `200` |
| 4 | `GET` | `/api/user` | `auth:sanctum` | Mengambil profil pengguna yang sedang login | `200` |
| 5 | `POST` | `/api/logout` | `auth:sanctum` | Mengakhiri & mencabut sesi aktif di server | `200` |
| 6 | `POST` | `/api/forgot-password` | `throttle:forgot-password` | Permintaan atur ulang kata sandi (respons netral, tanpa SMTP) | `200` |

> **Catatan `statefulApi()`:** Seluruh endpoint di `routes/api.php` tidak menggunakan alias middleware `"stateful"`. Dukungan cookie session & CSRF untuk SPA diaktifkan secara global pada group `api` melalui `$middleware->statefulApi();` di `bootstrap/app.php`.

---

## 2. Konvensi Umum & Keamanan

### 2.1 Autentikasi, Cookie, & CSRF
- Autentikasi menggunakan **Laravel Sanctum SPA Authentication** berbasis session cookie (`HttpOnly`, `SameSite=lax`).
- Durasi sesi normal: **`SESSION_LIFETIME=120`** (120 menit).
- Durasi remember cookie (`remember: true` saat login): **30 hari**.
- Frontend **dilarang** menyimpan email, kata sandi, atau token autentikasi di `localStorage` / `sessionStorage`.
- Setiap request dari Frontend wajib menyertakan kredensial cookie:
  - `fetch`: `credentials: 'include'` dan kirim header `X-XSRF-TOKEN` (nilai cookie `XSRF-TOKEN` yang di-decode dari URL encoding) pada setiap `POST`.
  - `axios`: wajib mengatur **`withCredentials: true`** **dan** **`withXSRFToken: true`**.
- Sebelum mengirim request `POST` pertama (mis. `register` atau `login`), Frontend wajib memanggil `GET /sanctum/csrf-cookie` terlebih dahulu.
- **Penanganan `419` (CSRF Token Mismatch):** Jika salah satu endpoint `POST` mengembalikan HTTP `419`, Frontend wajib memanggil ulang `GET /sanctum/csrf-cookie`, lalu **mencoba ulang request `POST` tersebut sekali lagi**.
- **Konsistensi Hostname Lokal:** Gunakan `localhost` secara konsisten pada Frontend (`http://localhost:5173`) dan Backend (`http://localhost:8000`). Jangan mencampur `localhost` dengan `127.0.0.1` agar cookie session dan CSRF tetap terkirim.

### 2.2 Header Standar

| Header | Wajib | Nilai | Keterangan |
| :--- | :---: | :--- | :--- |
| `Accept` | Ya | `application/json` | Memastikan Laravel selalu mengembalikan JSON (bukan redirect HTML). |
| `Content-Type` | Ya *(untuk `POST` dengan body)* | `application/json` | Format payload request. |
| `X-XSRF-TOKEN` | Ya *(untuk `POST`)* | `<nilai cookie XSRF-TOKEN>` | Perlindungan CSRF pada request stateful Sanctum. |

### 2.3 Normalisasi & Aturan Input
- **Email:** Wajib di-*trim* dan diubah ke huruf kecil (*lowercase*) di Frontend maupun Backend, maksimal **255 karakter**. Berlaku untuk semua domain email valid (tidak dikunci ke satu domain).
- **Nama Lengkap (`name`):** Di-*trim*, panjang **2–100 karakter**.
- **Kata Sandi (`password`):** **Tidak** di-*trim*.
  - Pada **`/api/register`**: minimal **8 karakter**, maksimal **72 karakter dan maksimal 72 byte** (batas algoritma bcrypt), wajib mengandung kombinasi **huruf** (besar atau kecil), **angka**, dan **simbol** (definisi simbol: **karakter selain huruf, angka, dan spasi** — contoh regex `/[^A-Za-z0-9\s]/`), serta cocok dengan `password_confirmation`.
  - Pada **`/api/login`**: cukup wajib diisi (tanpa validasi kompleksitas baru agar akun lama tetap dapat masuk).
- **Urutan Validasi & Duplikat Email (`register`):** Backend wajib menjalankan **validasi format & aturan input terlebih dahulu (`422`)**, baru kemudian memeriksa **duplikat email (`409`)** — termasuk menangani pelanggaran *unique constraint* di database (mis. akibat *race condition*) sebagai HTTP **`409 Conflict`**.
- **Role (`role`):** Selalu ditetapkan secara otomatis oleh Backend dengan nilai default **`Karyawan`**. Nilai `role` apa pun yang dikirim dari request client wajib diabaikan.
- **Konvensi Nama Field:** JSON API menggunakan **`password_confirmation`** (*snake_case*, konvensi Laravel). Di sisi Frontend (`authService.ts`), field `passwordConfirmation` perlu dipetakan ke `password_confirmation` saat mengirim request register, dan key error `password_confirmation` dipetakan kembali ke `passwordConfirmation` untuk tampilan form.

### 2.4 Objek Profil Pengguna (`user`)
Semua endpoint yang mengembalikan data pengguna menggunakan *wrapper* `user`:

```json
{
  "user": {
    "id": 1,
    "name": "Budi Santoso",
    "email": "budi@sakma.id",
    "role": "Karyawan"
  }
}
```

Field sensitif seperti `password` dan `remember_token` **tidak boleh** dikembalikan pada response mana pun.

### 2.5 Ringkasan HTTP Status Code

| Status | Arti | Penggunaan |
| :---: | :--- | :--- |
| `200 OK` | Sukses | `login`, `user`, `logout`, `forgot-password` |
| `201 Created` | Resource dibuat | `register` (akun baru berhasil dibuat & sesi aktif) |
| `204 No Content` | Sukses tanpa body | `/sanctum/csrf-cookie` |
| `401 Unauthorized` | Belum terautentikasi / kredensial salah | `login` gagal, `user` atau `logout` tanpa sesi valid |
| `403 Forbidden` | Sudah login pada guest route | Pengguna yang sudah memiliki sesi aktif memanggil `login` atau `register` (bukan redirect) |
| `409 Conflict` | Konflik data | `register` dengan email yang sudah terdaftar (termasuk pelanggaran `unique` DB) |
| `419 Page Expired` | CSRF token tidak valid / kedaluwarsa | Semua endpoint `POST` (`register`, `login`, `logout`, `forgot-password`) |
| `422 Unprocessable Entity` | Validasi gagal | Format email tidak valid, panjang email > 255, field wajib kosong, aturan password tidak terpenuhi, konfirmasi password tidak cocok |
| `429 Too Many Requests` | Melebihi batas percobaan | *Rate limit* terlampaui pada `login`, `register`, atau `forgot-password` |
| `500 Internal Server Error` | Kesalahan server | Error internal tak terduga (tanpa *stack trace*) |

### 2.6 Format Error Standar & Pemetaan di Frontend

**Error umum (`401`, `403`, `419`, `429`, `500`):**
```json
{
  "message": "Pesan error berbahasa Indonesia."
}
```

**Error validasi / konflik field (`409`, `422`):**
```json
{
  "message": "Pesan ringkas berbahasa Indonesia.",
  "errors": {
    "nama_field": [
      "Pesan error spesifik untuk field ini."
    ]
  }
}
```

> **Pemetaan `fieldErrors` di Frontend:** Frontend mengambil elemen pertama **`errors[field][0]`** dari response Backend untuk mengisi `fieldErrors` pada `AuthApiError` (dengan memetakan key `password_confirmation` ke `passwordConfirmation`).

---

## 3. Detail Spesifikasi Endpoint

### 3.1 Ambil CSRF Cookie
Inisialisasi cookie `XSRF-TOKEN` dan session sebelum request mutasi (`POST`).

- **Method & URL:** `GET /sanctum/csrf-cookie`
- **Middleware:** Bawaan Laravel Sanctum (`web`)
- **Request Headers:**
  ```http
  Accept: application/json
  ```
- **Request Body:** *Tidak ada*
- **Response Sukses — `204 No Content`:**
  - Body kosong.
  - Header `Set-Cookie` berisi `XSRF-TOKEN` dan session cookie Laravel (`HttpOnly`).
- **Response Error:**
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

### 3.2 Register (Auto-Login)
Mendaftarkan pengguna baru dengan role default `Karyawan`, menyimpan kata sandi dalam bentuk hash (bcrypt/Argon2), dan langsung membuat session login baru (*auto-login*).

- **Method & URL:** `POST /api/register`
- **Middleware:** `guest` *(mengembalikan JSON `403`, bukan redirect)*, `throttle:register` *(5 request / menit per IP)* — berjalan di atas group `api` dengan `statefulApi()`.
- **Request Headers:**
  ```http
  Accept: application/json
  Content-Type: application/json
  X-XSRF-TOKEN: <nilai cookie XSRF-TOKEN>
  ```
- **Request Body:**
  ```json
  {
    "name": "Budi Santoso",
    "email": "budi@sakma.id",
    "password": "Password1!",
    "password_confirmation": "Password1!"
  }
  ```
  | Field | Tipe | Wajib | Aturan |
  | :--- | :--- | :---: | :--- |
  | `name` | `string` | Ya | Di-*trim*, 2–100 karakter. |
  | `email` | `string` | Ya | Di-*trim*, *lowercase*, format email standar, maks. **255 karakter**, unik. |
  | `password` | `string` | Ya | Tidak di-*trim*, 8–72 karakter **dan maks. 72 byte**, wajib kombinasi huruf + angka + simbol (selain huruf, angka, dan spasi). |
  | `password_confirmation` | `string` | Ya | Tidak di-*trim*, harus sama persis dengan `password`. |

  > - Nilai `role` yang mungkin dikirim oleh client **diabaikan**; Backend selalu menyimpan `role = 'Karyawan'`.
  > - Urutan pengecekan di Backend: validasi seluruh field terlebih dahulu (`422`), baru cek duplikat email (`409`), termasuk menangkap pelanggaran *unique constraint* di database.

- **Response Sukses — `201 Created`:**
  - Backend membuat session baru (`Auth::login($user)` dan `session()->regenerate()`).
  ```json
  {
    "message": "Pendaftaran berhasil.",
    "user": {
      "id": 1,
      "name": "Budi Santoso",
      "email": "budi@sakma.id",
      "role": "Karyawan"
    }
  }
  ```
- **Response Error:**
  - **`403 Forbidden` (Pengguna sudah login — bukan redirect):**
    ```json
    {
      "message": "Anda sudah masuk."
    }
    ```
  - **`409 Conflict` (Email sudah terdaftar / pelanggaran `unique` database):**
    ```json
    {
      "message": "Email sudah terdaftar. Gunakan email lain atau silakan masuk.",
      "errors": {
        "email": [
          "Email sudah terdaftar. Gunakan email lain atau silakan masuk."
        ]
      }
    }
    ```
  - **`419 Page Expired` (CSRF token tidak valid / kedaluwarsa):**
    - FE wajib memanggil ulang `GET /sanctum/csrf-cookie`, lalu mencoba sekali lagi.
    ```json
    {
      "message": "Sesi keamanan kedaluwarsa. Silakan coba lagi."
    }
    ```
  - **`422 Unprocessable Entity` (Validasi gagal):**
    ```json
    {
      "message": "Data yang dikirim tidak valid.",
      "errors": {
        "name": [
          "Nama lengkap wajib diisi."
        ],
        "email": [
          "Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com"
        ],
        "password": [
          "Kata sandi wajib mengandung kombinasi huruf, angka, dan simbol (contoh: !@#$%^&*)."
        ],
        "password_confirmation": [
          "Konfirmasi kata sandi tidak cocok."
        ]
      }
    }
    ```
    *(Pesan error untuk `password` menyesuaikan pelanggaran: `"Kata sandi minimal 8 karakter."`, `"Kata sandi maksimal 72 karakter."` / batas 72 byte, atau pesan kompleksitas di atas.)*
  - **`429 Too Many Requests` (Rate limit: > 5 / menit per IP):**
    ```json
    {
      "message": "Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit."
    }
    ```
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

### 3.3 Login
Memverifikasi kredensial email & kata sandi serta membuat session cookie baru. Mendukung opsi `remember` untuk masa berlaku cookie **30 hari**.

- **Method & URL:** `POST /api/login`
- **Middleware:** `guest` *(mengembalikan JSON `403`, bukan redirect)*, `throttle:login` *(5 request / menit per email+IP)* — berjalan di atas group `api` dengan `statefulApi()`.
- **Request Headers:**
  ```http
  Accept: application/json
  Content-Type: application/json
  X-XSRF-TOKEN: <nilai cookie XSRF-TOKEN>
  ```
- **Request Body:**
  ```json
  {
    "email": "budi@sakma.id",
    "password": "Password1!",
    "remember": true
  }
  ```
  | Field | Tipe | Wajib | Aturan |
  | :--- | :--- | :---: | :--- |
  | `email` | `string` | Ya | Di-*trim*, *lowercase*, format email standar, maks. **255 karakter**. |
  | `password` | `string` | Ya | Tidak di-*trim*, wajib diisi (tanpa aturan kompleksitas). |
  | `remember` | `boolean` | Tidak | Default `false`. Dikelola oleh Backend (cookie remember **30 hari** jika `true`). |

- **Response Sukses — `200 OK`:**
  - Backend meregenerasi ID session (`session()->regenerate()`).
  ```json
  {
    "message": "Berhasil masuk.",
    "user": {
      "id": 1,
      "name": "Budi Santoso",
      "email": "budi@sakma.id",
      "role": "Karyawan"
    }
  }
  ```
- **Response Error:**
  - **`401 Unauthorized` (Email atau kata sandi salah — pesan netral):**
    ```json
    {
      "message": "Email atau kata sandi salah."
    }
    ```
  - **`403 Forbidden` (Pengguna sudah login — bukan redirect):**
    ```json
    {
      "message": "Anda sudah masuk."
    }
    ```
  - **`419 Page Expired` (CSRF token tidak valid / kedaluwarsa):**
    - FE wajib memanggil ulang `GET /sanctum/csrf-cookie`, lalu mencoba sekali lagi.
    ```json
    {
      "message": "Sesi keamanan kedaluwarsa. Silakan coba lagi."
    }
    ```
  - **`422 Unprocessable Entity` (Validasi gagal):**
    ```json
    {
      "message": "Data yang dikirim tidak valid.",
      "errors": {
        "email": [
          "Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com"
        ],
        "password": [
          "Kata sandi wajib diisi."
        ]
      }
    }
    ```
  - **`429 Too Many Requests` (Rate limit: > 5 / menit per email+IP):**
    ```json
    {
      "message": "Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit."
    }
    ```
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

### 3.4 Get Authenticated User
Mengambil informasi pengguna yang sedang memiliki sesi aktif. Digunakan oleh Frontend saat inisialisasi aplikasi (`checkSession` / `getSession`) dan proteksi route `/dashboard`.

- **Method & URL:** `GET /api/user`
- **Middleware:** `auth:sanctum` — berjalan di atas group `api` dengan `statefulApi()`.
- **Request Headers:**
  ```http
  Accept: application/json
  ```
- **Request Body:** *Tidak ada*
- **Response Sukses — `200 OK`:**
  ```json
  {
    "user": {
      "id": 1,
      "name": "Budi Santoso",
      "email": "budi@sakma.id",
      "role": "Karyawan"
    }
  }
  ```
- **Response Error:**
  - **`401 Unauthorized` (Belum login atau sesi kedaluwarsa):**
    ```json
    {
      "message": "Sesi tidak valid atau telah berakhir."
    }
    ```
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

### 3.5 Logout
Mengakhiri dan mencabut session aktif di sisi Backend, meng-invalidate session, serta meregenerasi token CSRF.

- **Method & URL:** `POST /api/logout`
- **Middleware:** `auth:sanctum` — berjalan di atas group `api` dengan `statefulApi()`.
- **Request Headers:**
  ```http
  Accept: application/json
  X-XSRF-TOKEN: <nilai cookie XSRF-TOKEN>
  ```
- **Request Body:** *Tidak ada*
- **Response Sukses — `200 OK`:**
  ```json
  {
    "message": "Berhasil keluar."
  }
  ```
- **Response Error:**
  - **`401 Unauthorized` (Sesi sudah tidak valid / belum login):**
    ```json
    {
      "message": "Sesi tidak valid atau telah berakhir."
    }
    ```
  - **`419 Page Expired` (CSRF token tidak valid / kedaluwarsa):**
    - FE wajib memanggil ulang `GET /sanctum/csrf-cookie`, lalu mencoba sekali lagi.
    ```json
    {
      "message": "Sesi keamanan kedaluwarsa. Silakan coba lagi."
    }
    ```
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

### 3.6 Forgot Password Request
Memvalidasi format email dan mengembalikan respons sukses netral agar tidak membocorkan apakah email terdaftar. **Pengiriman email SMTP belum termasuk ruang lingkup fase ini.**

- **Method & URL:** `POST /api/forgot-password`
- **Middleware:** `throttle:forgot-password` *(3 request / menit per IP)* — berjalan di atas group `api` dengan `statefulApi()`.
- **Request Headers:**
  ```http
  Accept: application/json
  Content-Type: application/json
  X-XSRF-TOKEN: <nilai cookie XSRF-TOKEN>
  ```
- **Request Body:**
  ```json
  {
    "email": "budi@sakma.id"
  }
  ```
  | Field | Tipe | Wajib | Aturan |
  | :--- | :--- | :---: | :--- |
  | `email` | `string` | Ya | Di-*trim*, *lowercase*, format email standar, maks. **255 karakter**. |

- **Response Sukses — `200 OK` (Netral):**
  ```json
  {
    "message": "Jika email terdaftar, tautan atur ulang telah dikirim ke email Anda. Periksa kotak masuk atau folder spam."
  }
  ```
- **Response Error:**
  - **`419 Page Expired` (CSRF token tidak valid / kedaluwarsa):**
    - FE wajib memanggil ulang `GET /sanctum/csrf-cookie`, lalu mencoba sekali lagi.
    ```json
    {
      "message": "Sesi keamanan kedaluwarsa. Silakan coba lagi."
    }
    ```
  - **`422 Unprocessable Entity` (Format email tidak valid, kosong, atau > 255 karakter):**
    ```json
    {
      "message": "Data yang dikirim tidak valid.",
      "errors": {
        "email": [
          "Format email tidak valid. Contoh: nama@gmail.com atau nama@perusahaan.com"
        ]
      }
    }
    ```
  - **`429 Too Many Requests` (Rate limit: > 3 / menit per IP):**
    ```json
    {
      "message": "Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit."
    }
    ```
  - **`500 Internal Server Error`:**
    ```json
    {
      "message": "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi."
    }
    ```

---

## 4. Catatan Konfigurasi Backend (Referensi Implementasi)

Bagian ini menjadi checklist konfigurasi saat mulai mengimplementasikan kontrak di folder `backend/`:

- **`bootstrap/app.php`:**
  - Aktifkan `$middleware->statefulApi();` agar request dari domain stateful FE menggunakan session & CSRF middleware (tanpa alias middleware `"stateful"`).
  - Konfigurasi penanganan request pengguna yang sudah login pada route `guest` agar mengembalikan JSON **`403`** `"Anda sudah masuk."`, bukan redirect.
- **CORS (`config/cors.php`):**
  - `paths`: `['api/*', 'sanctum/csrf-cookie']`
  - `allowed_origins`: `[env('FRONTEND_URL', 'http://localhost:5173')]`
  - `allowed_methods`: `['*']`
  - `allowed_headers`: `['*']`
  - `supports_credentials`: `true`
- **Sanctum & Session (`.env`):**
  - `APP_URL=http://localhost:8000`
  - `FRONTEND_URL=http://localhost:5173`
  - `SANCTUM_STATEFUL_DOMAINS=localhost:5173`
  - `SESSION_DRIVER=database`
  - `SESSION_DOMAIN=null` *(untuk lokal)*
  - `SESSION_LIFETIME=120` *(menit; remember cookie diset **30 hari**)*
  - `SESSION_HTTP_ONLY=true`
  - `SESSION_SAME_SITE=lax`
  - `SESSION_SECURE_COOKIE=false` *(wajib `true` di HTTPS production)*
- **Rate Limiting (`AppServiceProvider`):**
  - `login`: **5 / menit per email + IP**
  - `register`: **5 / menit per IP**
  - `forgot-password`: **3 / menit per IP**
  - Kembalikan HTTP `429` dengan pesan Bahasa Indonesia sesuai kontrak. (`/api/user` dan `/api/logout` tidak dikenai rate limiter `429` ini.)
- **Database (`users`) & Validasi Duplikat:**
  - Tambahkan kolom `role` dengan nilai default `'Karyawan'`.
  - Validasi format/aturan input dulu (`422`), baru cek email duplikat (`409`), termasuk menangkap pelanggaran *unique constraint* database.
- **Exception Handling API:**
  - Pastikan error tak terduga pada endpoint `/api/*` selalu mengembalikan JSON `500` dengan pesan umum tanpa *stack trace*.
