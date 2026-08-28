const db = require('./db');

async function runSeeder() {
    try {
        console.log('Memulai seeder data...');

        // 1. Masukkan Data Admin & User (tabel Akun)
        await db.query(`
            INSERT INTO Akun (email, password, username, role) VALUES 
            ('admin@spiderman.com', 'admin123', 'Admin Ganteng', 'admin'),
            ('demo@customer.com', 'demo123', 'Customer Demo', 'user')
        `);
        console.log('✅ Data Akun (admin + user) berhasil dimasukkan.');

        // 2. Masukkan Profile untuk tiap Akun
        await db.query(`
            INSERT INTO Profile (id_akun, nama_lengkap, nomor_telepon, deskripsi) VALUES 
            (1, 'Admin Blind Box', '081234567890', 'Admin toko blind box'),
            (2, 'Customer Pertama', '089876543210', 'Pembeli demo')
        `);
        console.log('✅ Data Profile berhasil dimasukkan.');

        // 3. Masukkan Data Produk Blind Box (tabel Product)
        await db.query(`
            INSERT INTO Product (nama_product, deskripsi_product, harga_product, stok, foto_product) VALUES 
            (
                'Blind Box Spider-Man',
                'Blind box collectible Spider-Man. Isi karakter didapat secara acak saat box dibuka.',
                25000, 20, 'spiderman.jpg'
            ),
            (
                'Blind Box Nailong',
                'Blind box collectible Nailong. Isi karakter didapat secara acak saat box dibuka.',
                25000, 20, 'nailong.jpg'
            ),
            (
                'Blind Box Bubu & Dudu',
                'Blind box collectible Bubu & Dudu. Isi karakter didapat secara acak saat box dibuka.',
                25000, 20, 'bubu-dudu.jpg'
            )
        `);
        console.log('✅ Data 3 produk Blind Box berhasil dimasukkan.');

        // 4. Masukkan Knowledge untuk RAG (tabel Knowledge)
        await db.query(`
            INSERT INTO Knowledge (kategori, judul, konten, tags) VALUES

            ('faq', 'Apa itu blind box?',
            'Blind box adalah kotak misteri yang berisi figure koleksi. Isi karakter didapat secara acak dan baru terlihat saat box dibuka. Setiap series punya karakter reguler dan karakter langka/secret.',
            'apa itu,blindbox,pengertian,acak,misteri'),

            ('faq', 'Apakah karakter bisa dipilih?',
            'Tidak bisa memilih karakter, itulah serunya blind box. Karakter didapat secara acak. Semua karakter dalam satu series sama-sama bagus.',
            'pilih,karakter,acak,random'),

            ('faq', 'Berapa harga produk?',
            'Semua blind box di toko kami dijual Rp25.000 per box. Tersedia 3 series: Spider-Man, Nailong, dan Bubu & Dudu.',
            'harga,berapa,murah,price'),

            ('faq', 'Bagaimana cara membeli?',
            'Cara membeli: 1) Pilih blind box di halaman produk, 2) Tambahkan ke keranjang, 3) Checkout, 4) Lakukan pembayaran, 5) Tunggu pesanan dikirim.',
            'beli,cara,order,checkout,bayar'),

            ('product_info', 'Tentang Blind Box Spider-Man',
            'Blind Box Spider-Man berisi figure Spider-Man koleksi. Harga Rp25.000. Isi karakter didapat secara acak saat box dibuka.',
            'spiderman,spider-man,spidey'),

            ('product_info', 'Tentang Blind Box Nailong',
            'Blind Box Nailong berisi figure Nailong (buaya kuning lucu yang viral). Harga Rp25.000. Isi karakter didapat secara acak saat box dibuka.',
            'nailong,buaya,kuning'),

            ('product_info', 'Tentang Blind Box Bubu & Dudu',
            'Blind Box Bubu & Dudu berisi figure pasangan Bubu dan Dudu (panda dan kelinci). Harga Rp25.000. Isi karakter didapat secara acak saat box dibuka.',
            'bubu,dudu,panda,kelinci'),

            ('policy', 'Kebijakan retur',
            'Produk bisa diretur hanya jika rusak atau cacat dari pabrik. Klaim maksimal 3x24 jam setelah barang diterima dengan bukti video unboxing. Tidak bisa retur jika hanya tidak suka karakter yang didapat.',
            'retur,kembali,rusak,cacat,refund'),

            ('policy', 'Metode pembayaran',
            'Pembayaran yang didukung: Transfer Bank, QRIS, GoPay, OVO, dan ShopeePay.',
            'bayar,pembayaran,qris,gopay,ovo,transfer'),

            ('about', 'Tentang toko kami',
            'Kami toko blind box yang menjual figure koleksi dengan harga terjangkau, mulai Rp25.000. Produk kami: Spider-Man, Nailong, dan Bubu & Dudu.',
            'toko,tentang,kami,brand')
        `);
        console.log('✅ Data Knowledge (RAG) berhasil dimasukkan.');

        console.log('🎉 Seeder selesai! Database siap digunakan.');
    } catch (error) {
        console.error('❌ Seeder gagal:', error.message);
    } finally {
        process.exit();
    }
}

runSeeder();