# ERD — SweetCake

Entity Relationship Diagram database `sweet_cake`.
Nama tabel, atribut, tipe data, Primary Key (PK), Foreign Key (FK), dan relasi.

## 1. Diagram

```mermaid
erDiagram
    users ||--o{ orders : "membuat"
    categories ||--o{ products : "menaungi"
    orders ||--|{ order_details : "berisi"
    products ||--o{ order_details : "dipesan pada"

    users {
        INT_unsigned id PK
        VARCHAR_100 name
        VARCHAR_150 email UK
        VARCHAR_255 password
        ENUM role
        TIMESTAMP created_at
    }

    categories {
        INT_unsigned id PK
        VARCHAR_100 name UK
        TEXT description
        TIMESTAMP created_at
    }

    products {
        INT_unsigned id PK
        INT_unsigned category_id FK
        VARCHAR_150 name
        TEXT description
        DECIMAL_12_2 price
        INT stock
        VARCHAR_255 image_url
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }

    orders {
        INT_unsigned id PK
        INT_unsigned user_id FK
        DECIMAL_12_2 total_price
        ENUM status
        VARCHAR_255 notes
        TIMESTAMP created_at
    }

    order_details {
        INT_unsigned id PK
        INT_unsigned order_id FK
        INT_unsigned product_id FK
        INT quantity
        DECIMAL_12_2 price
        DECIMAL_12_2 subtotal
    }
```

## 2. Rincian tabel

### 2.1 `users`

| Kolom | Tipe data | Null | Key | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | tidak | **PK**, AUTO_INCREMENT | ID pengguna |
| `name` | `VARCHAR(100)` | tidak | | Nama lengkap |
| `email` | `VARCHAR(150)` | tidak | **UNIQUE** `uq_users_email` | Dipakai untuk login |
| `password` | `VARCHAR(255)` | tidak | | Hash bcrypt (cost 10) |
| `role` | `ENUM('admin','user')` | tidak | `idx_users_role` | Hak akses, default `user` |
| `created_at` | `TIMESTAMP` | tidak | | Default `CURRENT_TIMESTAMP` |

### 2.2 `categories`

| Kolom | Tipe data | Null | Key | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | tidak | **PK**, AUTO_INCREMENT | ID kategori |
| `name` | `VARCHAR(100)` | tidak | **UNIQUE** `uq_categories_name` | Nama kategori kue |
| `description` | `TEXT` | ya | | Penjelasan kategori |
| `created_at` | `TIMESTAMP` | tidak | | Default `CURRENT_TIMESTAMP` |

### 2.3 `products`

| Kolom | Tipe data | Null | Key | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | tidak | **PK**, AUTO_INCREMENT | ID produk |
| `category_id` | `INT UNSIGNED` | tidak | **FK** `fk_products_category` | → `categories.id` |
| `name` | `VARCHAR(150)` | tidak | `idx_products_name` | Nama produk |
| `description` | `TEXT` | ya | | Deskripsi produk |
| `price` | `DECIMAL(12,2)` | tidak | | Harga rupiah, ≥ 0 (`chk_products_price`) |
| `stock` | `INT` | tidak | | Jumlah stok, ≥ 0 (`chk_products_stock`) |
| `image_url` | `VARCHAR(255)` | ya | | Path gambar, mis. `/uploads/xxx.jpg` |
| `created_at` | `TIMESTAMP` | tidak | | Default `CURRENT_TIMESTAMP` |
| `updated_at` | `TIMESTAMP` | tidak | | `ON UPDATE CURRENT_TIMESTAMP` |

### 2.4 `orders`

| Kolom | Tipe data | Null | Key | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | tidak | **PK**, AUTO_INCREMENT | ID pesanan |
| `user_id` | `INT UNSIGNED` | tidak | **FK** `fk_orders_user`, `idx_orders_user` | → `users.id` |
| `total_price` | `DECIMAL(12,2)` | tidak | | Total, ≥ 0 (`chk_orders_total`) |
| `status` | `ENUM(...)` | tidak | `idx_orders_status` | `pending`, `paid`, `processing`, `shipped`, `completed`, `cancelled` |
| `notes` | `VARCHAR(255)` | ya | | Catatan pelanggan |
| `created_at` | `TIMESTAMP` | tidak | | Tanggal pesanan |

### 2.5 `order_details`

| Kolom | Tipe data | Null | Key | Keterangan |
|---|---|---|---|---|
| `id` | `INT UNSIGNED` | tidak | **PK**, AUTO_INCREMENT | ID detail |
| `order_id` | `INT UNSIGNED` | tidak | **FK** `fk_details_order`, `idx_details_order` | → `orders.id` |
| `product_id` | `INT UNSIGNED` | tidak | **FK** `fk_details_product`, `idx_details_product` | → `products.id` |
| `quantity` | `INT` | tidak | | > 0 (`chk_details_quantity`) |
| `price` | `DECIMAL(12,2)` | tidak | | Harga satuan **saat transaksi** (snapshot) |
| `subtotal` | `DECIMAL(12,2)` | tidak | | `price × quantity` |

## 3. Relasi dan aturan penghapusan

| Relasi | Kardinalitas | ON DELETE | ON UPDATE | Alasan |
|---|---|---|---|---|
| `users` → `orders` | 1 : N | `CASCADE` | `CASCADE` | Pesanan tidak bermakna tanpa pemiliknya |
| `categories` → `products` | 1 : N | `RESTRICT` | `CASCADE` | Kategori yang masih dipakai tidak boleh hilang |
| `orders` → `order_details` | 1 : N | `CASCADE` | `CASCADE` | Detail adalah bagian dari pesanan |
| `products` → `order_details` | 1 : N | `RESTRICT` | `CASCADE` | Riwayat transaksi harus tetap utuh |

Catatan penerapan di backend:

- Menghapus kategori yang masih memiliki produk ditolak dengan **409 Conflict** (pesan menyebutkan jumlah produk).
- Menghapus produk yang sudah pernah dipesan ditolak dengan **409 Conflict**; admin disarankan mengatur stok menjadi 0.
- Membatalkan pesanan (`status = cancelled`) **mengembalikan stok** produk satu kali; pembatalan berulang tidak menambah stok lagi.
