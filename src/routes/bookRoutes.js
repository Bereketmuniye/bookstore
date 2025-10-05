const express = require("express");
const router = express.Router();
const {
    listBooks,
    createBook,
    updateBook,
    deleteBook,
} = require("../controllers/bookController");
const { authenticateToken } = require("../middleware/auth");
const { bookCreateRules } = require("../validators/bookValidator");
const { handleValidationErrors } = require("../middleware/validate");

router.get("/books", listBooks);
router.post(
    "/books",
    authenticateToken,
    bookCreateRules,
    handleValidationErrors,
    createBook
);
router.put("/books/:id", authenticateToken, updateBook);
router.delete("/books/:id", authenticateToken, deleteBook);

module.exports = router;
