# Dokumentasi REST API — SweetCake

Base URL pengembangan: `http://localhost:5000/api`

## Format response

Semua endpoint memakai satu bentuk response.

**Sukses**

```json
{
  "success": true,
  "message": "Daftar produk berhasil diambil",
  "data": [],
  "meta": { "page": 1, "limit": 12, "total": 10, "total_pages": 1 }
}
```

`meta` hanya ada pada endpoint berhalaman (produk, pesanan).

**Gagal**

```json
{
  "success": false,
  "message": "Validasi input gagal",
  "errors": [{ "field": "price", "message": "Harga tidak boleh negatif" }]
}
```

## Autentikasi

Endpoint privat memerlukan header:

```http
Authorization: Bearer <token>
```

Token didapat dari `POST /api/auth/login` atau `POST /api/auth/register`, berlaku **7 hari**.

| Kode | Arti di API ini |
|---|---|
| `200` | Permintaan berhasil |
| `201` | Data berhasil dibuat |
| `400` | Validasi input gagal / aturan bisnis dilanggar (mis. stok kurang) |
| `401` | Token tidak ada, tidak valid, atau kedaluwarsa |
| `403` | Token valid tetapi role/ownership tidak mengizinkan |
| `404` | Data atau endpoint tidak ditemukan |
| `409` | Konflik data (email/kategori duplikat, data masih dipakai) |
| `500` | Kesalahan server |

---

## 1. Health

### `GET /api/health`
Memastikan backend hidup. Tanpa autentikasi.

```bash
curl http://localhost:5000/api/health
```

### `GET /api/health/db`
Memastikan koneksi MySQL aktif. Tanpa autentikasi.

```json
{
  "success": true,
  "message": "Koneksi database berhasil",
  "data": { "database": "sweet_cake", "version": "8.4.3" }
}
```

---

## 2. Authentication

### `POST /api/auth/register`
Publik. Role otomatis `user`.

| Field | Tipe | Aturan |
|---|---|---|
| `name` | string | 2–100 karakter |
| `email` | string | format email, unik, maks 150 |
| `password` | string | 8–72 karakter |

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Budi Santoso","email":"budi2@sweetcake.test","password":"User1234!"}'
```

**201**

```json
{
  "success": true,
  "message": "Registrasi berhasil",
  "data": {
    "user": { "id": 5, "name": "Budi Santoso", "email": "budi2@sweetcake.test", "role": "user" },
    "token": "eyJhbGciOi..."
  }
}
```

**409** bila email sudah dipakai.

### `POST /api/auth/login`
Publik.

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sweetcake.test","password":"Admin123!"}'
```

**200** → sama dengan bentuk register (`data.user`, `data.token`).
**401** → `Email atau password salah` (pesan disamakan untuk email tidak ada maupun password salah).

### `GET /api/auth/profile`
Login diperlukan. Mengembalikan akun yang sedang login (data diambil ulang dari database, jadi perubahan role langsung berlaku).

```bash
curl http://localhost:5000/api/auth/profile -H "Authorization: Bearer $TOKEN"
```

---

## 3. Categories

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/categories` | publik |
| GET | `/api/categories/:id` | publik |
| POST | `/api/categories` | admin |
| PUT | `/api/categories/:id` | admin |
| DELETE | `/api/categories/:id` | admin |

### `GET /api/categories`

```json
{
  "success": true,
  "message": "Daftar kategori berhasil diambil",
  "data": [
    {
      "id": 1,
      "name": "Kue Ulang Tahun",
      "description": "Kue tart dan birthday cake...",
      "product_count": 2,
      "created_at": "2026-11-16T11:42:16.000Z"
    }
  ]
}
```

### `POST /api/categories` (admin)

```bash
curl -X POST http://localhost:5000/api/categories \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Puding","description":"Puding buah segar"}'
```

**201**. **409** bila nama kategori sudah ada.

### `PUT /api/categories/:id` (admin)
Body sama dengan POST. **409** bila nama bentrok dengan kategori lain.

### `DELETE /api/categories/:id` (admin)

- **200** bila berhasil.
- **409** bila kategori masih dipakai produk:
  `Kategori masih dipakai oleh 2 produk. Pindahkan produk ke kategori lain terlebih dahulu.`

---

## 4. Products

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/products` | publik |
| GET | `/api/products/:id` | publik |
| POST | `/api/products` | admin, `multipart/form-data` |
| PUT | `/api/products/:id` | admin, `multipart/form-data` |
| DELETE | `/api/products/:id/image` | admin |
| DELETE | `/api/products/:id` | admin |

