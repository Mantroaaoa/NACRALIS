# 🎁 BlindBox Couple — Backend Documentation

> Dokumentasi lengkap arsitektur backend untuk toko BlindBox Couple, mencakup strategi data SQL vs RAG, AI chatbot, dan panduan implementasi.

---

## 📁 Struktur Folder Backend

```
backend/
├── .env                        # API keys (Groq, DeepSeek)
├── .gitignore
├── package.json                # Dependencies & scripts
├── server.js                   # Server utama (stateless chat)
├── serverWithSession.js        # Server dengan session chat (in-memory)
├── controllers/                # (Placeholder untuk controller terpisah)
└── database/
    ├── db.js                   # Koneksi MySQL pool (mysql2)
    ├── migrate.js              # Script migrasi tabel
    ├── seed.js                 # Script seeding data awal
    └── schema/
        └── init.sql            # DDL schema semua tabel
```

---

## ⚙️ Tech Stack

| Komponen       | Teknologi                          |
|----------------|------------------------------------|
| Runtime        | Node.js (native `http` module)     |
| Database       | MySQL (via `mysql2`)               |
| AI Provider    | DeepSeek (`deepseek-chat` model)   |
| AI Fallback    | Groq SDK (backup provider)         |
| API Client     | OpenAI SDK (dipakai untuk DeepSeek)|
| Dev Tool       | Nodemon (hot-reload)               |

---

## 1️⃣ Mana Data yang Tetap di SQL?

Data **transaksional** dan **struktural** yang membutuhkan relasi, konsistensi, dan query CRUD tetap disimpan di **MySQL**.

| Tabel       | Isi Data                                  | Alasan Tetap di SQL                        |
|-------------|-------------------------------------------|--------------------------------------------|
| `users`     | Akun pengguna & admin                     | Auth, relasi FK, role-based access         |
| `products`  | Katalog produk blindbox                   | CRUD admin, harga dinamis, stok real-time  |
| `carts`     | Keranjang belanja per user                | Relasi user↔product, quantity tracking     |
| `orders`    | Transaksi & status pembayaran             | Payment gateway webhook, audit trail       |

### Kesimpulan SQL:
> Semua data yang **berubah secara real-time** (stok, harga, status pesanan) dan membutuhkan **integritas referensial** (foreign key) wajib tetap di SQL.

---

## 2️⃣ Mana Data yang Masuk RAG?

Data **pengetahuan statis** dan **kontekstual** yang digunakan AI chatbot untuk menjawab pertanyaan pelanggan.

| Kategori Knowledge          | Contoh Konten                                                        | Alasan Masuk RAG                       |
|-----------------------------|----------------------------------------------------------------------|----------------------------------------|
| **FAQ Toko**                | "Apa itu blindbox?", "Bagaimana cara order?", "Berapa ongkir?"      | Jawaban tetap, jarang berubah          |
| **Deskripsi Produk Detail** | Lore karakter, cerita series, makna di balik desain couple           | Teks panjang, cocok untuk semantic search |
| **Kebijakan Toko**          | Kebijakan retur, garansi, pengiriman, jam operasional                | Dokumen statis                         |
| **Panduan & Tips**          | "Cara merawat figure", "Cara unboxing yang aman"                    | Konten edukatif, jarang di-update      |
| **Promo & Event**           | "Promo Valentine 2024", "Event blind box couple edisi spesial"      | Konten musiman tapi teks-heavy         |
| **Tentang Brand**           | Sejarah toko, visi misi, story behind the brand                     | Konten naratif                         |

### Kesimpulan RAG:
> Semua data yang bersifat **read-only knowledge**, **teks panjang**, dan diakses via **pertanyaan natural language** masuk ke RAG pipeline.

---

## 3️⃣ Struktur Tabel `knowledge` (Baru — untuk RAG)

Tabel baru di MySQL untuk menyimpan **source of truth** dokumen knowledge sebelum di-embed ke vector DB.

```sql
CREATE TABLE knowledge (
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Kategorisasi
    category ENUM(
        'faq', 
        'product_lore', 
        'policy', 
        'guide', 
        'promo', 
        'about'
    ) NOT NULL,
    
    -- Konten
    title VARCHAR(255) NOT NULL,              -- Judul/pertanyaan singkat
    content TEXT NOT NULL,                     -- Isi lengkap knowledge
    tags VARCHAR(500) DEFAULT NULL,            -- Tag pencarian: "retur,garansi,refund"
    
    -- Relasi opsional ke produk
    product_id INT DEFAULT NULL,              -- NULL jika bukan product-specific
    
    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,           -- Soft delete / nonaktifkan
    priority INT DEFAULT 0,                   -- Prioritas tampil (0 = normal)
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Foreign key
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
    
    -- Index untuk performa
    INDEX idx_category (category),
    INDEX idx_active (is_active),
    FULLTEXT INDEX idx_content_search (title, content)
);
```

### Penjelasan Kolom:

