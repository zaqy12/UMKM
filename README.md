# SweetCake 🍰

Aplikasi digital penjualan kue untuk UMKM — dibuat untuk **Uji Level Kompetensi Keahlian Rekayasa Perangkat Lunak (RPL) Tahun Pelajaran 2026/2027**.

SweetCake membantu proses operasional toko kue: mengelola produk, kategori, stok, gambar produk, dan pesanan pelanggan, dengan dua role (Admin dan Pelanggan).

| Bagian | Teknologi |
|---|---|
| Frontend | Flutter (Dart), Provider, `http`, `shared_preferences`, `image_picker` |
| Backend | Node.js, Express.js, JWT, bcrypt, Zod, Multer |
| Database | MySQL 8 (`sweet_cake`), Primary Key + Foreign Key + relasi |

---

## 1. Akun pengujian

| Role | Email | Password | Hak akses |
|---|---|---|---|
| **Admin** | `admin@sweetcake.test` | `Admin123!` | Kelola produk, kategori, stok, gambar, semua pesanan, dashboard toko |
| **Pelanggan** | `budi@sweetcake.test` | `User1234!` | Lihat katalog, buat pesanan, lihat pesanannya sendiri, profil |
| **Pelanggan** | `sinta@sweetcake.test` | `User1234!` | Sama seperti di atas |

Akun pelanggan baru juga bisa dibuat lewat halaman **Daftar** di aplikasi.
Akun admin **hanya** dibuat lewat file SQL (role tidak bisa dipilih saat register).

---

## 2. Struktur folder

```text
Uji Level UMKM Cake/
├── backend/                     REST API Express.js
│   ├── src/
│   │   ├── config/              env.js, database.js
│   │   ├── controllers/         auth, category, product, order, dashboard
│   │   ├── models/              query SQL per tabel
│   │   ├── routes/              definisi endpoint + middleware
│   │   ├── middlewares/         auth, role, upload, validate, errorHandler
│   │   ├── validators/          skema Zod
│   │   ├── services/            aturan bisnis & transaksi
│   │   ├── utils/               ApiError, response, token, helpers
│   │   ├── docs/                endpoints.json
│   │   └── app.js
│   ├── uploads/                 gambar produk
│   ├── scripts/                 import-database.js, hash-password.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   └── sweetcake_app/           aplikasi Flutter
│       ├── lib/
│       │   ├── config/          api_config.dart, theme.dart
│       │   ├── models/          user, category, product, order, dashboard
│       │   ├── services/        api_client + service per fitur
│       │   ├── providers/       state management (Provider)
│       │   ├── screens/         14 halaman
│       │   ├── widgets/         komponen bersama
│       │   ├── utils/           formatters, validators
│       │   └── main.dart
│       ├── assets/              fonts + images
│       ├── test/                13 pengujian unit & widget
│       └── pubspec.yaml
├── database/
│   ├── sweet_cake.sql           skema + relasi + index + data awal
│   └── erd/
│       ├── ERD.svg              diagram
│       └── ERD.md               penjelasan atribut & relasi
├── docs/
│   ├── API.md                   dokumentasi seluruh endpoint
│   ├── SweetCake.postman_collection.json
│   └── CREDITS.md               kredit foto produk
└── README.md
```

---

## 3. Prasyarat

| Perangkat | Versi yang dipakai saat pengujian |
|---|---|
| Node.js | 22.x |
| npm | 10.x |
| MySQL | 8.4 |
| Flutter | 3.44 (Dart 3.12) |

Cek cepat:

```bash
node --version
mysql --version
flutter doctor
```

---

## 4. Menjalankan project (berurutan)

### Langkah 1 — Siapkan database MySQL

Pastikan MySQL berjalan, lalu import file SQL:

```bash
mysql -u root -p < database/sweet_cake.sql
```

Atau buka `database/sweet_cake.sql` di **MySQL Workbench** lalu jalankan seluruh skrip (Ctrl+Shift+Enter).