### `GET /api/products`

Query opsional:

| Parameter | Nilai | Default |
|---|---|---|
| `search` | teks (nama/deskripsi) | - |
| `category_id` | id kategori | - |
| `sort_by` | `name`, `price`, `stock`, `created_at` | `created_at` |
| `order` | `asc`, `desc` | `desc` |
| `page` | ≥ 1 | 1 |
| `limit` | 1–100 | 12 |

```bash
curl "http://localhost:5000/api/products?search=brownies&sort_by=price&order=asc&page=1&limit=12"
```

```json
{
  "success": true,
  "message": "Daftar produk berhasil diambil",
  "data": [
    {
      "id": 9,
      "name": "Brownies Keju Klasik",
      "description": "Brownies cakey dengan topping keju cheddar parut...",
      "price": 90000,
      "stock": 18,
      "image_url": "/uploads/brownies-keju.jpg",
      "category_id": 2,
      "category": { "id": 2, "name": "Brownies" },
      "created_at": "2026-11-16T11:42:16.000Z",
      "updated_at": "2026-11-16T11:42:17.000Z"
    }
  ],
  "meta": { "page": 1, "limit": 12, "total": 2, "total_pages": 1 }
}
```

URL gambar lengkap: `http://localhost:5000` + `image_url`.

### `GET /api/products/:id`
**200** detail produk, **404** bila tidak ada.

### `POST /api/products` (admin)

`Content-Type: multipart/form-data`

| Field | Tipe | Wajib | Aturan |
|---|---|---|---|
| `category_id` | number | ya | harus ada di tabel categories |
| `name` | string | ya | 2–150 karakter |
| `description` | string | tidak | maks 2000 |
| `price` | number | ya | ≥ 0 |
| `stock` | number | ya | bilangan bulat ≥ 0 |
| `image` | file | tidak | JPG/JPEG/PNG/WEBP, maks 2 MB |

```bash
curl -X POST http://localhost:5000/api/products \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -F "category_id=2" \
  -F "name=Brownies Pandan" \
  -F "description=Brownies aroma pandan" \
  -F "price=88000" \
  -F "stock=15" \
  -F "image=@./contoh.jpg"
```

**201** produk baru. **400** bila validasi gagal atau format gambar salah.

### `PUT /api/products/:id` (admin)
Field sama. Bila `image` tidak dikirim, gambar lama dipertahankan. Bila `image` baru dikirim, file lama dihapus dari disk.

### `DELETE /api/products/:id/image` (admin)
Mengosongkan `image_url` dan menghapus file. **200** mengembalikan produk dengan `image_url: null`.

### `DELETE /api/products/:id` (admin)
**409** bila produk sudah punya riwayat pesanan:

```json
{
  "success": false,
  "message": "Produk sudah memiliki riwayat pesanan sehingga tidak bisa dihapus. Nonaktifkan dengan mengatur stok menjadi 0."
}
```

---

## 5. Orders

