const fs = require('fs');
const path = require('path');
const db = require('./db');

async function runMigration() {
    try {
        console.log('Membaca file skema...');
        const sqlPath = path.join(__dirname, 'schema', 'init.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Mengeksekusi migrasi ke database...');
        await db.query(sql);
        
        console.log('✅ Migrasi berhasil! Tabel telah dibuat.');
    } catch (error) {
        console.error('❌ Migrasi gagal:', error);
    } finally {
        process.exit(); // Mematikan script setelah selesai
    }
}

runMigration();