const db = require('../database/db');

const TOP_K = 3;

/**
 * RETRIEVE: cari knowledge relevan dari MySQL FULLTEXT.
 * Fallback ke LIKE kalau FULLTEXT tidak menemukan apa pun.
 */
async function searchKnowledge(userMessage) {
    // 1. FULLTEXT search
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

    if (rows.length > 0) return rows;

    // 2. Fallback LIKE (ambil kata kunci dari pesan)
    const keywords = userMessage
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .split(/\s+/)
        .filter(w => w.length > 3)
        .slice(0, 5);

    if (keywords.length === 0) return [];

    const likeClauses = keywords.map(() =>
        `(judul LIKE ? OR konten LIKE ? OR tags LIKE ?)`
    ).join(' OR ');

    const params = [];
    keywords.forEach(kw => params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`));

    const [likeRows] = await db.execute(
        `SELECT judul, konten, kategori, 0.5 AS score
         FROM Knowledge
         WHERE is_active = TRUE AND (${likeClauses})
         LIMIT ?`,
        [...params, String(TOP_K)]
    );

    return likeRows;
}

module.exports = { searchKnowledge };
