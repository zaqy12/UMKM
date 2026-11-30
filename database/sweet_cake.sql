-- ============================================================
--  SweetCake — Aplikasi Digital Penjualan Kue untuk UMKM
--  Uji Level Kompetensi Keahlian RPL 2026/2027
--  Database : sweet_cake
--  DBMS     : MySQL 8.x
--
--  Cara import:
--    mysql -u root -p < database/sweet_cake.sql
--  atau buka file ini di MySQL Workbench lalu jalankan (Ctrl+Shift+Enter).
--
--  Akun pengujian (password di-hash dengan bcrypt, cost 10):
--    admin@sweetcake.test  / Admin123!
--    budi@sweetcake.test   / User1234!
--    sinta@sweetcake.test  / User1234!
-- ============================================================

DROP DATABASE IF EXISTS sweet_cake;
CREATE DATABASE sweet_cake
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE sweet_cake;

-- ------------------------------------------------------------
-- 1. Tabel users
-- ------------------------------------------------------------
CREATE TABLE users (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL,
  password    VARCHAR(255)  NOT NULL,           -- bcrypt hash
  role        ENUM('admin','user') NOT NULL DEFAULT 'user',
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 2. Tabel categories
-- ------------------------------------------------------------
CREATE TABLE categories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(100) NOT NULL,
  description TEXT         NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 3. Tabel products
--    category_id -> categories.id
--    ON DELETE RESTRICT : kategori yang masih dipakai produk tidak boleh dihapus
--    ON UPDATE CASCADE  : perubahan id kategori diikuti produk
-- ------------------------------------------------------------
CREATE TABLE products (
  id          INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  category_id INT UNSIGNED   NOT NULL,
  name        VARCHAR(150)   NOT NULL,
  description TEXT           NULL,
  price       DECIMAL(12,2)  NOT NULL DEFAULT 0.00,
  stock       INT            NOT NULL DEFAULT 0,
  image_url   VARCHAR(255)   NULL,
  created_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category (category_id),
  KEY idx_products_name (name),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_products_price CHECK (price >= 0),
  CONSTRAINT chk_products_stock CHECK (stock >= 0)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 4. Tabel orders
--    user_id -> users.id  (pesanan ikut terhapus bila akun pelanggan dihapus)
-- ------------------------------------------------------------
CREATE TABLE orders (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  user_id     INT UNSIGNED  NOT NULL,
  total_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  status      ENUM('pending','paid','processing','shipped','completed','cancelled')
              NOT NULL DEFAULT 'pending',
  notes       VARCHAR(255)  NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_orders_user (user_id),
  KEY idx_orders_status (status),
  CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT chk_orders_total CHECK (total_price >= 0)
) ENGINE = InnoDB;

-- ------------------------------------------------------------
-- 5. Tabel order_details
--    order_id   -> orders.id    (detail ikut terhapus bersama pesanan)
--    product_id -> products.id  (produk yang punya riwayat pesanan tidak bisa dihapus)
--    price menyimpan harga satuan saat transaksi (snapshot).
-- ------------------------------------------------------------
CREATE TABLE order_details (
  id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  order_id   INT UNSIGNED  NOT NULL,
  product_id INT UNSIGNED  NOT NULL,
  quantity   INT           NOT NULL,
  price      DECIMAL(12,2) NOT NULL,
  subtotal   DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_details_order (order_id),
  KEY idx_details_product (product_id),
  CONSTRAINT fk_details_order
    FOREIGN KEY (order_id) REFERENCES orders (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_details_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_details_quantity CHECK (quantity > 0),
  CONSTRAINT chk_details_price CHECK (price >= 0),
  CONSTRAINT chk_details_subtotal CHECK (subtotal >= 0)
) ENGINE = InnoDB;

-- ============================================================
--  DATA AWAL (SEED)
-- ============================================================

-- Password: admin -> Admin123!   |  user -> User1234!
INSERT INTO users (name, email, password, role) VALUES
  ('Admin SweetCake', 'admin@sweetcake.test',
   '$2a$10$0Ghgagp3Lx52U2IPakbM7O9jHsAIKXtwo69P/X2kERuWpQxk6eKn2', 'admin'),
  ('Budi Santoso', 'budi@sweetcake.test',
   '$2a$10$hZglI0XhyvRFwtDW9Jq8.e8/M0a5HKJjgsfiBMT/7RyxEVwxI4UMi', 'user'),
  ('Sinta Permata', 'sinta@sweetcake.test',
   '$2a$10$hZglI0XhyvRFwtDW9Jq8.e8/M0a5HKJjgsfiBMT/7RyxEVwxI4UMi', 'user');

INSERT INTO categories (name, description) VALUES
  ('Kue Ulang Tahun', 'Kue tart dan birthday cake dengan aneka rasa, ukuran, dan dekorasi.'),
  ('Brownies', 'Brownies fudgy dan cakey, tersedia topping keju, almond, dan cokelat.'),
  ('Donat', 'Donat empuk dengan aneka glaze dan isian selai.'),
  ('Cookies', 'Kue kering renyah: nastar, choco chip, dan butter cookies.'),
  ('Cupcake', 'Cupcake mini dengan buttercream lembut dan sprinkle warna-warni.'),
  ('Roti', 'Roti sobek, roti tawar, dan roti isi untuk sarapan keluarga.'),
  ('Kue Tradisional', 'Kue basah tradisional Indonesia: lapis legit, klepon, dan bolu kukus.');

INSERT INTO products (category_id, name, description, price, stock, image_url) VALUES
  (1, 'Birthday Cake Cokelat',
   'Kue ulang tahun cokelat 20 cm dengan buttercream cokelat, hiasan ganache, dan tulisan ucapan. Cocok untuk perayaan ulang tahun keluarga.',
   185000.00, 12, '/uploads/birthday-cake-cokelat.jpg'),
  (1, 'Tart Strawberry Cream',
   'Tart lembut dengan krim vanila dan stroberi segar di atasnya, diameter 18 cm.',
   210000.00, 8, '/uploads/tart-strawberry.jpg'),
  (2, 'Brownies Fudgy Almond',
   'Brownies cokelat pekat dengan taburan almond panggang. Satu loyang 20x20 cm, dipotong 9 bagian.',
   95000.00, 25, '/uploads/brownies-fudgy.jpg'),
  (3, 'Donat Gula Klasik (6 pcs)',
   'Enam donat empuk bertabur gula halus, digoreng segar setiap pagi.',
   45000.00, 40, '/uploads/donat-gula.jpg'),
  (4, 'Cookies Choco Chip (250 g)',
   'Cookies renyah dengan choco chip melimpah, dikemas dalam toples 250 gram.',
   55000.00, 30, '/uploads/cookies-chocochip.jpg'),
  (5, 'Cupcake Vanilla Buttercream (6 pcs)',
   'Enam cupcake vanila dengan buttercream warna pastel dan sprinkle.',
   70000.00, 20, '/uploads/cupcake-vanilla.jpg'),
  (6, 'Roti Sobek Cokelat Keju',
   'Roti sobek lembut isi cokelat dan keju, cocok untuk sarapan keluarga.',
   38000.00, 35, '/uploads/roti-sobek.jpg'),
  (7, 'Lapis Legit Premium',
   'Kue lapis legit 20 lapis dengan aroma spekuk, dibuat dengan resep turun-temurun.',
   320000.00, 6, '/uploads/lapis-legit.jpg'),
  (2, 'Brownies Keju Klasik',
   'Brownies cakey dengan topping keju cheddar parut, ukuran loyang 20x20 cm.',
   90000.00, 18, '/uploads/brownies-keju.jpg'),
  (3, 'Donat Cokelat Kacang (6 pcs)',
   'Donat dengan lapisan cokelat dan taburan kacang tanah sangrai.',
   50000.00, 22, '/uploads/donat-cokelat.jpg');

-- Katalog tambahan: 20 produk lain agar setiap kategori punya cukup pilihan
-- (total 30 produk). Foto contoh ada di backend/uploads/.
INSERT INTO products (category_id, name, description, price, stock, image_url) VALUES
  (1, 'Red Velvet Cake Classic',
   'Kue red velvet diameter 20 cm dengan cream cheese frosting, warna merah pekat dan tekstur lembut.',
   195000.00, 10, '/uploads/red-velvet-cake.jpg'),
  (1, 'Rainbow Cake 3 Lapis',
   'Bolu tiga warna dengan buttercream vanila dan sprinkle, cocok untuk perayaan anak.',
   225000.00, 7, '/uploads/rainbow-cake.jpg'),
  (2, 'Brownies Red Velvet',
   'Brownies red velvet dengan lapisan cream cheese, dipotong 9 bagian.',
   98000.00, 15, '/uploads/brownies-red-velvet.jpg'),
  (2, 'Brownies Matcha White Choco',
   'Brownies matcha dengan taburan white chocolate, rasa teh hijau yang lembut.',
   99000.00, 14, '/uploads/brownies-matcha.jpg'),
  (2, 'Brownies Double Chocolate',
   'Brownies cokelat dengan dua jenis cokelat dan taburan kacang, tekstur fudgy.',
   92000.00, 20, '/uploads/brownies-double-choco.jpg'),
  (2, 'Brownies Fudgy Original',
   'Brownies original tanpa topping, cokelat pekat dan legit. Satu loyang 20x20 cm.',
   88000.00, 24, '/uploads/brownies-fudgy-stack.jpg'),
  (3, 'Donat Stroberi Sprinkle (6 pcs)',
   'Enam donat dengan glaze stroberi dan sprinkle warna-warni.',
   48000.00, 30, '/uploads/donat-strawberry.jpg'),
  (3, 'Donat Assorted Topping (4 pcs)',
   'Empat donat dengan aneka topping: cokelat, keju, dan kacang.',
   55000.00, 26, '/uploads/donat-assorted.jpg'),
  (4, 'Nastar Keju (300 g)',
   'Kue nastar isi selai nanas dengan taburan keju, dikemas dalam toples 300 gram.',
   65000.00, 25, '/uploads/cookies-nastar.jpg'),
  (4, 'Butter Cookies (250 g)',
   'Kue kering mentega yang renyah dan harum, cocok untuk suguhan tamu.',
   58000.00, 28, '/uploads/cookies-butter.jpg'),
  (4, 'Oatmeal Raisin Cookies (200 g)',
   'Cookies oatmeal dengan kismis, lebih ringan dan tidak terlalu manis.',
   52000.00, 22, '/uploads/cookies-oatmeal.jpg'),
  (5, 'Cupcake Cokelat Ganache (6 pcs)',
   'Enam cupcake cokelat dengan lapisan ganache cokelat pekat.',
   75000.00, 18, '/uploads/cupcake-chocolate.webp'),
  (5, 'Cupcake Red Velvet (6 pcs)',
   'Enam cupcake red velvet dengan cream cheese frosting lembut.',
   78000.00, 16, '/uploads/cupcake-red-velvet.jpg'),
  (5, 'Cupcake Vanilla Choco Chip (6 pcs)',
   'Enam cupcake vanila dengan taburan choco chip dan buttercream.',
   72000.00, 19, '/uploads/cupcake-vanilla-choco.jpg'),
  (6, 'Roti Cinnamon Roll (4 pcs)',
   'Empat roti gulung kayu manis dengan lapisan gula icing, dipanggang setiap pagi.',
   55000.00, 20, '/uploads/roti-cinnamon.jpg'),
  (6, 'Croissant Butter (4 pcs)',
   'Empat croissant mentega berlapis, renyah di luar dan lembut di dalam.',
   62000.00, 15, '/uploads/roti-croissant.jpg'),
  (7, 'Klepon Gula Merah (10 pcs)',
   'Sepuluh klepon isi gula merah dengan balutan kelapa parut, dibuat segar.',
   30000.00, 30, '/uploads/klepon.jpg'),
  (7, 'Bolu Pandan Chiffon',
   'Bolu pandan bertekstur ringan dan harum, ukuran diameter 20 cm.',
   85000.00, 12, '/uploads/bolu-pandan.jpg'),
  (7, 'Lapis Surabaya Spesial',
   'Lapis surabaya tiga lapis dengan selai stroberi, potongan 20x10 cm.',
   185000.00, 8, '/uploads/lapis-surabaya.jpg'),
  (7, 'Risoles Mayo (5 pcs)',
   'Lima risoles isi ayam, telur, dan saus mayo, digoreng renyah.',
   35000.00, 28, '/uploads/risoles.jpg');

-- Dua contoh pesanan agar dashboard admin dan riwayat pesanan langsung terisi.
INSERT INTO orders (user_id, total_price, status, notes) VALUES
  (2, 280000.00, 'completed', 'Tulisan pada kue: "Selamat Ulang Tahun Ibu"'),
  (3, 145000.00, 'pending',   'Tolong dikirim sore hari');

INSERT INTO order_details (order_id, product_id, quantity, price, subtotal) VALUES
  (1, 1, 1, 185000.00, 185000.00),
  (1, 3, 1,  95000.00,  95000.00),
  (2, 4, 1,  45000.00,  45000.00),
  (2, 5, 1,  70000.00,  70000.00),
  (2, 7, 1,  38000.00,  38000.00);

-- Stok pada pesanan nomor 1 sudah berkurang saat checkout (contoh data historis).
UPDATE products SET stock = stock - 1 WHERE id IN (1, 3);

-- ============================================================
--  VERIFIKASI (opsional, jalankan manual)
-- ============================================================
-- SELECT p.id, p.name, c.name AS category, p.price, p.stock FROM products p
--   JOIN categories c ON c.id = p.category_id ORDER BY p.id;
-- SELECT o.id, u.name, o.total_price, o.status FROM orders o
--   JOIN users u ON u.id = o.user_id;