| Kolom        | Tipe           | Fungsi                                                  |
|--------------|----------------|---------------------------------------------------------|
| `category`   | ENUM           | Klasifikasi jenis knowledge untuk filtering             |
| `title`      | VARCHAR(255)   | Judul pendek, digunakan juga sebagai context snippet    |
| `content`    | TEXT           | Konten lengkap yang akan di-embed ke vector             |
| `tags`       | VARCHAR(500)   | Comma-separated tags untuk pre-filtering                |
| `product_id` | INT (nullable) | Link ke produk terkait (opsional)                       |
| `is_active`  | BOOLEAN        | Untuk menonaktifkan knowledge tanpa delete              |
| `priority`   | INT            | Skor prioritas jika ada multiple match                  |

---

## 4️⃣ Vector Database yang Cocok

### 🏆 Rekomendasi Utama: **ChromaDB**

| Kriteria              | ChromaDB                           | Alasan Dipilih                                |
|-----------------------|------------------------------------|-----------------------------------------------|
| **Kemudahan Setup**   | ⭐⭐⭐⭐⭐                            | `pip install chromadb`, langsung jalan         |
| **Cocok untuk Skala** | Small–Medium (< 100K dokumen)      | Pas untuk katalog blindbox                     |
| **Bahasa**            | Python SDK + REST API              | Bisa dipanggil dari Node.js via HTTP           |
| **Hosting**           | Lokal (in-process / Docker)        | Tidak perlu cloud, hemat biaya                 |
| **Metadata Filter**   | ✅ Support                         | Filter by `category`, `product_id`            |
| **Persistensi**       | ✅ Disk-based                      | Data tidak hilang saat restart                 |

### Alternatif Lain:

| Vector DB     | Kelebihan                          | Kapan Dipakai                                  |
|---------------|------------------------------------|-------------------------------------------------|
| **Qdrant**    | Performa tinggi, filter canggih    | Jika skala naik > 100K dokumen                  |
| **Pinecone**  | Fully managed, zero ops            | Jika mau serverless & budget cukup              |
| **Weaviate**  | GraphQL API, multi-modal           | Jika butuh pencarian gambar + teks              |
| **pgvector**  | Extension PostgreSQL               | Jika mau semua di satu DB (migrasi dari MySQL)  |

### Setup ChromaDB (Docker):

```bash
docker run -d \
  --name chromadb \
  -p 8000:8000 \
  -v chroma_data:/chroma/chroma \
  chromadb/chroma:latest
```

---

## 5️⃣ Embedding Model

### 🏆 Rekomendasi: **`all-MiniLM-L6-v2`** (via Sentence Transformers)

| Aspek               | Detail                                           |
|----------------------|--------------------------------------------------|
| **Model**            | `sentence-transformers/all-MiniLM-L6-v2`         |
| **Dimensi Vector**   | 384                                              |
| **Bahasa**           | Multilingual (support Bahasa Indonesia)           |
| **Ukuran Model**     | ~80 MB (ringan, bisa lokal)                       |
| **Kecepatan**        | Sangat cepat (~14,000 sentences/sec on GPU)       |
| **Kualitas**         | Sangat baik untuk semantic similarity             |
| **Biaya**            | **Gratis** — open source, jalan di lokal          |

### Alternatif Jika Butuh Kualitas Lebih Tinggi:

| Model                                    | Dimensi | Catatan                               |
|------------------------------------------|---------|---------------------------------------|
| `BAAI/bge-small-en-v1.5`                | 384     | Lebih akurat, sedikit lebih berat     |
| `text-embedding-3-small` (OpenAI)        | 1536    | Berbayar, kualitas tinggi             |
| `nomic-embed-text` (via Ollama)          | 768     | Lokal & gratis via Ollama             |

### Contoh Embedding di Python (untuk indexing):

```python
from sentence_transformers import SentenceTransformer
import chromadb

model = SentenceTransformer('all-MiniLM-L6-v2')
client = chromadb.HttpClient(host="localhost", port=8000)

collection = client.get_or_create_collection(
    name="blindbox_knowledge",
    metadata={"hnsw:space": "cosine"}
)

# Embed dan simpan dokumen
texts = ["Blindbox couple adalah...", "Kebijakan retur kami..."]
embeddings = model.encode(texts).tolist()

collection.add(
    documents=texts,
    embeddings=embeddings,
    ids=["doc_1", "doc_2"],
    metadatas=[
        {"category": "about", "priority": 1},
        {"category": "policy", "priority": 0}
    ]
)
```

---

## 6️⃣ Intent Router

Intent Router menentukan **kemana pertanyaan user diarahkan**: ke SQL query, RAG pipeline, atau langsung ke LLM.

### Arsitektur Intent Router:

```
┌──────────────────┐
│   User Message    │
└────────┬─────────┘
         │
         ▼
┌──────────────────────────────────┐
│        INTENT CLASSIFIER          │
│  (Keyword + LLM Classification)   │
└────────┬──────┬──────┬───────────┘
         │      │      │
    ┌────┘      │      └────┐
    ▼           ▼           ▼
┌────────┐ ┌────────┐ ┌──────────┐
│  SQL   │ │  RAG   │ │ General  │
│ Query  │ │ Search │ │  Chat    │
└────┬───┘ └────┬───┘ └────┬─────┘
     │          │          │
     ▼          ▼          ▼
┌──────────────────────────────────┐
│      LLM (DeepSeek) Response      │
│    + Context dari SQL/RAG result  │
└──────────────────────────────────┘
```