Semua endpoint pesanan wajib login.

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/orders` | admin (semua) · user (miliknya) |
| GET | `/api/orders/:id` | pemilik atau admin |
| POST | `/api/orders` | user/admin |
| PUT | `/api/orders/:id/status` | admin |
| DELETE | `/api/orders/:id` | admin · user (status `pending` miliknya) |

### `GET /api/orders`

Query: `status`, `search` (admin), `page`, `limit` (default 10).

Pelanggan **tidak bisa** melihat pesanan orang lain — batasan diterapkan di query database, bukan hanya di UI.

### `GET /api/orders/:id`

```json
{
  "success": true,
  "message": "Detail pesanan berhasil diambil",
  "data": {
    "id": 3,
    "user_id": 2,
    "customer_name": "Budi Santoso",
    "customer_email": "budi@sweetcake.test",
    "total_price": 160000,
    "status": "pending",
    "notes": "Ambil sore",
    "created_at": "2026-11-16T11:45:40.000Z",
    "item_count": 3,
    "items": [
      {
        "id": 6,
        "product_id": 4,
        "product_name": "Donat Gula Klasik (6 pcs)",
        "image_url": "/uploads/donat-gula.jpg",
        "quantity": 2,
        "price": 45000,
        "subtotal": 90000
      }
    ]
  }
}
```

**403** bila bukan pemilik dan bukan admin.

### `POST /api/orders`

```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"product_id":4,"quantity":2},{"product_id":6,"quantity":1}],"notes":"Ambil sore"}'
```

| Field | Aturan |
|---|---|
| `items` | minimal 1 item |
| `items[].product_id` | id produk yang ada |
| `items[].quantity` | 1–99 |
| `notes` | opsional, maks 255 |

Yang dilakukan server:

1. Membuka transaksi database.
2. Mengunci baris produk (`SELECT ... FOR UPDATE`) — mencegah dua pesanan mengambil stok yang sama.
3. Memvalidasi stok; **400** bila kurang.
4. **Harga diambil dari database**, bukan dari body request.
5. Menyimpan `orders` + `order_details`, lalu mengurangi stok.
6. Commit; rollback otomatis bila ada langkah gagal.

Item dengan `product_id` sama otomatis digabung sebelum validasi stok.

### `PUT /api/orders/:id/status` (admin)

```bash
curl -X PUT http://localhost:5000/api/orders/3/status \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"processing"}'
```

Status valid: `pending`, `paid`, `processing`, `shipped`, `completed`, `cancelled`.

Bila status diubah menjadi `cancelled`, **stok produk dikembalikan satu kali**. Perubahan `cancelled` → `cancelled` tidak menambah stok lagi.

### `DELETE /api/orders/:id`

- Admin: boleh semua status.
- Pelanggan: hanya pesanan miliknya yang masih `pending` (di luar itu **400**).
- Stok dikembalikan bila pesanan belum berstatus `cancelled`.
- `order_details` ikut terhapus lewat `ON DELETE CASCADE`.

---

## 6. Dashboard

### `GET /api/dashboard/admin` (admin)

```json
{
  "success": true,
  "data": {
    "stats": {
      "total_products": 11,
      "total_categories": 7,
      "total_orders": 3,
      "total_revenue": 425000,
      "pending_orders": 1,
      "completed_orders": 1,
      "low_stock_products": 3
    },
    "orders_by_status": [{ "status": "pending", "total": 1 }],
    "sales_chart": [{ "date": "2026-11-16T00:00:00.000Z", "orders": 2, "revenue": 425000 }],
    "low_stock_products": [{ "id": 11, "name": "Brownies Test", "stock": 5, "price": 50000 }],
    "latest_products": [],
    "recent_orders": [],
    "best_sellers": []
  }
}
```

### `GET /api/dashboard/user`
Login diperlukan. Mengembalikan ringkasan pesanan **milik pengguna sendiri**:

```json
{
  "data": {
    "stats": {
      "total_orders": 2,
      "total_spent": 280000,
      "pending_orders": 0,
      "available_products": 11
    },
    "recent_orders": [],
    "recommended_products": []
  }
}
```

---

## 7. Daftar akun pengujian

| Role | Email | Password |
|---|---|---|
| Admin | `admin@sweetcake.test` | `Admin123!` |
| Pelanggan | `budi@sweetcake.test` | `User1234!` |
| Pelanggan | `sinta@sweetcake.test` | `User1234!` |

Dokumentasi mesin: `GET /api/docs` (JSON) — dipakai juga sebagai sumber koleksi Postman.