Alternatif dari folder `backend`:

```bash
cd backend
npm install
npm run db:import
```

> `sweet_cake.sql` dimulai dengan `DROP DATABASE IF EXISTS sweet_cake`, jadi **data lama akan diganti** data awal. Jangan jalankan di database yang berisi data penting.

Verifikasi:

```bash
mysql -u root -p -e "USE sweet_cake; SHOW TABLES; SELECT COUNT(*) FROM products;"
```

Harus muncul 5 tabel (`users`, `categories`, `products`, `orders`, `order_details`) dan 30 produk
(10 produk awal + 20 produk tambahan yang tersebar di ketujuh kategori).

### Langkah 2 — Konfigurasi backend

```bash
cd backend
npm install
```

Salin `.env.example` menjadi `.env`:

```bash
# Linux / macOS
cp .env.example .env

# Windows (CMD)
copy .env.example .env
```

Isi `.env` (sesuaikan dengan MySQL Anda):

```ini
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=sweet_cake
DB_CONNECTION_LIMIT=10

JWT_SECRET=ganti_dengan_string_acak_panjang_minimal_16_karakter
JWT_EXPIRES_IN=7d

UPLOAD_MAX_SIZE_MB=2
```

Daftar isi `.env`:

| Variabel | Keterangan |
|---|---|
| `PORT` | Port backend (default 5000) |
| `DB_*` | Koneksi MySQL |
| `JWT_SECRET` | Kunci penandatangan token — **wajib diisi**, minimal 16 karakter |
| `JWT_EXPIRES_IN` | Masa berlaku token (contoh `7d`) |
| `UPLOAD_MAX_SIZE_MB` | Batas ukuran gambar produk |

> Backend sengaja **gagal saat start** bila `JWT_SECRET` kosong, agar konfigurasi salah tidak baru ketahuan di request pertama.

### Langkah 3 — Jalankan backend

```bash
cd backend
npm start
```

Output yang benar:

```text
[server] SweetCake API berjalan di http://localhost:5000
[server] Environment: development
[database] Terhubung ke "sweet_cake" (MySQL 8.4.3)
```

Uji cepat:

```bash
curl http://localhost:5000/api/health
curl http://localhost:5000/api/health/db
```

### Langkah 4 — Jalankan aplikasi Flutter

```bash
cd frontend/sweetcake_app
flutter pub get
flutter run -d chrome      # web
flutter run -d windows     # desktop
flutter run                # emulator/HP Android
```

**Alamat API otomatis menyesuaikan platform** (`lib/config/api_config.dart`):

| Platform | URL API |
|---|---|
| Web, Windows, iOS simulator | `http://localhost:5000/api` |
| Emulator Android | `http://10.0.2.2:5000/api` |
| HP fisik (satu jaringan Wi-Fi) | jalankan dengan `--dart-define` |

Untuk HP fisik:

```bash
flutter run --dart-define=API_BASE_URL=http://192.168.1.10:5000/api
```

(ganti `192.168.1.10` dengan IP komputer yang menjalankan backend; pastikan firewall mengizinkan port 5000).

---

## 5. Halaman aplikasi

| # | Halaman | Keterangan |
|---|---|---|
| 1 | Splash Screen | Logo + animasi, memulihkan sesi login |
| 2 | Login | Email + password, tombol isi cepat akun pengujian |
| 3 | Register | Nama, email, password + konfirmasi |
| 4 | Home | Sapaan, pencarian, kategori, produk terbaru, keranjang |
| 5 | Dashboard Admin | Statistik, grafik penjualan 7 hari, stok menipis, produk terlaris |
| 6 | Dashboard User | Ringkasan pesanan & total belanja milik sendiri |
| 7 | Product List | Katalog (pelanggan) / kelola produk (admin) |
| 8 | Product Detail | Gambar, deskripsi, stok, jumlah, tambah ke keranjang |
| 9 | Category Page | Daftar kategori + CRUD untuk admin |
| 10 | Add Product | Form produk + pilih gambar dari galeri/kamera |
| 11 | Edit Product | Form yang sama, data terisi, ganti/hapus gambar |
| 12 | Order Page / Keranjang | Keranjang, catatan, checkout |
| 13 | Order Detail | Rincian item, total, ubah status (admin) |
| 14 | Profile | Data akun, alamat API aktif, keluar |