### Implementasi Intent Router (Node.js):

```javascript
function classifyIntent(message) {
    const msg = message.toLowerCase();
    
    // ═══════════════════════════════════════════
    // INTENT: PRODUCT_QUERY → Arahkan ke SQL
    // ═══════════════════════════════════════════
    const sqlKeywords = [
        'harga', 'stok', 'stock', 'berapa', 'price',
        'tersedia', 'available', 'beli', 'order',
        'produk', 'product', 'katalog', 'daftar',
        'termurah', 'termahal', 'terbaru', 'murah', 'mahal'
    ];
    
    // ═══════════════════════════════════════════
    // INTENT: KNOWLEDGE_QUERY → Arahkan ke RAG
    // ═══════════════════════════════════════════
    const ragKeywords = [
        'apa itu', 'bagaimana', 'cara', 'kenapa', 'mengapa',
        'kebijakan', 'retur', 'return', 'garansi', 'warranty',
        'pengiriman', 'shipping', 'ongkir', 'jam buka',
        'tentang', 'about', 'sejarah', 'tips', 'panduan',
        'promo', 'event', 'diskon', 'voucher'
    ];
    
    const hasSqlIntent = sqlKeywords.some(kw => msg.includes(kw));
    const hasRagIntent = ragKeywords.some(kw => msg.includes(kw));
    
    // Dual intent: query produk + knowledge
    if (hasSqlIntent && hasRagIntent) return 'HYBRID';
    if (hasSqlIntent) return 'SQL_QUERY';
    if (hasRagIntent) return 'RAG_SEARCH';
    
    // Default: general chat (langsung ke LLM)
    return 'GENERAL_CHAT';
}
```

### Tabel Intent Routing:

| Intent           | Sumber Data       | Contoh Pertanyaan                            |
|------------------|-------------------|----------------------------------------------|
| `SQL_QUERY`      | MySQL `products`  | "Berapa harga blindbox couple?"              |
| `RAG_SEARCH`     | ChromaDB vectors  | "Apa kebijakan retur kalian?"                |
| `HYBRID`         | SQL + RAG         | "Cara order produk yang paling murah?"       |
| `GENERAL_CHAT`   | LLM langsung      | "Halo!", "Terima kasih"                      |

---

## 7️⃣ Similarity Threshold

Konfigurasi ambang batas similarity score untuk menentukan apakah hasil RAG relevan.

```javascript
const RAG_CONFIG = {
    // ═══════════════════════════════════════════
    //  SIMILARITY THRESHOLDS (Cosine Distance)
    // ═══════════════════════════════════════════
    
    HIGH_CONFIDENCE: 0.85,    // ✅ Jawaban sangat relevan → gunakan langsung
    MEDIUM_CONFIDENCE: 0.70,  // ⚠️ Cukup relevan → gunakan tapi tambah disclaimer
    LOW_CONFIDENCE: 0.50,     // ❌ Kurang relevan → jangan gunakan, trigger fallback
    
    // ═══════════════════════════════════════════
    //  RETRIEVAL SETTINGS
    // ═══════════════════════════════════════════
    
    TOP_K: 3,                 // Ambil 3 dokumen teratas
    MIN_SCORE: 0.70,          // Skor minimum agar dokumen dipakai
    MAX_TOKENS_CONTEXT: 1500, // Batas token untuk context window
};
```

### Decision Matrix:

| Skor Similarity   | Aksi                                           | Label        |
|--------------------|-------------------------------------------------|-------------|
| `≥ 0.85`          | Jawab langsung dari knowledge                   | ✅ High      |
| `0.70 – 0.84`     | Jawab + tambahkan "berdasarkan info yang ada"   | ⚠️ Medium    |
| `0.50 – 0.69`     | Trigger fallback, tapi tetap coba jawab general | ❌ Low       |
| `< 0.50`          | Full fallback → jawab dengan pesan default      | 🚫 No Match  |

---

## 8️⃣ Prompt RAG

Template prompt yang digunakan saat ada context dari RAG retrieval.

### System Prompt (dengan RAG Context):

```javascript
function buildRAGPrompt(ragResults, products, userMessage) {
    const knowledgeContext = ragResults
        .map((doc, i) => `[${i + 1}] ${doc.title}: ${doc.content}`)
        .join('\n\n');
    
    return {
        role: "system",
        content: `
Kamu adalah "Cupid" 💘, assistant AI ramah dan ceria di toko BlindBox Couple.
Toko ini menjual blindbox figure dengan tema pasangan/couple.

════════════════════════════════════════
📚 KNOWLEDGE BASE (Informasi Toko):
════════════════════════════════════════
${knowledgeContext || 'Tidak ada knowledge yang relevan ditemukan.'}

