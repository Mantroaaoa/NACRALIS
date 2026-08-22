const http = require('http');
const url = require('url');

const PORT = 3000;

const server = http.createServer((req, res) => {
    // 1. Mengatur CORS (Wajib agar frontend bisa mengambil data)
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    // 2. Membaca URL dan Query (Misal: /api/product?search=spiderman)
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // ==========================================
    // ROUTING FITUR-FITUR UTAMA
    // ==========================================

    // Fitur 7: Searching Product (GET)
    if (path === '/api/products' && method === 'GET') {
        const searchQuery = parsedUrl.query.search;
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: `Mencari produk dengan kata kunci: ${searchQuery}` }));
    }

    // Fitur 2: Login/Sign (POST)
    else if (path === '/api/login' && method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk.toString()); // Membaca data yang dikirim frontend
        req.on('end', () => {
            const userData = JSON.parse(body);
            // Logika cek database akan ditaruh di sini
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: "Login berhasil diakses", data: userData }));
        });
    }

    // Fitur 4: AI Agent (POST)
    else if (path === '/api/ai-chat' && method === 'POST') {
        // Logika menembak API Gemini/OpenAI akan di sini
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "AI Agent siap membantu!" }));
    }

    // Fitur 1: Payment Gateway Webhook (POST)
    else if (path === '/api/payment/webhook' && method === 'POST') {
        // Logika menerima status pembayaran dari Midtrans/Xendit
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: "Webhook pembayaran diterima" }));
    }

    // Jika URL tidak ditemukan (404 Not Found)
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: "Endpoint tidak ditemukan!" }));
    }
});

// Menjalankan Server
server.listen(PORT, () => {
    console.log(`🚀 Engine Backend Native berjalan di http://localhost:${PORT}`);
});