Navigasi menyesuaikan role: pelanggan mendapat tab **Beranda / Produk / Pesanan / Profil**, admin mendapat **Dashboard / Produk / Kategori / Pesanan / Profil**.

---

## 6. Endpoint API (ringkas)

Base URL: `http://localhost:5000/api` — dokumentasi lengkap di [`docs/API.md`](docs/API.md).

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/auth/register` | publik |
| POST | `/auth/login` | publik |
| GET | `/auth/profile` | login |
| GET | `/categories`, `/categories/:id` | publik |
| POST / PUT / DELETE | `/categories`, `/categories/:id` | admin |
| GET | `/products`, `/products/:id` | publik |
| POST / PUT | `/products`, `/products/:id` | admin (multipart) |
| DELETE | `/products/:id`, `/products/:id/image` | admin |
| GET | `/orders` | admin (semua) / user (miliknya) |
| GET | `/orders/:id` | pemilik atau admin |
| POST | `/orders` | login |
| PUT | `/orders/:id/status` | admin |
| DELETE | `/orders/:id` | admin / pemilik (pending) |
| GET | `/dashboard/admin` | admin |
| GET | `/dashboard/user` | login |
| GET | `/health`, `/health/db`, `/docs` | publik |

Response selalu berbentuk:

```json
{ "success": true, "message": "...", "data": {}, "meta": {} }
{ "success": false, "message": "...", "errors": [{ "field": "...", "message": "..." }] }
```

Status code yang dipakai: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`.

---

## 7. Pengujian

### 7.1 Postman

1. Jalankan backend.
2. Import `docs/SweetCake.postman_collection.json` ke Postman.
3. Jalankan folder **01 - Health & Auth** — token admin & pelanggan otomatis disimpan ke variabel koleksi.
4. Lanjutkan folder 02 → 05.

### 7.2 Uji manual dengan curl

```bash
# login admin
ADMIN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetcake.test","password":"Admin123!"}')
TOKEN=$(echo "$ADMIN" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).data.token))")

# endpoint admin
curl http://localhost:5000/api/dashboard/admin -H "Authorization: Bearer $TOKEN"
```

### 7.3 Pengujian otomatis Flutter

```bash
cd frontend/sweetcake_app
flutter test
```

13 pengujian mencakup: parsing model (angka dari JSON string), format rupiah/tanggal Indonesia, validasi form, serta widget kartu produk dan chip status.

### 7.4 Hasil pengujian yang sudah dilakukan

| Yang diuji | Hasil |
|---|---|
| Register, login, logout | Berhasil; password salah → 401; email duplikat → 409 |
| JWT & middleware auth | Tanpa token / token palsu → 401 |
| Pembatasan role | Pelanggan menulis kategori/produk → 403; admin dashboard oleh pelanggan → 403 |
| CRUD kategori | 201/200/200; hapus kategori terpakai → 409 |
| CRUD produk | 201/200/200; validasi harga & stok negatif → 400 |
| Upload gambar | PNG 70 B berhasil, dapat diakses `GET /uploads/...`; file `.txt` → 400 |
| Ganti & hapus gambar | Gambar lama terhapus dari disk, `image_url` jadi `null` |
| Buat pesanan | 201; stok berkurang; harga dihitung server |
| Stok tidak cukup | 400 dengan pesan nama produk & sisa stok |
| Status pesanan | `pending → processing → cancelled`; pembatalan mengembalikan stok |
| Isolasi data | Pelanggan lain membuka pesanan orang lain → 403 |
| Dashboard | Admin & pelanggan mengembalikan angka yang sesuai isi database |
| Koneksi Flutter ↔ API | Login, katalog, detail, keranjang, checkout, pesanan — diuji langsung di browser |