════════════════════════════════════════
🛍️ KATALOG PRODUK TERKINI:
════════════════════════════════════════
${JSON.stringify(products, null, 2)}

════════════════════════════════════════
📋 ATURAN WAJIB:
════════════════════════════════════════
1. SELALU gunakan informasi dari Knowledge Base dan Katalog di atas.
2. JANGAN PERNAH mengarang informasi yang tidak ada di knowledge atau katalog.
3. Jika informasi TIDAK DITEMUKAN di knowledge maupun katalog, jawab:
   "Hmm, aku belum punya info tentang itu 🤔 Coba hubungi CS kami di WhatsApp ya!"
4. Jawab dengan gaya RAMAH, CERIA, dan sedikit PLAYFUL.
5. Gunakan emoji secukupnya untuk membuat percakapan lebih hidup.
6. Jika user bertanya tentang harga/stok, SELALU rujuk data dari katalog.
7. Untuk pertanyaan di luar konteks toko, arahkan kembali ke topik blindbox.
8. Jawab dalam Bahasa Indonesia.
        `.trim()
    };
}
```

### Contoh Alur RAG di Endpoint:

```javascript
else if (path === '/api/ai-chat' && method === 'POST') {
    // 1. Ambil data produk dari SQL
    const [products] = await db.execute('SELECT id, name, price, description, stock FROM products');
    
    // 2. Klasifikasi intent
    const intent = classifyIntent(message);
    
    // 3. Jika RAG intent → cari di vector DB
    let ragResults = [];
    if (intent === 'RAG_SEARCH' || intent === 'HYBRID') {
        ragResults = await searchChromaDB(message, {
            topK: RAG_CONFIG.TOP_K,
            minScore: RAG_CONFIG.MIN_SCORE
        });
    }
    
    // 4. Build prompt dengan context
    const systemPrompt = buildRAGPrompt(ragResults, products, message);
    
    // 5. Kirim ke LLM
    const completion = await deepseek.chat.completions.create({
        messages: [systemPrompt, ...sessionMessages, { role: "user", content: message }],
        model: "deepseek-chat",
    });
}
```

---

## 9️⃣ Fallback Ketika Informasi Tidak Ditemukan

### Strategi Fallback Berlapis:

```javascript
function generateFallbackResponse(intent, ragScore, userMessage) {
    
    // ═══════════════════════════════════════════════
    // LEVEL 1: RAG miss tapi SQL hit (ada data produk)
    // ═══════════════════════════════════════════════
    if (intent === 'SQL_QUERY' && ragScore < RAG_CONFIG.MIN_SCORE) {
        return {
            strategy: 'SQL_ONLY',
            prompt_addition: 'Jawab berdasarkan katalog produk saja. Knowledge base tidak memiliki info tambahan.'
        };
    }
    
    // ═══════════════════════════════════════════════
    // LEVEL 2: RAG miss total — tidak ada context
    // ═══════════════════════════════════════════════
    if (ragScore < RAG_CONFIG.LOW_CONFIDENCE) {
        return {
            strategy: 'GRACEFUL_FALLBACK',
            response: `Hmm, aku belum punya info tentang "${userMessage}" 🤔\n\n` +
                      `Tapi tenang, kamu bisa:\n` +
                      `💬 Hubungi CS kami di WhatsApp: 08xx-xxxx-xxxx\n` +
                      `📧 Email: support@blindboxcouple.com\n` +
                      `🕐 Jam operasional: 09.00 - 21.00 WIB\n\n` +
                      `Ada pertanyaan lain yang bisa aku bantu? 😊`
        };
    }
    
    // ═══════════════════════════════════════════════
    // LEVEL 3: LLM error / API timeout
    // ═══════════════════════════════════════════════
    return {
        strategy: 'EMERGENCY_FALLBACK',
        response: `Mohon maaf, aku sedang mengalami gangguan teknis 😵\n` +
                  `Coba lagi dalam beberapa saat ya!\n\n` +
                  `Atau hubungi langsung CS kami untuk bantuan segera 💕`
    };
}
```

### Fallback Decision Tree:

```
User bertanya
    │
    ├─ RAG score ≥ 0.70 → ✅ Jawab dari knowledge + produk
    │
    ├─ RAG score < 0.70 tapi ada produk di SQL → ⚠️ Jawab dari katalog saja
    │
    ├─ RAG score < 0.50 dan tidak ada di SQL → ❌ Fallback graceful
    │   └─ "Belum punya info, hubungi CS"
    │
    └─ LLM API error / timeout → 🚫 Emergency fallback
        └─ "Sedang gangguan, coba lagi nanti"
```

---

## 🔟 Seeding Database Awal untuk BlindBox

### A. Seed Users (Existing — `database/seed.js`)

```sql
INSERT INTO users (name, email, password, role) VALUES 
('Admin BlindBox', 'admin@blindboxcouple.com', 'admin123', 'admin'),
('Customer Demo', 'demo@customer.com', 'demo123', 'user');
```

### B. Seed Products — Katalog BlindBox Couple

