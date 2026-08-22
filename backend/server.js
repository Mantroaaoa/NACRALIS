const http = require('http');
const url = require('url');
const db = require('./database/db'); 

const PORT = 3000;

const server = http.createServer(async (req, res) => {
    // 1. Mengatur CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // 2. Membaca URL dan Query
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // ==========================================
    // ROUTING FITUR-FITUR UTAMA
    // ==========================================

    // Fitur 7 & Home: Menampilkan dan Mencari Produk (GET)
    if (path === '/api/products' && method === 'GET') {
        const searchQuery = parsedUrl.query.search;
        try {
            let sql = 'SELECT * FROM products';
            let params = [];
            if (searchQuery) {
                sql += ' WHERE name LIKE ? OR description LIKE ?';
                params = [`%${searchQuery}%`, `%${searchQuery}%`];
            }
            const [products] = await db.execute(sql, params);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            // ✨ Menggunakan status: 200 (OK)
            res.end(JSON.stringify({ status: 200, message: 'Sukses mengambil data produk', data: products }));
        } catch (error) {
            console.error('Error Get Products:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            // ✨ Menggunakan status: 500 (Internal Server Error)
            res.end(JSON.stringify({ status: 500, message: 'Terjadi kesalahan pada server saat mengambil produk' }));
        }
    }

    // Fitur 2: Login/Sign (POST)
    else if (path === '/api/login' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const { email, password } = JSON.parse(body);
                const sql = 'SELECT id, name, email, role FROM users WHERE email = ? AND password = ?';
                const [users] = await db.execute(sql, [email, password]);

                if (users.length > 0) {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    // ✨ Menggunakan status: 200 (OK)
                    res.end(JSON.stringify({ status: 200, message: 'Login berhasil!', data: users[0] }));
                } else {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
                    // ✨ Menggunakan status: 401 (Unauthorized - Gagal Autentikasi)
                    res.end(JSON.stringify({ status: 401, message: 'Email atau password salah!' }));
                }
            } catch (error) {
                console.error('Error Login:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 500, message: 'Terjadi kesalahan pada server saat login' }));
            }
        });
    }

    // Fitur 3: Menambah Barang ke Keranjang (POST)
    else if (path === '/api/cart' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const { user_id, product_id, quantity } = JSON.parse(body);
                const checkSql = 'SELECT * FROM carts WHERE user_id = ? AND product_id = ?';
                const [existingCart] = await db.execute(checkSql, [user_id, product_id]);

                if (existingCart.length > 0) {
                    const updateSql = 'UPDATE carts SET quantity = quantity + ? WHERE id = ?';
                    await db.execute(updateSql, [quantity, existingCart[0].id]);
                } else {
                    const insertSql = 'INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)';
                    await db.execute(insertSql, [user_id, product_id, quantity]);
                }

                res.writeHead(201, { 'Content-Type': 'application/json' });
                // ✨ Menggunakan status: 201 (Created - Data berhasil dibuat/ditambahkan)
                res.end(JSON.stringify({ status: 201, message: 'Berhasil ditambahkan ke keranjang!' }));
            } catch (error) {
                console.error('Error Add to Cart:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 500, message: 'Gagal menambahkan data ke keranjang' }));
            }
        });
    }

    // Fitur 3: Melihat Isi Keranjang (GET)
    else if (path === '/api/cart' && method === 'GET') {
        const userId = parsedUrl.query.user_id;
        try {
            const sql = `
                SELECT c.id as cart_id, p.name, p.price, p.image_url, c.quantity, (p.price * c.quantity) as total_price
                FROM carts c
                JOIN products p ON c.product_id = p.id
                WHERE c.user_id = ?
            `;
            const [cartItems] = await db.execute(sql, [userId]);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 200, message: 'Sukses mengambil data keranjang', data: cartItems }));
        } catch (error) {
            console.error('Error Get Cart:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 500, message: 'Gagal mengambil data keranjang dari database' }));
        }
    }

    // Fitur 4: AI Agent (POST) - Masih Dummy
    else if (path === '/api/ai-chat' && method === 'POST') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 200, message: "AI Agent siap membantu!" }));
    }

    // Fitur 1: Payment Gateway Webhook (POST) - Masih Dummy
    else if (path === '/api/payment/webhook' && method === 'POST') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 200, message: "Webhook pembayaran diterima" }));
    }

    // Jika URL tidak ditemukan (404 Not Found)
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        // ✨ Menggunakan status: 404 (Not Found)
        res.end(JSON.stringify({ status: 404, message: "Endpoint API tidak ditemukan!" }));
    }
});

// Menjalankan Server
server.listen(PORT, () => {
    console.log(`🚀 Engine Backend Native berjalan di http://localhost:${PORT}`);
});