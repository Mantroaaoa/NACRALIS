const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Eka123',
    database: 'db_Ekaganteng',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true
});

const db = pool.promise();

db.getConnection()
    .then(connection => {
        console.log('✅ Koneksi ke Database MySQL (Docker) Berhasil!');
        connection.release();
    })
    .catch(err => {
        console.error('❌ Gagal konek ke database:', err.message);
    });

module.exports = db;