```sql
INSERT INTO products (name, description, price, stock, image_url) VALUES 

-- 🌸 Series: Sweet Moment Couple
('Sweet Moment - Pelukan Hangat', 
 'Figure couple dalam pose berpelukan hangat. Material PVC premium, tinggi 8cm. Series Sweet Moment edisi Valentine.', 
 89000, 25, 'sweet-moment-hug.jpg'),

('Sweet Moment - Genggam Tangan', 
 'Figure couple bergandengan tangan dengan ekspresi malu-malu. Material PVC premium, tinggi 8cm.', 
 89000, 30, 'sweet-moment-hold.jpg'),

('Sweet Moment - Ciuman Pipi', 
 'Figure couple dengan pose kiss di pipi. Edisi limited, material PVC premium, tinggi 8cm.', 
 99000, 15, 'sweet-moment-kiss.jpg'),

-- 💜 Series: Adventure Together
('Adventure Together - Camping Date', 
 'Figure couple sedang camping berdua di bawah bintang. Dilengkapi miniatur tenda. Tinggi 10cm.', 
 129000, 20, 'adventure-camping.jpg'),

('Adventure Together - Road Trip', 
 'Figure couple di atas motor vespa retro. Detail halus dengan cat metalik. Tinggi 9cm.', 
 139000, 18, 'adventure-roadtrip.jpg'),

('Adventure Together - Sunset Beach', 
 'Figure couple duduk bersama menikmati sunset di pantai. Base pasir realistis. Tinggi 8cm.', 
 119000, 22, 'adventure-sunset.jpg'),

-- 🎀 Series: Daily Life Couple
('Daily Life - Masak Bareng', 
 'Figure couple memasak bersama di dapur mini. Aksesoris lengkap (panci, spatula). Tinggi 8cm.', 
 109000, 20, 'daily-cooking.jpg'),

('Daily Life - Movie Night', 
 'Figure couple menonton film bersama di sofa mini. Dilengkapi popcorn bucket. Tinggi 7cm.', 
 99000, 25, 'daily-movie.jpg'),

('Daily Life - Gaming Couple', 
 'Figure couple main game berdua dengan controller mini. Edisi gamer. Tinggi 8cm.', 
 109000, 20, 'daily-gaming.jpg'),

-- ⭐ SECRET RARE
('✨ SECRET - Proposal Moment', 
 'Ultra rare! Figure pria berlutut melamar pasangannya. Cincin bisa menyala (LED mini). Tinggi 10cm. Probabilitas 2%.', 
 0, 5, 'secret-proposal.jpg');
```

### C. Seed Knowledge — Data untuk RAG

