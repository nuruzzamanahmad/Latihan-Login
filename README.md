# HRM Sakma — Monorepo Modul Autentikasi

Proyek **HRM Sakma** adalah aplikasi web manajemen SDM yang pada fase ini berfokus pada **latihan modul autentikasi** (masuk, pendaftaran akun baru, lupa kata sandi *dummy state*, dan halaman sambutan terproteksi).

> **Catatan:** Istilah *"latihan"* hanya digunakan di dalam dokumentasi repositori ini dan tidak dimunculkan pada tampilan antarmuka aplikasi.

## Struktur Monorepo

```text
latihan-login/
├── docs/
│   ├── prd.md          # Product Requirements Document (kebutuhan, alur, validasi, kriteria selesai)
│   └── design.md       # Design System (palet warna, tipografi, tata letak, aturan komponen UI)
├── frontend/           # Aplikasi React + Vite + Tailwind CSS + shadcn/ui
├── backend/            # API Laravel + SQL (dikerjakan oleh Azka)
├── .gitignore
└── README.md
```

### Tautan Dokumentasi
- [Product Requirements Document (`docs/prd.md`)](./docs/prd.md)
- [Design System (`docs/design.md`)](./docs/design.md)

## Tech Stack

| Bagian | Teknologi | Keterangan |
| :--- | :--- | :--- |
| **Frontend (`frontend/`)** | React + Vite + Tailwind CSS + shadcn/ui | Dikerjakan tim FE |
| **Backend (`backend/`)** | Laravel + SQL | Dikerjakan tim BE / Azka |

## Menjalankan Frontend

> **Status:** Akan dilengkapi setelah setup Vite.

*Catatan sebelum inisialisasi:* Hapus file placeholder `frontend/.gitkeep` terlebih dahulu sebelum membuat proyek React/Vite di dalam folder `frontend/`.

## Menjalankan Backend

> **Status:** Akan dilengkapi oleh Azka.

*Catatan sebelum inisialisasi:* Hapus file placeholder `backend/.gitkeep` terlebih dahulu sebelum menjalankan `composer create-project` di dalam folder `backend/`.
