const db = require('./db');

async function runSeeder() {
    try {
        console.log('Memulai seeder data...');

        // 1. Masukkan Data Admin
        await db.query(`
            INSERT INTO users (name, email, password, role) 
            VALUES ('Admin Ganteng', 'admin@spiderman.com', 'admin123', 'admin')
        `);
        console.log('✅ Data User/Admin berhasil dimasukkan.');

        // 2. Masukkan Data Produk Spider-Man
        await db.query(`
            INSERT INTO products (name, description, price, stock, image_url) VALUES 
            ('Action Figure Spider-Man Classic', 'Figur orisinal dengan kostum merah biru', 500000, 20, 'spidey-classic.jpg'),
            ('Kostum Miles Morales', 'Kostum hitam merah keren ukuran dewasa', 850000, 10, 'miles-suit.jpg'),
            ('Web Shooter Replika', 'Replika penembak jaring yang bisa dipakai', 300000, 15, 'web-shooter.jpg')
        `);
        console.log('✅ Data Produk berhasil dimasukkan.');

        console.log('🎉 Seeder selesai! Database siap digunakan.');
    } catch (error) {
        console.error('❌ Seeder gagal:', error.message);
    } finally {
        process.exit();
    }
}

runSeeder();