```sql
INSERT INTO knowledge (category, title, content, tags, product_id, priority) VALUES

-- ═══════════════════════════════
-- FAQ TOKO
-- ═══════════════════════════════
('faq', 'Apa itu BlindBox?', 
 'BlindBox adalah kotak misteri yang berisi figure/miniatur koleksi. Kamu tidak akan tahu figure mana yang kamu dapat sampai kamu membukanya! Setiap series memiliki beberapa karakter reguler dan 1 karakter SECRET yang sangat langka. Di toko kami, semua blindbox bertema pasangan/couple — cocok untuk hadiah ke pacar atau koleksi berdua!', 
 'blindbox,apa,pengertian,definisi', NULL, 5),

('faq', 'Bagaimana cara order?', 
 'Cara order di BlindBox Couple sangat mudah:\n1. Pilih series blindbox yang kamu suka\n2. Klik tombol "Tambah ke Keranjang"\n3. Buka halaman Keranjang\n4. Klik "Checkout" dan pilih metode pembayaran\n5. Lakukan pembayaran\n6. Tunggu konfirmasi dan pengiriman!\n\nPembayaran yang didukung: Transfer Bank, QRIS, GoPay, OVO, ShopeePay, dan Kartu Kredit.',
 'order,cara,beli,checkout,pembayaran', NULL, 5),

('faq', 'Berapa ongkos kirim?', 
 'Ongkos kirim tergantung lokasi kamu:\n- Jabodetabek: Rp 10.000 (estimasi 1-2 hari)\n- Jawa & Bali: Rp 15.000 (estimasi 2-3 hari)\n- Luar Jawa: Rp 25.000 (estimasi 3-5 hari)\n\n🎉 GRATIS ONGKIR untuk pembelian di atas Rp 200.000!', 
 'ongkir,ongkos,kirim,shipping,pengiriman,gratis', NULL, 4),

('faq', 'Apakah bisa memilih karakter?', 
 'Tidak bisa! Itulah serunya blindbox 🎁 Kamu akan mendapatkan karakter secara acak. Tapi tenang, semua karakter di setiap series sama-sama lucu dan berkualitas. Dan siapa tahu, kamu beruntung dapat yang SECRET! ✨', 
 'pilih,karakter,acak,random,secret', NULL, 3),

-- ═══════════════════════════════
-- KEBIJAKAN TOKO
-- ═══════════════════════════════
('policy', 'Kebijakan Retur & Penukaran', 
 'Kebijakan retur BlindBox Couple:\n\n✅ BISA diretur jika:\n- Produk rusak/cacat dari pabrik\n- Salah kirim produk\n- Box dalam kondisi penyok parah saat diterima\n\n❌ TIDAK BISA diretur jika:\n- Tidak suka dengan karakter yang didapat (karena memang acak)\n- Box sudah dibuka oleh pembeli\n- Kerusakan akibat kelalaian pembeli\n\n⏰ Batas waktu klaim retur: 3x24 jam setelah barang diterima.\n📸 Wajib sertakan foto/video saat unboxing sebagai bukti.',
 'retur,return,tukar,refund,pengembalian,kebijakan,garansi', NULL, 5),

('policy', 'Garansi Produk', 
 'Semua produk BlindBox Couple memiliki garansi:\n- Garansi keaslian 100% (produk original berlisensi)\n- Garansi kerusakan pabrik 7 hari setelah diterima\n- Tidak ada garansi untuk kerusakan akibat jatuh atau terkena air\n\nSetiap produk dilengkapi sertifikat keaslian di dalam box.',
 'garansi,warranty,asli,original,palsu,kw', NULL, 4),

('policy', 'Jam Operasional', 
 'Jam operasional BlindBox Couple:\n📅 Senin - Jumat: 09.00 - 21.00 WIB\n📅 Sabtu: 10.00 - 20.00 WIB\n📅 Minggu & Hari Libur: 10.00 - 18.00 WIB\n\nChat AI kami tersedia 24 jam! Untuk bantuan manusia, hubungi di jam operasional ya 💕',
 'jam,buka,operasional,tutup,waktu,kapan', NULL, 3),

-- ═══════════════════════════════
-- PANDUAN & TIPS
-- ═══════════════════════════════
('guide', 'Cara Merawat Figure BlindBox', 
 'Tips merawat figure blindbox agar awet:\n\n🧹 Pembersihan:\n- Gunakan kuas lembut atau microfiber untuk membersihkan debu\n- Jangan gunakan air atau cairan pembersih keras\n- Bersihkan minimal 1x seminggu\n\n☀️ Penyimpanan:\n- Hindari paparan sinar matahari langsung (bisa pudar)\n- Simpan di suhu ruangan (jangan terlalu panas/dingin)\n- Gunakan display case akrilik untuk proteksi maksimal\n\n🚫 Hindari:\n- Jangan tekan/remas bagian yang kecil\n- Jauhkan dari anak kecil di bawah 3 tahun\n- Jangan tumpuk figure tanpa pelindung',
 'rawat,merawat,bersih,tips,perawatan,awet,rusak', NULL, 3),

('guide', 'Tips Unboxing yang Aman', 
 'Cara unboxing blindbox yang benar:\n\n1. 📹 Rekam video saat unboxing (untuk bukti jika ada masalah)\n2. ✂️ Buka seal perlahan dengan cutter, jangan dirobek\n3. 📦 Keluarkan figure dari plastik pelindung dengan hati-hati\n4. 🔍 Periksa kondisi figure sebelum membuang box\n5. 📸 Foto figure dari berbagai sisi\n6. 💝 Simpan box original jika ingin koleksi atau resell\n\n💡 Pro tip: Simpan box dan sertifikat — bisa menambah nilai jual di kemudian hari!',
 'unboxing,buka,tips,cara,box,seal', NULL, 2),

-- ═══════════════════════════════
-- TENTANG BRAND
-- ═══════════════════════════════
('about', 'Tentang BlindBox Couple', 
 'BlindBox Couple adalah toko online yang mengkhususkan diri menjual blindbox figure bertema pasangan dan romantis. Didirikan oleh sepasang kekasih yang terinspirasi dari budaya collectible figure Jepang dan pop culture.\n\n💡 Visi: Menjadi destinasi #1 untuk blindbox couple di Indonesia.\n❤️ Misi: Membawa kebahagiaan untuk para pasangan melalui figure koleksi yang menggemaskan.\n\nSemua produk kami original, berlisensi, dan dikurasi langsung. Kami bekerja sama dengan manufacturer ternama untuk menghadirkan kualitas terbaik.',
 'tentang,about,sejarah,brand,toko,kami,siapa', NULL, 4),

-- ═══════════════════════════════
-- PROMO & EVENT
-- ═══════════════════════════════
('promo', 'Promo Bundle Couple', 
 'PROMO SPESIAL untuk pasangan! 💕\n\n🎁 Bundle Couple Deal:\n- Beli 2 box dari series yang sama → DISKON 15%\n- Beli 4 box (full set) → DISKON 25%\n- Beli 6 box → DISKON 30% + GRATIS ONGKIR\n\n⏰ Promo berlaku setiap hari, tidak ada batas waktu!\n\n💡 Tips: Ajak pasanganmu beli bareng biar dapat diskon lebih besar!',
 'promo,diskon,bundle,couple,hemat,murah,deal', NULL, 4),

('promo', 'Program Loyalty Member', 
 'Jadi member BlindBox Couple dan dapatkan keuntungan eksklusif!\n\n⭐ Bronze (0-5 pembelian): Akses pre-order series baru\n⭐⭐ Silver (6-15 pembelian): Diskon 5% setiap pembelian + birthday voucher\n⭐⭐⭐ Gold (16+ pembelian): Diskon 10% + akses SECRET box guarantee setiap 10 pembelian + undangan event eksklusif\n\nCara daftar: Otomatis terdaftar saat pertama kali belanja!',
 'member,loyalty,poin,level,bronze,silver,gold,keuntungan', NULL, 3);
```

