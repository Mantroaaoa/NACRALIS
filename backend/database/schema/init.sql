-- ═══════════════════════════════════════════
-- SCHEMA BLIND BOX STORE (Revisi ERD)
-- ═══════════════════════════════════════════

-- 1. AKUN
CREATE TABLE IF NOT EXISTS Akun (
    id_akun INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,            -- revisi: 20 → 255 (untuk hash bcrypt)
    username VARCHAR(40) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user', -- revisi: tambah role
    tanggal_dibuat DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. PROFILE (1 akun = 1 profile)
CREATE TABLE IF NOT EXISTS Profile (
    id_profile INT AUTO_INCREMENT PRIMARY KEY,
    id_akun INT NOT NULL,
    nama_lengkap VARCHAR(40),
    tanggal_lahir DATETIME NULL,
    deskripsi TEXT,
    nomor_telepon VARCHAR(20) NULL,            -- revisi: INT → VARCHAR (awalan 0/62)
    FOREIGN KEY (id_akun) REFERENCES Akun(id_akun) ON DELETE CASCADE,
    UNIQUE KEY uq_profile_akun (id_akun)
);

-- 3. PRODUCT
CREATE TABLE IF NOT EXISTS Product (
    id_product INT AUTO_INCREMENT PRIMARY KEY,
    nama_product VARCHAR(150) NOT NULL,
    deskripsi_product TEXT NOT NULL,
    harga_product INT NOT NULL,                -- revisi: tetap INT, tanpa desimal (Rupiah)
    stok INT NOT NULL DEFAULT 0,               -- revisi: tambah stok
    foto_product VARCHAR(255) NULL             -- revisi: DATETIME → VARCHAR (nama file/URL)
);

-- 4. CART
CREATE TABLE IF NOT EXISTS Cart (
    id_cart INT AUTO_INCREMENT PRIMARY KEY,
    id_akun INT NOT NULL,
    tanggal_dibuat DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_akun) REFERENCES Akun(id_akun) ON DELETE CASCADE,
    UNIQUE KEY uq_cart_akun (id_akun)
);

-- 5. CART_ITEM
CREATE TABLE IF NOT EXISTS Cart_Item (
    id_cart_item INT AUTO_INCREMENT PRIMARY KEY,
    id_cart INT NOT NULL,
    id_product INT NOT NULL,
    jumlah INT NOT NULL DEFAULT 1,
    FOREIGN KEY (id_cart) REFERENCES Cart(id_cart) ON DELETE CASCADE,
    FOREIGN KEY (id_product) REFERENCES Product(id_product) ON DELETE CASCADE
);

-- 6. ORDERS
CREATE TABLE IF NOT EXISTS Orders (
    id_orders INT AUTO_INCREMENT PRIMARY KEY,
    id_akun INT NOT NULL,                      -- revisi: ganti nama_akun VARCHAR → FK
    tanggal_pesan DATETIME DEFAULT CURRENT_TIMESTAMP,
    status_pesanan ENUM('pending','paid','shipped','completed','cancelled') DEFAULT 'pending',
    total_harga INT NOT NULL,                  -- revisi: VARCHAR → INT
    alamat_pesanan VARCHAR(255) NULL,
    pesan_untuk_penjual TEXT NULL,
    metode_pembayaran ENUM('transfer','qris','gopay','ovo','shopeepay') NULL,
    FOREIGN KEY (id_akun) REFERENCES Akun(id_akun) ON DELETE CASCADE
);

-- 7. ORDER_ITEM (revisi: relasi many-to-many Orders ↔ Product)
CREATE TABLE IF NOT EXISTS Order_Item (
    id_order_item INT AUTO_INCREMENT PRIMARY KEY,
    id_orders INT NOT NULL,
    id_product INT NOT NULL,
    jumlah INT NOT NULL DEFAULT 1,
    harga_saat_beli INT NOT NULL,              -- snapshot harga saat checkout
    FOREIGN KEY (id_orders) REFERENCES Orders(id_orders) ON DELETE CASCADE,
    FOREIGN KEY (id_product) REFERENCES Product(id_product) ON DELETE CASCADE
);

-- 8. RATING_PRODUCT (revisi: PK sendiri, 1 akun bisa rate banyak product)
CREATE TABLE IF NOT EXISTS Rating_Product (
    id_rating INT AUTO_INCREMENT PRIMARY KEY,
    id_akun INT NOT NULL,
    id_product INT NOT NULL,
    jumlah_rating INT NOT NULL,                -- 1-5 bintang
    deskripsi_rating TEXT,
    FOREIGN KEY (id_akun) REFERENCES Akun(id_akun) ON DELETE CASCADE,
    FOREIGN KEY (id_product) REFERENCES Product(id_product) ON DELETE CASCADE,
    UNIQUE KEY uq_rating (id_akun, id_product) -- 1 akun 1 rating per produk
);

-- 9. KNOWLEDGE (untuk RAG chatbot)
CREATE TABLE IF NOT EXISTS Knowledge (
    id_knowledge INT AUTO_INCREMENT PRIMARY KEY,
    kategori ENUM('faq', 'product_info', 'policy', 'about') NOT NULL,
    judul VARCHAR(255) NOT NULL,
    konten TEXT NOT NULL,
    tags VARCHAR(500) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FULLTEXT INDEX idx_search (judul, konten, tags)   -- ✅ FULLTEXT, bukan INDEX biasa
);