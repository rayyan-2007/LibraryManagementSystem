const router = require("express").Router();
const db = require("../config/db");
const { authenticate, adminOnly, staffOnly } = require("../middleware/auth");

router.use(authenticate);

// View and search books - all authenticated users
router.get("/", async (req, res, next) => {
  try {
    const q = `%${String(req.query.q || "").trim()}%`;

    const [rows] = await db.execute(
      `SELECT b.*, c.name AS category FROM books b
       LEFT JOIN categories c ON c.id=b.category_id
       WHERE b.title LIKE ? OR b.author LIKE ? OR COALESCE(b.isbn,'') LIKE ?
       ORDER BY b.title`,
      [q, q, q],
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Add books - Admin and Librarian
router.post("/", staffOnly, async (req, res, next) => {
  try {
    const {
      title,
      author,
      isbn,
      category_id,
      publisher,
      published_year,
      total_copies,
    } = req.body;

    const copies = Number(total_copies);

    if (
      !title?.trim() ||
      !author?.trim() ||
      !Number.isInteger(copies) ||
      copies < 1
    ) {
      return res.status(400).json({
        message:
          "Title, author and a whole-number copy count of at least 1 are required.",
      });
    }

    const [r] = await db.execute(
      `INSERT INTO books
       (title,author,isbn,category_id,publisher,published_year,total_copies,available_copies)
       VALUES(?,?,?,?,?,?,?,?)`,
      [
        title.trim(),
        author.trim(),
        isbn || null,
        category_id || null,
        publisher || null,
        published_year || null,
        copies,
        copies,
      ],
    );

    res.status(201).json({
      id: r.insertId,
      message: "Book added.",
    });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "ISBN already exists.",
      });
    }
    next(e);
  }
});

// Edit books - Admin and Librarian
router.put("/:id", staffOnly, async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const {
      title,
      author,
      isbn,
      category_id,
      publisher,
      published_year,
      total_copies,
    } = req.body;

    const id = Number(req.params.id);
    const total = Number(total_copies);

    if (
      !title?.trim() ||
      !author?.trim() ||
      !Number.isInteger(total) ||
      total < 1
    ) {
      return res.status(400).json({
        message: "Please provide a title, author and valid total copies.",
      });
    }

    await conn.beginTransaction();

    const [oldRows] = await conn.execute(
      "SELECT * FROM books WHERE id=? FOR UPDATE",
      [id],
    );

    if (!oldRows.length) {
      await conn.rollback();
      return res.status(404).json({
        message: "Book not found.",
      });
    }

    const borrowed = oldRows[0].total_copies - oldRows[0].available_copies;

    if (total < borrowed) {
      await conn.rollback();
      return res.status(400).json({
        message: `At least ${borrowed} copies are currently issued.`,
      });
    }

    await conn.execute(
      `UPDATE books SET title=?,author=?,isbn=?,category_id=?,
       publisher=?,published_year=?,total_copies=?,available_copies=?
       WHERE id=?`,
      [
        title.trim(),
        author.trim(),
        isbn || null,
        category_id || null,
        publisher || null,
        published_year || null,
        total,
        total - borrowed,
        id,
      ],
    );

    await conn.commit();

    res.json({
      message: "Book updated.",
    });
  } catch (e) {
    await conn.rollback();

    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "ISBN already exists.",
      });
    }

    next(e);
  } finally {
    conn.release();
  }
});

// Delete books - Admin only
router.delete("/:id", adminOnly, async (req, res, next) => {
  try {
    const [active] = await db.execute(
      "SELECT id FROM borrow_records WHERE book_id=? AND status='issued'",
      [req.params.id],
    );

    if (active.length) {
      return res.status(409).json({
        message: "This book has active issues and cannot be deleted.",
      });
    }

    await db.execute("DELETE FROM books WHERE id=?", [req.params.id]);

    res.json({
      message: "Book deleted.",
    });
  } catch (e) {
    next(e);
  }
});

// View categories - all authenticated users
router.get("/categories", async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      "SELECT id,name FROM categories ORDER BY name",
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