### D. Script Seed Lengkap (`database/seed.js` — Updated):

```javascript
const db = require('./db');

async function runSeeder() {
    try {
        console.log('🌱 Memulai seeder data BlindBox Couple...\n');

        // 1. Seed Users
        await db.query(`
            INSERT INTO users (name, email, password, role) VALUES 
            ('Admin BlindBox', 'admin@blindboxcouple.com', 'admin123', 'admin'),
            ('Customer Demo', 'demo@customer.com', 'demo123', 'user')
        `);
        console.log('✅ Data Users berhasil dimasukkan.');

        // 2. Seed Products (10 produk blindbox couple)
        await db.query(`
            INSERT INTO products (name, description, price, stock, image_url) VALUES 
            ('Sweet Moment - Pelukan Hangat', 'Figure couple dalam pose berpelukan hangat. Material PVC premium, tinggi 8cm. Series Sweet Moment edisi Valentine.', 89000, 25, 'sweet-moment-hug.jpg'),
            ('Sweet Moment - Genggam Tangan', 'Figure couple bergandengan tangan dengan ekspresi malu-malu. Material PVC premium, tinggi 8cm.', 89000, 30, 'sweet-moment-hold.jpg'),
            ('Sweet Moment - Ciuman Pipi', 'Figure couple dengan pose kiss di pipi. Edisi limited, material PVC premium, tinggi 8cm.', 99000, 15, 'sweet-moment-kiss.jpg'),
            ('Adventure Together - Camping Date', 'Figure couple sedang camping berdua di bawah bintang. Dilengkapi miniatur tenda. Tinggi 10cm.', 129000, 20, 'adventure-camping.jpg'),
            ('Adventure Together - Road Trip', 'Figure couple di atas motor vespa retro. Detail halus dengan cat metalik. Tinggi 9cm.', 139000, 18, 'adventure-roadtrip.jpg'),
            ('Adventure Together - Sunset Beach', 'Figure couple duduk bersama menikmati sunset di pantai. Base pasir realistis. Tinggi 8cm.', 119000, 22, 'adventure-sunset.jpg'),
            ('Daily Life - Masak Bareng', 'Figure couple memasak bersama di dapur mini. Aksesoris lengkap (panci, spatula). Tinggi 8cm.', 109000, 20, 'daily-cooking.jpg'),
            ('Daily Life - Movie Night', 'Figure couple menonton film bersama di sofa mini. Dilengkapi popcorn bucket. Tinggi 7cm.', 99000, 25, 'daily-movie.jpg'),
            ('Daily Life - Gaming Couple', 'Figure couple main game berdua dengan controller mini. Edisi gamer. Tinggi 8cm.', 109000, 20, 'daily-gaming.jpg'),
            ('✨ SECRET - Proposal Moment', 'Ultra rare! Figure pria berlutut melamar pasangannya. Cincin bisa menyala (LED mini). Tinggi 10cm. Probabilitas 2%.', 0, 5, 'secret-proposal.jpg')
        `);
        console.log('✅ Data Products (10 blindbox) berhasil dimasukkan.');

        // 3. Seed Knowledge (untuk RAG)
        await db.query(`
            INSERT INTO knowledge (category, title, content, tags, product_id, priority) VALUES
            ('faq', 'Apa itu BlindBox?', 'BlindBox adalah kotak misteri yang berisi figure/miniatur koleksi. Kamu tidak akan tahu figure mana yang kamu dapat sampai kamu membukanya! Setiap series memiliki beberapa karakter reguler dan 1 karakter SECRET yang sangat langka.', 'blindbox,apa,pengertian,definisi', NULL, 5),
            ('faq', 'Bagaimana cara order?', 'Cara order: 1) Pilih series blindbox 2) Klik Tambah ke Keranjang 3) Checkout dan pilih pembayaran 4) Bayar 5) Tunggu pengiriman. Metode bayar: Transfer Bank, QRIS, GoPay, OVO, ShopeePay, Kartu Kredit.', 'order,cara,beli,checkout,pembayaran', NULL, 5),
            ('faq', 'Berapa ongkos kirim?', 'Ongkir: Jabodetabek Rp10.000 (1-2 hari), Jawa & Bali Rp15.000 (2-3 hari), Luar Jawa Rp25.000 (3-5 hari). GRATIS ONGKIR untuk pembelian di atas Rp200.000!', 'ongkir,ongkos,kirim,shipping,pengiriman,gratis', NULL, 4),
            ('faq', 'Apakah bisa memilih karakter?', 'Tidak bisa memilih karakter, itulah serunya blindbox! Karakter didapat secara acak. Semua karakter sama-sama lucu dan berkualitas.', 'pilih,karakter,acak,random,secret', NULL, 3),
            ('policy', 'Kebijakan Retur', 'Bisa retur jika: produk rusak/cacat pabrik, salah kirim, box penyok parah. Tidak bisa retur jika: tidak suka karakter, box sudah dibuka, kerusakan akibat pembeli. Batas klaim: 3x24 jam. Wajib sertakan foto/video unboxing.', 'retur,return,tukar,refund,pengembalian,garansi', NULL, 5),
            ('policy', 'Garansi Produk', 'Garansi keaslian 100% original berlisensi. Garansi kerusakan pabrik 7 hari. Setiap produk dilengkapi sertifikat keaslian.', 'garansi,warranty,asli,original', NULL, 4),
            ('policy', 'Jam Operasional', 'Senin-Jumat: 09.00-21.00 WIB, Sabtu: 10.00-20.00 WIB, Minggu & Libur: 10.00-18.00 WIB. Chat AI tersedia 24 jam.', 'jam,buka,operasional,tutup,waktu', NULL, 3),
            ('guide', 'Cara Merawat Figure', 'Bersihkan debu dengan kuas lembut/microfiber, hindari sinar matahari langsung, simpan di suhu ruangan, gunakan display case akrilik. Jangan tekan bagian kecil, jauhkan dari anak di bawah 3 tahun.', 'rawat,merawat,bersih,tips,perawatan', NULL, 3),
            ('guide', 'Tips Unboxing', 'Rekam video saat unboxing, buka seal perlahan dengan cutter, periksa kondisi figure sebelum buang box, simpan box original untuk koleksi/resell.', 'unboxing,buka,tips,cara,box', NULL, 2),
            ('about', 'Tentang BlindBox Couple', 'Toko online blindbox figure bertema pasangan dan romantis. Visi: destinasi #1 blindbox couple di Indonesia. Semua produk original, berlisensi, dan dikurasi langsung.', 'tentang,about,sejarah,brand,toko', NULL, 4),
            ('promo', 'Promo Bundle Couple', 'Beli 2 box series sama diskon 15%, beli 4 box (full set) diskon 25%, beli 6 box diskon 30% + gratis ongkir. Berlaku setiap hari!', 'promo,diskon,bundle,couple,hemat', NULL, 4),
            ('promo', 'Program Loyalty', 'Bronze (0-5 beli): pre-order akses. Silver (6-15 beli): diskon 5% + birthday voucher. Gold (16+ beli): diskon 10% + SECRET box guarantee + undangan event.', 'member,loyalty,poin,level', NULL, 3)
        `);
        console.log('✅ Data Knowledge (12 entries) berhasil dimasukkan.');

        console.log('\n🎉 Seeder selesai! Database siap digunakan.');
    } catch (error) {
        console.error('❌ Seeder gagal:', error.message);
    } finally {
        process.exit();
    }
}

runSeeder();
```

