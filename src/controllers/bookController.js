const { Book } = require("../models");
const redisClient = require("../config/redis");

// Helper to clear book list cache
async function clearBooksCache() {
    try {
        const keys = await redisClient.keys("books:*");
        if (keys.length) await redisClient.del(...keys);
    } catch (e) {
        console.error("Redis cache clear error", e);
    }
}

// GET /books?page=1&limit=10
async function listBooks(req, res) {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.max(1, parseInt(req.query.limit) || 10);
    const offset = (page - 1) * limit;
    const cacheKey = `books:${page}:${limit}`;

    try {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
            return res.json(JSON.parse(cached));
        }

        const { rows, count } = await Book.findAndCountAll({
            attributes: ["id", "title"],
            limit,
            offset,
            order: [["id", "DESC"]],
        });

        const totalPages = Math.ceil(count / limit);
        const result = { page, limit, total: count, totalPages, books: rows };

        await redisClient.setEx(cacheKey, 30, JSON.stringify(result)); // 30 seconds
        return res.json(result);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

async function createBook(req, res) {
    try {
        const { title, author } = req.body;
        const userId = req.user.id;
        const book = await Book.create({ title, author, userId });
        await clearBooksCache();
        return res.status(201).json({ message: "Book created", book });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

async function updateBook(req, res) {
    try {
        const { id } = req.params;
        const { title, author } = req.body;
        const userId = req.user.id;

        const book = await Book.findByPk(id);
        if (!book) return res.status(404).json({ message: "Book not found" });
        if (book.userId !== userId)
            return res.status(403).json({ message: "Not authorized" });

        await book.update({
            title: title ?? book.title,
            author: author ?? book.author,
        });
        await clearBooksCache();
        return res.json({ message: "Book updated", book });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

async function deleteBook(req, res) {
    try {
        const { id } = req.params;
        const userId = req.user.id;

        const book = await Book.findByPk(id);
        if (!book) return res.status(404).json({ message: "Book not found" });
        if (book.userId !== userId)
            return res.status(403).json({ message: "Not authorized" });

        await book.destroy();
        await clearBooksCache();
        return res.json({ message: "Book deleted" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
}

module.exports = { listBooks, createBook, updateBook, deleteBook };
