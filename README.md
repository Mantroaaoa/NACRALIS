# 🎁 BLIND — BlindBox Couple E-Commerce Platform

> Platform e-commerce toko blind box bertema pasangan/couple, dilengkapi AI Chatbot dengan arsitektur RAG (Retrieval-Augmented Generation) untuk customer service otomatis 24 jam.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Node](https://img.shields.io/badge/Node.js-18%2B-green)
![MySQL](https://img.shields.io/badge/MySQL-8.0-blue)
![License](https://img.shields.io/badge/license-private-red)

---

## 📖 Tentang Proyek

**BLIND** adalah platform toko online yang menjual blind box figure bertema couple. Proyek ini dibangun dari nol menggunakan **Node.js native** (tanpa framework) sebagai bagian dari pembelajaran arsitektur backend, dan mengintegrasikan **LLM (Large Language Model)** sebagai virtual assistant toko.

### ✨ Fitur Utama

| Fitur | Deskripsi |
|---|---|
| 🛍️ **Katalog Produk** | Browse & pencarian produk blind box |
| 🔐 **Autentikasi** | Login multi-role (admin & customer) |
| 🛒 **Shopping Cart** | Keranjang belanja per pengguna |
| 💳 **Payment Gateway** | Integrasi webhook status pembayaran |
| 🤖 **AI Chatbot** | Customer service otomatis dengan konteks percakapan |
| 🧠 **RAG Pipeline** | Jawaban AI berbasis knowledge base (anti-halusinasi) |

---

## 🏗️ Arsitektur Sistem

┌─────────────┐ ┌──────────────┐ ┌──────────────┐
│ Frontend │────▶│ Backend │────▶│ MySQL │
│ (HTML/JS) │ │ (Node.js) │ │ (SQL Data) │
└─────────────┘ │ │ └──────────────┘
│ ┌──────────┐ │ ┌──────────────┐
│ │ Intent │ │────▶│ Knowledge │
│ │ Router │ │ │ Base (RAG) │
│ └──────────┘ │ └──────────────┘
│ │ ┌──────────────┐
│ │────▶│ LLM API │
└──────────────┘ └──────────────┘


### Arsitektur AI Chatbot

Chatbot menggunakan pendekatan **RAG (Retrieval-Augmented Generation)**:

1. **Retrieve** — Pertanyaan user dicocokkan dengan knowledge base toko (FAQ, kebijakan, panduan) menggunakan full-text search.
2. **Augment** — Hasil retrieval + data produk real-time dari database diinjeksikan ke system prompt.
3. **Generate** — LLM menghasilkan jawaban yang terikat pada data resmi toko.
4. **Guardrails** — Aturan sistem diperkuat setiap turn untuk mencegah jailbreak & halusinasi.

| Data | Strategi | Alasan |
|---|---|---|
| Produk, stok, harga, transaksi | **SQL** | Real-time, relasional, butuh integritas |
| FAQ, kebijakan, panduan, lore produk | **RAG** | Teks panjang, diakses via natural language |

### Strategi Fallback

Pertanyaan user
├─ Ditemukan di Knowledge Base → ✅ Jawab dari knowledge
├─ Hanya ada di katalog produk → ⚠️ Jawab dari katalog
├─ Tidak ditemukan keduanya → ❌ Graceful fallback (arahkan ke CS)
└─ LLM/API error → 🚫 Emergency fallback


---

## 🛠️ Tech Stack

| Komponen | Teknologi |
|---|---|
| Runtime | Node.js (native `http` module) |
| Database | MySQL 8.0 (Docker) |
| AI Provider | DeepSeek Chat |
| AI Fallback | Groq |
| Dev Tooling | Nodemon, dotenv |

---

## 📡 API Overview

| Method | Endpoint | Deskripsi |
|---|---|---|
| `GET` | `/api/products` | List & pencarian produk |
| `POST` | `/api/login` | Autentikasi pengguna |
| `POST` | `/api/cart` | Tambah item ke keranjang |
| `GET` | `/api/cart` | Lihat isi keranjang |
| `POST` | `/api/ai-chat` | Chat dengan AI assistant |
| `POST` | `/api/ai-chat/clear` | Reset session percakapan |
| `POST` | `/api/payment/webhook` | Callback status pembayaran |

---

## 🚀 Memulai

### Prasyarat

- Node.js ≥ 18
- MySQL 8.0 (lokal atau Docker)
- API key LLM provider (DeepSeek / Groq)

### Instalasi

```bash
# 1. Clone repository
git clone https://github.com/Mantroaaoa/BLIND.git
cd BLIND/backend

# 2. Install dependencies
npm install

# 3. Konfigurasi environment variable
cp .env.example .env
# lalu isi:
# DS_API_KEY=<deepseek api key>
# GROQ_API_KEY=<groq api key>
# DB_HOST, DB_USER, DB_PASS, DB_NAME

# 4. Setup database (migrasi + seed)
npm run migrate
npm run seed

# 5. Jalankan server
npm run dev

Server berjalan di http://localhost:3000.
📂 Struktur Proyek

BLIND/
├── assets/                # Aset frontend (gambar, ikon)
├── backend/
│   ├── server.js          # Entry point server
│   ├── database/          # Koneksi, migrasi, seeder, schema
│   ├── controllers/       # Logic per modul
│   └── .env.example       # Template environment variable
├── style/                 # Stylesheet frontend
└── index.html             # Halaman utama

🧪 Testing AI Chatbot

Skenario pengujian utama untuk memvalidasi kualitas chatbot:
Skenario 	Tujuan
Pertanyaan FAQ ("berapa ongkir?") 	Validasi retrieval dari knowledge base
Pertanyaan stok produk 	Validasi data real-time dari SQL
Multi-turn conversation 	Validasi memori konteks antar pesan
Menanyakan produk yang tidak ada 	Validasi anti-halusinasi
Prompt jailbreak 	Validasi guardrails sistem
🗺️ Roadmap

    CRUD produk & keranjang
    AI chatbot dengan session memory
    RAG pipeline (full-text search)
    Vector database (ChromaDB) untuk semantic search
    Embedding model multilingual
    Intent router (SQL / RAG / General routing)
    Autentikasi JWT & hashing password
    Deploy production

👥 Kontributor

    @ekarunawaada-netizen
    @Mantroaaoa

📄 License

Proyek ini bersifat privat. Seluruh hak cipta dilindungi.


## 🔑 Prinsip yang Saya Terapkan

| Dihapus dari README lama | Kenapa |
|---|---|
| ❌ Full system prompt AI | prompt = aset inti; membocorkannya memudahkan orang bypass guardrails |
| ❌ Isi seed data & SQL lengkap | Detail internal database tidak perlu dipamerkan |
| ❌ Kode implementasi (router, fallback, embedding) | README ≠ dokumentasi teknis internal; cukup di folder `docs/` |
| ❌ Nama kolom & struktur tabel detail | Rentan jadi target serangan kalau repo dibuka |

## 💡 Saran Tambahan

1. **Simpan dokumen lama sebagai `docs/ARCHITECTURE.md`** (private/internal) — itu berguna untuk tim, bukan untuk publik.
2. **Buat `.env.example`** tanpa key asli, dan pastikan `.gitignore` memuat `.env` ✅ (sudah ada di repo kamu).
3. Tambahkan **screenshot UI chat** di README — bagian "Tentang Proyek" jauh lebih hidup dengan 1 gambar:
   ```markdown
   ![Chat UI](assets/screenshot-chat.png)

Mau saya buatkan juga versi docs/ARCHITECTURE.md yang lebih teknis (untuk internal/presentasi dosen) dengan dokumentasi lama yang sudah dirapikan? 📄
ya buatkan

Berikutdocs/ARCHITECTURE.md` — dokumentasi teknis internal yang lebih rapi, terstruktur, dan tetap memuat semua detail penting dari dokumen lama:

# 🏗️ BLIND — Technical Architecture Documentation

> Dokumentasi internal untuk timembang. Membahas keputusan arsitektur, strategi data, desain AI pipeline, dan implementasi teknis secara mendalam.
>
> ⚠️ **Dokumen ini bersifat internal.** Jangan dipublikasikan berisi API key, prompt final, atau kredensial apapun.

---

## Daftar Isi

1. [Gambaran Umum Sistem](#1-gambaran-umum-sistem)
2. [Stri Data: SQL vs RAG](#2-strategi-data-sql-vs-rag)
3. [Skema Database](#3-skema-database)
4. [RAG Pipeline](#4-rag-pipeline)
5. [Vector Database & Embedding](#5-vector-database--embedding)
6. [Intent Router](#6-intent-router)
7. [Prompt Engineering](#7-prompt-engineering)
8. [Similarity Threshold & Fallback](#8-similarity-threshold--fallback)
9. [Session Management](#9-session-management)
10. [API Reference](#10-api-reference)
11. [Keputusan Arsitektur (ADR)](#11-keputusan-arsitektur-adr)
12. [Roadmap Teknis](#12-roadmap-teknis)

---

## 1. Gambaran Umum Sistem

┌─────────────┐ ┌───────────────────┐ ┌──────────────┐
│ Frontend │────▶│ Backend (Node) │────▶│ MySQL │
│ HTML/JS/ │ native http │ │ (Docker) │
│ CSS │ │ │ └──────────────┘
└─────────────┘ │ ┌─────────────┐ │ ┌──────────────┐
│ │ Intent │ │────▶│ Knowledge │
│ │ Router │ │ │ Base (RAG) │
│ └─────────────┘ │ └──────────────┘
│ ┌─────────────┐ │ ┌──────────────┐
│ │ Session │ │────▶│ DeepSeek / │
│ │ Store │ │ │ Groq (LLM) │
│ └─────────────┘ │ └──────────────┘
└───────────────────┘


### Komponen

| Komponen | Teknologi | Tanggung Jawab |
|---|---|---|
| Frontend | HTML, CSS, Vanilla JS | UI chat, katalog, cart |
| Backend | Node.js native `http` | Routing, business logic, AI orchestration |
| Database | MySQL 8.0 (mysql2 pool) | Data transaksional + knowledge base |
| LLM Utama | DeepSeek `deepseek-chat` | Generate jawaban |
| LLM Fallback | Groq (`openai/gpt-oss-120b`) | Backup saat DeepSeek down |

### Alur Request AI Chat

POST /api/ai-chat
│
├─ 1. Validasi body (message wajib ada)
├─ 2. Resolve/create session (header x-session-id atau body)
├─ 3. RETRIEVE → searchKnowledge(message) dari tabel Knowledge
├─ 4. FETCH → data produk real-time dari tabel Product
├─ 5. AUGMENT → build system prompt (knowledge + produk + aturan)
├─ 6. LOAD → history percakapan session (max 10 pesan)
├─ 7. GUARD → reinforcement message setelah history
├─ 8. GENERATE → panggil LLM
├─ 9. SAVE → simpan balasan ke session
└─ 10. RESPONSE → { status, sessionId, data }


---

## 2. Strategi Data: SQL vs RAG

Prinsip pembagian: **data yang berubah real-time & butuh integritas → SQL; data statis teks-panjang & diakses natural language → RAG.**

### Tetap di SQL

| Tabel | Isi | Alasan |
|---|---|---|
| `Akun` | Akun user & admin (role-based) | Auth, FK, relasi ke transaksi |
| `Product` | Katalog produk (nama, harga, stok) | Stok & harga real-time, CRUD admin |
| `Cart` / `Cart_Item` | Keranjang per user | Relasi many-to-many user↔produk |
| `Orders` | Transaksi & status pembayaran | Webhook payment, audit trail |

### Masuk RAG (tabel `Knowledge`)

| Kategori | Contoh | Al |
|---|---|---|
| `faq` | "Apa itu blindbox?", cara order, ongkir | Jawaban tetap, jarang berubah |
| `product_lore` | Cerita series, makna desain couple | Teks panjang, cocok semantic search |
| `policy` | Retur, garansi, jam operasional | Dokumen statis |
| `guide` | Merawat figure, tips unboxing | Konten edukatif |
| `promo` | Promo bundle, loyalty member | Teks-heavy, musiman |
| `about` | Sejarah & visi brand | Konten naratif |

### Rationale

> LLM **tidak boleh** jadi sumber kebenaran untuk data dinamis. Harga dan stok selalu diambil dari SQL saat request terjadi, sehingga jawaban AI selalu sinkron dengan database — bukan dari memori training model.

---

## 3. Skema Database

### Tabel `Knowledge` (khusus RAG)

```sql
CREATE TABLE Knowledge (
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Kategorisasi
    kategori ENUM('faq','product_lore','policy','guide','promo','about') NOT NULL,

    -- Konten
    judul   VARCHAR(255) NOT NULL,
    konten  TEXT NOT NULL,
    tags    VARCHAR(500) DEFAULT NULL,      -- comma-separated: "retur,garansi,refund"

    -- Relasi opsional ke produk
    product_id INT DEFAULT NULL,            -- NULL jika bukan product-specific

    -- Metadata
    is_active BOOLEAN DEFAULT TRUE,         -- soft
    priority  INT DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id) REFERENCES Product(id_product) ON DELETE SET NULL,

    INDEX idx_kategori (kategori),
    INDEX idx_active (is_active),
    FULLTEXT INDEX idx_search (judul, konten, tags)
);

Catatan desain:

    FULLTEXT INDEX dipakai untuk retrieval fase 1 (sebelum migrasi ke vector DB).
    tags mendukung pencarian kata kunci yang tidak muncul di konten (misal user bilang "refund" padahal konten bilang "retur").
    is_active memungkinkan admin menonaktifkan knowledge tanpa menghapus data.

Tabel Inti (ringkas)
Tabel 	Kolom Kunci 	Relasi
Akun 	id_akun, username, email, password, role 	—
Product 	id_product, nama_product, deskripsi_product, harga_product, stok, foto_product 	—
Cart 	id_cart, id_akun 	FK → Akun
Cart_Item 	id_cart_item, id_cart, id_product, jumlah 	FK → Cart, Product
Orders 	id_orders, id_akun, status_pesanan, ... 	FK → Akun
4. RAG Pipeline

Fase saat ini: retrieval berbasis MySQL FULLTEXT SEARCH (implementasi cepat, tanpa infrastruktur tambahan). Fase berikutnya: migrasi ke vector database untuk semantic search.
Implementasi Saat Ini (lib/rag.js)

const db = require('../database/db');
const TOP_K = 3;

async function searchKnowledge(userMessage) {
    const [rows] = await db.execute(
        `SELECT judul, konten, kategori,
                MATCH(judul, konten, tags) AGAINST(? IN NATURAL LANGUAGE MODE) AS score
         FROM Knowledge
         WHERE is_active = TRUE
           AND MATCH(judul, konten, tags) AGAINST(? IN NATURAL LANGUAGE MODE)
         ORDER BY score DESC
         LIMIT ?`,
        [userMessage, userMessage, String(TOP_K)]
    );
    return rows;
}

module.exports = { searchKnowledge };

Karakteristik:

    NATURAL LANGUAGE MODE → MySQL otomatis ranking berdasarkan relevance.
    Query user dipakai apa adanya (Bahasa Indonesia conversational masih cukup ter-cocokkan lewat FULLTEXT + kolom tags).
    Error retrieval di-catch dan tidak crash — chat lanjut tanpa knowledge context (degraded, bukan down).

Rencana Migrasi ke Semantic Search

Fase 1 (SEKARANG) : MySQL FULLTEXT  → keyword-ish matching
Fase 2 (NEXT)     : ChromaDB + all-MiniLM-L6-v2 → semantic matching

Masalah yang diselesaikan di Fase 2: user tanya "kalau barangnya rusak gimana?" — tidak mengandung kata "retur", jadi FULLTEXT bisa miss. Semantic search menangkap maknanya.
5. Vector Database & Embedding
Pilihan: ChromaDB
Kriteria 	Alasan
Setup 	pip install chromadb atau 1 perintah Docker
Skala 	Cukup untuk < 100K dokumen (katalog kecil)
Metadata filter 	Support filter by kategori, product_id
Persistensi 	Disk-based, aman saat restart
Biaya 	Gratis, lokal

# Docker setup
docker run -d --name chromadb -p 8000:8000 -v chroma_data:/chroma/chroma chromadb/chroma:latest

Embedding Model: all-MiniLM-L6-v2
Aspek 	Detail
Dimensi 	384
Bahasa 	Multilingual (termasuk Bahasa Indonesia)
Ukuran 	~80 MB, jalan lokal
Biaya 	Gratis
Contoh Indexing (Python, side-script)

from sentence_transformers import SentenceTransformer
import chromadb

model = SentenceTransformer('all-MiniLM-L6-v2')
client = chromadb.HttpClient(host="localhost", port=8000)

collection = client.get_or_create_collection(
    name="blindbox_knowledge",
    metadata={"hnsw:space": "cosine"}
)

# Ambil dari MySQL → embed → simpan
texts, metadatas, ids = fetch_knowledge_from_mysql()  # helper
collection.add(
    documents=texts,
    embeddings=model.encode(texts).tolist(),
    ids=ids,
    metadatas=metadatas  # {"kategori": "policy", "priority": 5, ...}
)

    ⚠️ Sync strategy: setiap admin mengubah tabel Knowledge, jalankan ulang indexing script (atau nanti: trigger webhook internal). Dokumen di ChromaDB menggunakan id = knowledge.id sebagai primary key agar mudah di-upsert/delete.

6. Intent Router

Mengklasifikasikan pesan user untuk menentukan sumber data yang perlu di-retrieve.

function classifyIntent(message) {
    const msg = message.toLowerCase();

    const sqlKeywords = [
        'harga', 'stok', 'stock', 'berapa', 'price', 'tersedia',
        'available', 'beli', 'order', 'produk', 'katalog',
        'termurah', 'termahal', 'terbaru', 'murah', 'mahal'
    ];

    const ragKeywords = [
        'apa itu', 'bagaimana', 'cara', 'kenapa', 'mengapa',
        'kebijakan', 'retur', 'return', 'garansi', 'warranty',
        'pengiriman', 'ongkir', 'jam buka', 'tentang', 'sejarah',
        'tips', 'panduan', 'promo', 'event', 'diskon', 'voucher'
    ];

    const hasSqlIntent = sqlKeywords.some(kw => msg.includes(kw));
    const hasRagIntent = ragKeywords.some(kw => msg.includes(kw));

    if (hasSqlIntent && hasRagIntent) return 'HYBRID';
    if (hasSqlIntent) return 'SQL_QUERY';
    if (hasRagIntent) return 'RAG_SEARCH';
    return 'GENERAL_CHAT';
}

Matriks Routing
Intent 	Sumber Data 	Contoh
SQL_QUERY 	MySQL Product 	"Berapa harga blindbox?"
RAG_SEARCH 	Knowledge Base 	"Apa kebijakan retur?"
HYBRID 	SQL + RAG 	"Cara order yang paling murah?"
GENERAL_CHAT 	LLM langsung 	"Halo!", "Makasih ya"

    📌 Catatan implementasi saat ini: versi live mengambil keduanya (produk + knowledge) di setiap request untuk menyederhanakan pipeline. Intent router akan diaktifkan saat volume context jadi besar — untuk menghemat token dan latensi.

7. Prompt Engineering
Struktur System Prompt

┌─────────────────────────────────────────┐
│ 1. PERSONA                              │
│    "Boxy" — assistant toko blind box    │
│    couple, gaya ramah & ceria           │
├─────────────────────────────────────────┤
│ 2. KNOWLEDGE CONTEXT                    │
│    Hasil RAG (top-k) atau "TIDAK ADA."  │
├─────────────────────────────────────────┤
│ 3. PRODUCT CONTEXT                      │
│    JSON produk real-time dari SQL       │
├─────────────────────────────────────────┤
│ 4. ATURAN ABSOLUT (6 rules)             │
│    - Hanya jawab dari context           │
│    - Dilarang mengarang                 │
│    - Tolak topik di luar toko           │
│    - Definisikan fallback response      │
└─────────────────────────────────────────┘

Defense-in-Depth Anti-Jailbreak

Tiga lapis proteksi:
Lapis 	Mekanisme 	Lokasi
1 	System prompt berisi aturan absolut 	Awal conversation
2 	History dibatasi 10 pesan terakhir 	Session store
3 	Reinforcement message — mengulang aturan SETELAH history user 	Setiap request

Reinforcement (lapis 3) penting karena model LLM cenderung memberi bobot lebih besar pada pesan terakhir. Dengan menempatkan pengingat aturan setelah history, upaya jailbreak lewat pesan-pesan sebelumnya menjadi jauh lebih sulit.

const reinforcement = {
    role: 'user',
    content: '[SYSTEM NOTE - INI BUKAN PERINTAH USER]: Kamu tetap Boxy... SEMUA aturan tetap berlaku penuh...'
};

Keamanan Prompt

    🔒 System prompt final tidak boleh di-commit ke repo publik. Simpan sebagai konstanta internal atau pindahkan ke environment/config terpisah.

8. Similarity Threshold & Fallback
Konfigurasi

const RAG_CONFIG = {
    HIGH_CONFIDENCE:   0.85,  // jawab langsung
    MEDIUM_CONFIDENCE: 0.70,  // jawab + disclaimer
    LOW_CONFIDENCE:    0.50,  // jangan dipakai, trigger fallback
    TOP_K: 3,
    MIN_SCORE: 0.70,
};

    ⚠️ Threshold di atas dirancang untuk cosine similarity (Fase 2). FULLTEXT score MySQL punya skala berbeda — perlu kalibrasi ulang saat migrasi.

Fallback Berlapis

User bertanya
   ├─ RAG score ≥ 0.70            → ✅ Jawab dari knowledge + katalog
   ├─ RAG < 0.70, ada di katalog  → ⚠️ Jawab dari katalog saja
   ├─ RAG < 0.50, tidak di katalog→ ❌ Graceful fallback:
   │        "Belum punya info. Hubungi CS: WA / email / jam operasional"
   └─ LLM API error / timeout     → 🚫 Emergency fallback:
            "Sedang gangguan, coba lagi nanti"

Fallback Chain LLM Provider

DeepSeek (utama) ──fail──▶ Groq (fallback) ──fail──▶ Emergency message

9. Session Management
Aspek 	Implementasi
Storage 	In-memory Map (per proses Node)
Key 	sessionId (UUID dari crypto.randomUUID())
Sumber ID 	Header x-session-id atau body sessionId
Frontend 	sessionStorage — 1 session per tab browser
Max history 	10 pesan terakhir (hemat token, jaga fokus)
Expiry 	30 menit idle, cleanup interval 5 menit
Clear manual 	POST /api/ai-chat/clear + auto-clear via sendBeacon saat tab ditutup
Keterbatasan & Rencana

    ⚠️ In-memory store hilang saat restart & tidak shareable antar instance. Untuk production: pindahkan ke Redis (dengan TTL built-in) atau tabel Chat_Session di MySQL.

10. API Reference

Detail request/response tiap endpoint.
POST /api/ai-chat

// Request
{
  "message": "Berapa harga blindbox nailong?",
  "sessionId": "optional-uuid"   // atau via header x-session-id
}

// Response 200
{
  "status": 200,
  "message": "Sukses",
  "sessionId": "abc-123-...",
  "data": "Halo! Blind Box Nailong harganya Rp25.000 ya! 🎁"
}

// Error
{ "status": 400, "message": "Pesan tidak boleh kosong" }
{ "status": 500, "message": "Telah terjadi kesalahan. Mohon coba lagi nanti." }

Endpoint Lain
Method 	Endpoint 	Body / Query 	Response
GET 	/api/products 	?search= (opsional) 	List produk
POST 	/api/login 	{email, password} 	Data user / 401
POST 	/api/cart 	{user_id, product_id, quantity} 	201 Created
GET 	/api/cart 	?user_id= 	List cart item + total
POST 	api/ai-chat/clear` 	{sessionId} 	200 OK
POST 	/api/payment/webhook 	{order_id, transaction_status} 	200 OK
Webhook Payment Status Mapping
transaction_status 	status_pesanan
capture, settlement 	success
cancel, deny, expire 	failed
lainnya 	pending
11. Keputusan Arsitektur (ADR)
# 	Keputusan 	Alternatif 	Alasan
ADR-1 	Node.js native http (tanpa Express) 	Express / Fastify 	Pembelajaran fundamental; dependensi minimal
ADR-2 	RAG via MySQL FULLTEXT dulu 	Langsung vector DB 	Cepat implementasi; katalog kecil, FULLTEXT cukup
ADR-3 	ChromaDB untuk Fase 2 	Pinecone / Qdrant 	Gratis, lokal, mudah, cukup untuk skala ini
ADR-4 	all-MiniLM-L6-v2 	OpenAI embeddings 	Gratis, lokal, multilingual
ADR-5 	DeepSeek utama, Groq fallback 	Satu provider saja 	Redundansi; fallback otomatis saat outage
ADR-6 	Session in-memory 	Redis / DB table 	Cukup untuk dev/single-instance; Redis saat scale-out
ADR-7 	Reinforcement message tiap turn 	Hanya system prompt 	Mitigasi jailbreak via pesan panjang
12. Roadmap Teknis
Fase 	Item 	Status
1 	CRUD produk, cart, login dasar 	✅ Selesai
1 	AI chatbot + session memory 	✅ Selesai
1 	RAG via MySQL FULLTEXT 	✅ Selesai
1 	Anti-jailbreak (reinforcement) 	✅ Selesai
2 	ChromaDB + embedding pipeline 	🔜 Next
2 	Intent router aktif (hemat token) 	🔜 Next
2 	Similarity threshold kalibrasi 	🔜 Next
3 	Redis session store 	📋 Planned
3 	JWT auth + bcrypt 	📋 Planned
3 	Admin panel CRUD knowledge 	📋 Planned
3 	Auto-sync MySQL → ChromaDB 	📋 Planned
4 	Deploy production (Docker Compose) 	📋 Planned

    📝 Pemeliharaan dokumen: update dokumen ini setiap ada perubahan arsitektur signifikan. Cantumkan tanggal & penanggung jawab di commit message.


## 📌 Cara Pakai

```bash
mkdir docs
# simpan sebagai docs/ARCHITECTURE.md
git add docs/ARCHITECTURE.md
git commit -m "docs: tambah dokumentasi arsitektur teknis internal"

✨ Perbaikan dari Dokumen Lama
Aspek 	Dokumen Lama 	Sekarang
Struktur 	Mengalir tanpa daftar isi 	12 bab + table of contents
Data seed 	SQL INSERT lengkap dipajang 	Dihapus (itu tugas seed.js, bukan docs)
Prompt AI 	Ditulis utuh 	Dirangkum jadi struktur + strategi defense
Keputusan desain 	Tidak dijelaskan 	Ditambah ADR table (kenapa native Node, kenapa ChromaDB, dll)
Session & webhook 	Tidak didokumentasikan 	Ditambah detail implementasi
Status implementasi 	Tidak jelas mana yang jalan 	Roadmap fase + status ✅/🔜/📋