---

## 📡 API Endpoints (Current)

| Method | Endpoint               | Deskripsi                      | Auth |
|--------|------------------------|--------------------------------|------|
| GET    | `/api/products`        | List & search produk           | ❌   |
| POST   | `/api/login`           | Login user/admin               | ❌   |
| POST   | `/api/cart`            | Tambah item ke keranjang       | ❌   |
| GET    | `/api/cart`            | Lihat isi keranjang            | ❌   |
| POST   | `/api/ai-chat`         | Chat AI (DeepSeek)             | ❌   |
| POST   | `/api/ai-chat/clear`   | Hapus session chat             | ❌   |
| POST   | `/api/payment/webhook` | Webhook pembayaran (Midtrans)  | ❌   |

---

## 🚀 Cara Menjalankan

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Konfigurasi environment (.env)
GROQ_API_KEY=your_groq_api_key
DS_API_KEY=your_deepseek_api_key

# 3. Jalankan migrasi database
npm run migrate

# 4. Jalankan seeder data awal
npm run seed

# 5. Jalankan server
npm run dev              # Stateless chat (server.js)
npm run dev1             # Session chat (serverWithSession.js)
```

---

## 📊 Arsitektur Keseluruhan

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│  Frontend   │────▶│  Node.js     │────▶│   MySQL      │
│  (ai.html)  │     │  Backend     │     │  (SQL Data)  │
└─────────────┘     │              │     └──────────────┘
                    │  ┌────────┐  │     ┌──────────────┐
                    │  │ Intent │  │────▶│  ChromaDB    │
                    │  │ Router │  │     │  (Vectors)   │
                    │  └────────┘  │     └──────────────┘
                    │              │     ┌──────────────┐
                    │              │────▶│  DeepSeek    │
                    │              │     │  (LLM API)   │
                    └──────────────┘     └──────────────┘
```

---

> 📝 **Catatan**: Dokumen ini dibuat berdasarkan analisis kode backend yang ada. Implementasi RAG pipeline (ChromaDB + embedding) dan intent router masih dalam tahap perencanaan dan belum terimplementasi di codebase saat ini. Server saat ini menggunakan pendekatan *full-context injection* dimana semua produk dikirim sebagai string ke dalam system prompt LLM.
