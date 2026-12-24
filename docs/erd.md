# Entity Relationship Diagram (ERD) — Modul Autentikasi HRM Sakma

Dokumen ini mendeskripsikan skema database inti untuk modul autentikasi **HRM Sakma** berdasarkan migration Laravel yang ada di folder `backend/database/migrations/`:

- `0001_01_01_000000_create_users_table.php`
- `2026_12_24_081629_add_role_to_users_table.php`

*(Database: `hrm_login` — MySQL / MariaDB, charset `utf8mb4`, collation `utf8mb4_unicode_ci`.)*

---

## 1. Diagram Relasi (Mermaid)

```mermaid
erDiagram
    users ||--o{ sessions : "memiliki (logis via user_id)"
    users ||--o| password_reset_tokens : "terkait (logis via email)"

    users {
        bigint_unsigned id PK "AUTO_INCREMENT"
        varchar_255 name "NOT NULL"
        varchar_255 email UK "NOT NULL"
        varchar_255 role "NOT NULL, DEFAULT 'Karyawan'"
        timestamp email_verified_at "NULL"
        varchar_255 password "NOT NULL (bcrypt hash)"
        varchar_100 remember_token "NULL"
        timestamp created_at "NULL"
        timestamp updated_at "NULL"
    }

    sessions {
        varchar_255 id PK
        bigint_unsigned user_id "NULL, INDEX"
        varchar_45 ip_address "NULL"
        text user_agent "NULL"
        longtext payload "NOT NULL"
        int last_activity "NOT NULL, INDEX"
    }

    password_reset_tokens {
        varchar_255 email PK
        varchar_255 token "NOT NULL"
        timestamp created_at "NULL"
    }
```

> **Catatan Relasi:**
> Pada migration bawaan Laravel, `sessions.user_id` dibuat sebagai kolom nullable dengan **index** (tanpa constraint `FOREIGN KEY` fisik ke `users.id`), dan `password_reset_tokens.email` menjadi **primary key** (berelasi secara logis dengan `users.email`).

---

## 2. Penjelasan Kolom per Tabel

### 2.1 Tabel `users`
Menyimpan data akun pengguna HRM Sakma.

| Kolom | Tipe Data (MySQL) | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PRIMARY KEY`, `AUTO_INCREMENT` | Identifier unik pengguna. |
| `name` | `VARCHAR(255)` | `NOT NULL` | Nama lengkap pengguna (di-*trim*, validasi 2–100 karakter di API). |
| `email` | `VARCHAR(255)` | `NOT NULL`, `UNIQUE` | Alamat email pengguna (di-*trim* dan *lowercase*, maks. 255 karakter). |
| `role` | `VARCHAR(255)` | `NOT NULL`, `DEFAULT 'Karyawan'` | Peran pengguna; ditetapkan otomatis oleh Backend saat registrasi (`Karyawan`). Ditambahkan lewat migration `2026_12_24_081629_add_role_to_users_table.php`. |
| `email_verified_at` | `TIMESTAMP` | `NULL` | Waktu verifikasi email (belum digunakan pada fase ini). |
| `password` | `VARCHAR(255)` | `NOT NULL` | Hash kata sandi (**bcrypt**; tidak pernah disimpan *plain text*). |
| `remember_token` | `VARCHAR(100)` | `NULL` | Token untuk fitur *"Ingat saya"* (masa berlaku cookie remember: 30 hari). |
| `created_at` | `TIMESTAMP` | `NULL` | Waktu pembuatan akun. |
| `updated_at` | `TIMESTAMP` | `NULL` | Waktu pembaruan terakhir akun. |

---

### 2.2 Tabel `sessions`
Menyimpan data sesi aktif pengguna (digunakan karena `SESSION_DRIVER=database`).

| Kolom | Tipe Data (MySQL) | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(255)` | `PRIMARY KEY` | ID unik sesi Laravel. |
| `user_id` | `BIGINT UNSIGNED` | `NULL`, `INDEX` | ID pengguna yang sedang login (`NULL` untuk sesi tamu). |
| `ip_address` | `VARCHAR(45)` | `NULL` | Alamat IP klien (mendukung IPv4 dan IPv6). |
| `user_agent` | `TEXT` | `NULL` | Informasi browser / user agent klien. |
| `payload` | `LONGTEXT` | `NOT NULL` | Data sesi yang diserialisasi (tidak dienkripsi). |
| `last_activity` | `INT` | `NOT NULL`, `INDEX` | Unix timestamp aktivitas terakhir (digunakan untuk kedaluwarsa sesi; `SESSION_LIFETIME=120` menit). |

---

### 2.3 Tabel `password_reset_tokens`
Menyimpan token permintaan atur ulang kata sandi (bawaan Laravel; belum aktif penuh pada fase ini karena pengiriman email SMTP masih di luar ruang lingkup).

| Kolom | Tipe Data (MySQL) | Constraint / Default | Keterangan |
| :--- | :--- | :--- | :--- |
| `email` | `VARCHAR(255)` | `PRIMARY KEY` | Email akun yang meminta atur ulang kata sandi. |
| `token` | `VARCHAR(255)` | `NOT NULL` | Token reset kata sandi dalam bentuk hash. |
| `created_at` | `TIMESTAMP` | `NULL` | Waktu pembuatan token untuk pemeriksaan masa berlaku. |

---

## 3. Tabel Pendukung Lainnya (Di Luar Diagram Utama)
Selain ketiga tabel inti autentikasi di atas, migration bawaan Laravel & Sanctum juga membuat tabel pendukung sistem:
- `migrations` — pencatatan status migration yang sudah dijalankan.
- `cache`, `cache_locks` — penyimpanan cache dan lock (`CACHE_STORE=database`).
- `jobs`, `job_batches`, `failed_jobs` — antrean pekerjaan latar belakang (`QUEUE_CONNECTION=database`).
- `personal_access_tokens` — tabel bawaan Laravel Sanctum (tidak digunakan aktif pada mode SPA cookie authentication).
