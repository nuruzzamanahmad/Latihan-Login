# HRM Sakma — Monorepo Modul Autentikasi

Proyek **HRM Sakma** adalah aplikasi web manajemen SDM yang pada fase ini berfokus pada **latihan modul autentikasi** (masuk, pendaftaran akun baru, lupa kata sandi *dummy state*, dan halaman sambutan terproteksi).

> **Catatan:** Istilah *"latihan"* hanya digunakan di dalam dokumentasi repositori ini dan tidak dimunculkan pada tampilan antarmuka aplikasi.

## Struktur Monorepo

```text
latihan-login/
├── docs/
│   ├── prd.md          # Product Requirements Document (kebutuhan, alur, validasi, kriteria selesai)
│   ├── design.md       # Design System (palet warna, tipografi, tata letak, aturan komponen UI)
│   ├── api-contract.md # Spesifikasi endpoint & kontrak API autentikasi
│   └── erd.md          # Diagram relasi & skema database inti autentikasi
├── frontend/           # Aplikasi React + Vite + Tailwind CSS + shadcn/ui
├── backend/            # API Laravel + SQL (dikerjakan oleh Azka)
├── .gitignore
└── README.md
```

### Tautan Dokumentasi
- [Product Requirements Document (`docs/prd.md`)](./docs/prd.md)
- [Design System (`docs/design.md`)](./docs/design.md)
- [API Contract (`docs/api-contract.md`)](./docs/api-contract.md)
- [ERD (`docs/erd.md`)](./docs/erd.md)

## Tech Stack

| Bagian | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | React + Vite + Tailwind CSS + shadcn/ui | Dikerjakan tim FE |
| **Backend (`backend/`)** | Laravel + SQL | Dikerjakan tim BE / Azka |

## Menjalankan Frontend

> **Status:** Akan dilengkapi setelah setup Vite.

*Catatan sebelum inisialisasi:* Hapus file placeholder `frontend/.gitkeep` terlebih dahulu sebelum membuat proyek React/Vite di dalam folder `frontend/`.

## Menjalankan Backend

### Prasyarat
- **PHP** `>= 8.2` (ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`, `curl`)
- **Composer**
- **MySQL / MariaDB** (mis. melalui XAMPP atau instalasi lokal)

### Langkah Menjalankan Secara Lokal

1. **Masuk ke folder `backend` dan pasang dependensi:**
   ```bash
   cd backend
   composer install
   ```

2. **Salin file konfigurasi environment:**
   ```bash
   # Linux / macOS / Git Bash
   cp .env.example .env

   # Windows PowerShell
   Copy-Item .env.example .env
   ```

3. **Generate application key:**
   ```bash
   php artisan key:generate
   ```

4. **Buat database MySQL bernama `hrm_login`:**
   Jalankan melalui phpMyAdmin atau MySQL CLI:
   ```sql
   CREATE DATABASE hrm_login CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
   Sesuaikan kredensial database (`DB_HOST`, `DB_PORT`, `DB_DATABASE=hrm_login`, `DB_USERNAME`, `DB_PASSWORD`) di file `backend/.env`. Pastikan juga konfigurasi origin lokal konsisten memakai `localhost` (`APP_URL=http://localhost:8000`, `FRONTEND_URL=http://localhost:5173`, `SANCTUM_STATEFUL_DOMAINS=localhost:5173`, `SESSION_DOMAIN=null`).

5. **Jalankan migration:**
   ```bash
   php artisan migrate
   ```

6. **Jalankan server development Laravel:**
   ```bash
   php artisan serve --host=localhost --port=8000
   ```
   API akan aktif di `http://localhost:8000`.

7. **Jalankan pengujian otomatis (feature & unit test):**
   ```bash
   php artisan test
   ```
   *(Pengujian menggunakan SQLite in-memory sesuai `backend/phpunit.xml`, sehingga tidak mengubah isi database `hrm_login`.)*
