require('dotenv').config();
const http = require('http');
const url = require('url');
const crypto = require('crypto');
const db = require('./database/db'); 
const Groq = require('groq-sdk');
const OpenAI = require('openai');

const deepseek = new OpenAI({
    baseURL: 'https://api.deepseek.com',
    apiKey: process.env.DS_API_KEY,
});

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const PORT = 3000;

// ==========================================
// IN-MEMORY SESSION CHAT STORE
// ==========================================
const chatSessions = new Map(); // Format: sessionId -> { messages: [], lastActive: Date }
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 Menit tidak aktif -> hapus otomatis

// Interval pembersihan berkala untuk sesi kadaluarsa
setInterval(() => {
    const now = Date.now();
    for (const [sessionId, data] of chatSessions.entries()) {
        if (now - data.lastActive > SESSION_TIMEOUT_MS) {
            chatSessions.delete(sessionId);
        }
    }
}, 5 * 60 * 1000);

const server = http.createServer(async (req, res) => {
    // 1. Mengatur CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-session-id');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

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
            res.end(JSON.stringify({ status: 200, message: 'Sukses mengambil data produk', data: products }));
        } catch (error) {
            console.error('Error Get Products:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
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
                    res.end(JSON.stringify({ status: 200, message: 'Login berhasil!', data: users[0] }));
                } else {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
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

    // Fitur Chat AI dengan Context Session
    else if (path === '/api/ai-chat' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            let products = [];
            try {
                // Ambil semua produk yang tersedia agar AI memiliki konteks inventaris lengkap
                const sql = 'SELECT id, name, price, description FROM products LIMIT 50';
                const [rows] = await db.execute(sql);
                products = rows;
            } catch (error) {
                console.error('Error Get Products:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ status: 500, message: 'Terjadi kesalahan pada server saat mengambil produk' }));
            }

            try {
                const parsedBody = JSON.parse(body || '{}');
                const message = parsedBody.message;
                
                let sessionId = req.headers['x-session-id'] || parsedBody.sessionId;
                if (!sessionId) {
                    sessionId = crypto.randomUUID();
                }

                if (!chatSessions.has(sessionId)) {
                    chatSessions.set(sessionId, {
                        messages: [],
                        lastActive: Date.now()
                    });
                }

                const currentSession = chatSessions.get(sessionId);
                currentSession.lastActive = Date.now();

                const systemPrompt = {
                    role: "system",
                    content: `Kamu adalah assistant dan salesman profesional dengan respon yang lucu dan friendly untuk semua kalangan yang berinteraksi langsung dengan pelanggan. Kamu bekerja di sebuah toko blindbox berfokus untuk pasangan. Jawab pertanyaan pelanggan dengan ramah dan ceria. Gunakan informasi katalog berikut untuk merekomendasikan produk: ${JSON.stringify(products)}. Jika produk yang ditanyakan memang tidak ada di katalog, sampaikan dengan ramah.`
                };

                currentSession.messages.push({ role: "user", content: message });

                if (currentSession.messages.length > 10) {
                    currentSession.messages = currentSession.messages.slice(-10);
                }

                const payloadMessages = [systemPrompt, ...currentSession.messages];

                const chatCompletion = await deepseek.chat.completions.create({
                    messages: payloadMessages,
                    model: "deepseek-chat",
                });

                const aiResponse = chatCompletion.choices[0]?.message?.content || "Mohon maaf, Jaringan anda terputus!";

                currentSession.messages.push({ role: "assistant", content: aiResponse });

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    status: 200, 
                    message: "Sukses", 
                    sessionId: sessionId,
                    data: aiResponse 
                }));
            } catch (error) {
                console.error('Error DeepSeek AI:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 500, message: 'Telah terjadi kesalahan. Mohon coba lagi nanti.' }));
            }
        });
    }

    // Endpoint untuk menghapus session saat user menutup website/tab
    else if (path === '/api/ai-chat/clear' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', () => {
            try {
                const parsedBody = JSON.parse(body || '{}');
                const sessionId = req.headers['x-session-id'] || parsedBody.sessionId;

                if (sessionId && chatSessions.has(sessionId)) {
                    chatSessions.delete(sessionId);
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 200, message: "Session berhasil dibersihkan" }));
            } catch (error) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 400, message: "Request tidak valid" }));
            }
        });
    }

    // Fitur Webhook Pembayaran
    else if (path === '/api/payment/webhook' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString());
        req.on('end', async () => {
            try {
                const notification = JSON.parse(body);
                const orderId = notification.order_id;
                const transactionStatus = notification.transaction_status;

                let paymentStatus = 'pending';
                if (transactionStatus === 'capture' || transactionStatus === 'settlement') {
                    paymentStatus = 'success';
                } else if (transactionStatus === 'cancel' || transactionStatus === 'deny' || transactionStatus === 'expire') {
                    paymentStatus = 'failed';
                }

                const sql = 'UPDATE orders SET payment_status = ? WHERE id = ?';
                await db.execute(sql, [paymentStatus, orderId]);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 200, message: "Webhook berhasil diproses" }));
            } catch (error) {
                console.error('Error Webhook:', error);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 500, message: 'Gagal memproses webhook' }));
            }
        });
    }

    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 404, message: "Endpoint API tidak ditemukan!" }));
    }
});

server.listen(PORT, () => {
    console.log(`🚀 Engine Backend Native berjalan di http://localhost:${PORT}`);
});