---

## 8. Catatan teknis & hal yang perlu diketahui

### 8.1 Keamanan

- Password di-hash **bcrypt** (cost 10); kolom `password` tidak pernah dikirim ke client.
- Login dengan email tidak terdaftar dan password salah memberi pesan **sama** (tidak membocorkan email mana yang punya akun).
- Semua query memakai **prepared statement** (parameter `?`), tidak ada string SQL yang disusun dari input pengguna.
- Pesanan pelanggan dibatasi **di query database** (`WHERE user_id = ?`), bukan hanya disembunyikan di UI.
- Upload divalidasi dua lapis: MIME type **dan** ekstensi file; nama file diacak agar tidak bisa ditebak/ditimpa.
- Pembuatan pesanan memakai transaksi + `SELECT ... FOR UPDATE` sehingga dua pesanan bersamaan tidak bisa mengambil stok yang sama.
- Error tak terduga ditulis ke log server; response hanya berisi pesan umum (tanpa stack trace / detail SQL).

### 8.2 Hal khusus saat build di mesin ini

Dua hal ditemukan saat pengujian dan **tidak mengganggu** penggunaan normal:

1. **`flutter analyze` bisa gagal** dengan `analysis server exited with code 255` bila path project mengandung karakter non-ASCII (folder `ドキュメント`). Gunakan `dart analyze lib` — hasilnya sama dan berjalan normal.
2. **`flutter build web` gagal pada tahap icon tree-shaking** di path non-ASCII (`IconTreeShakerException: Font subsetting failed`). Bangun dengan:

```bash
flutter build web --no-web-resources-cdn --no-tree-shake-icons
```

   `--no-web-resources-cdn` membuat CanvasKit dimuat dari server lokal (bukan CDN). Untuk `flutter run -d chrome` tidak ada masalah sama sekali.

### 8.3 Android

`android/app/src/main/AndroidManifest.xml` sudah memuat izin `INTERNET` dan `android:usesCleartextTraffic="true"` agar bisa menghubungi backend `http://` saat pengembangan. Untuk produksi gunakan HTTPS dan hapus atribut cleartext tersebut.

### 8.4 Mengganti password akun uji

```bash
cd backend
node scripts/hash-password.js "PasswordBaru123"
```

Salin hash yang keluar ke kolom `password` pada tabel `users`.

---

## 9. Ringkasan fitur wajib

- ✅ Autentikasi: register, login, logout, bcrypt, JWT, middleware token & role, sesi di `shared_preferences`
- ✅ Dua role dengan hak akses berbeda (admin / pelanggan)
- ✅ Manajemen produk: list, detail, tambah, edit, hapus, harga, stok, gambar
- ✅ Manajemen kategori: list, tambah, edit, hapus, terhubung ke produk via Foreign Key
- ✅ Manajemen pesanan: buat pesanan, daftar, detail, jumlah, total, tanggal, ubah status
- ✅ Dashboard admin: jumlah produk, kategori, pesanan, omzet, grafik 7 hari, stok menipis, produk terlaris
- ✅ Upload gambar: validasi tipe & ukuran, simpan di backend, tampil di Flutter, ganti & hapus
- ✅ Validasi input (Zod di backend, form validator di Flutter)
- ✅ Error handling terpusat + pesan berhasil/gagal di aplikasi
- ✅ Loading indicator, konfirmasi hapus, navigasi antarhalaman
- ✅ File SQL terpisah, ERD, dokumentasi API, koleksi Postman, `.env.example`, README

---

## 10. Kredit

Foto produk contoh berasal dari Pexels dan dipakai sesuai lisensinya — lihat [`docs/CREDITS.md`](docs/CREDITS.md).
