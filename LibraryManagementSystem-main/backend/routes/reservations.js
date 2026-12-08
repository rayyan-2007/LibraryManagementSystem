const router = require("express").Router();
const db = require("../config/db");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

const isStaff = (u) => ["admin", "librarian"].includes(u.role);

// VIEW: staff see all, students see their own
router.get("/", async (req, res, next) => {
  try {
    const staff = isStaff(req.user);

    const [rows] = await db.execute(
      `SELECT
         r.id, r.book_id, r.user_id, r.status, r.created_at,
         b.title AS book_title, b.author, b.available_copies,
         u.name AS member_name, u.email AS member_email,
         (SELECT COUNT(*) FROM reservations r2
           WHERE r2.book_id = r.book_id
             AND r2.status = 'active'
             AND r2.id <= r.id) AS queue_position
       FROM reservations r
       JOIN books b ON b.id = r.book_id
       JOIN users u ON u.id = r.user_id
       ${staff ? "" : "WHERE r.user_id = ?"}
       ORDER BY r.created_at DESC`,
      staff ? [] : [req.user.id],
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// RESERVE: only when no copy is available
router.post("/", async (req, res, next) => {
  try {
    if (isStaff(req.user)) {
      return res.status(403).json({
        message: "Only students and members can reserve books.",
      });
    }

    const bookId = Number(req.body.book_id);

    if (!Number.isInteger(bookId) || bookId <= 0) {
      return res.status(400).json({ message: "Valid book is required." });
    }

    const [books] = await db.execute("SELECT * FROM books WHERE id = ?", [
      bookId,
    ]);

    if (!books.length) {
      return res.status(404).json({ message: "Book not found." });
    }

    if (books[0].available_copies > 0) {
      return res.status(409).json({
        message: "Copies are available now. Ask the librarian to issue it.",
      });
    }

    const [loan] = await db.execute(
      "SELECT id FROM borrow_records WHERE book_id = ? AND user_id = ? AND status = 'issued'",
      [bookId, req.user.id],
    );

    if (loan.length) {
      return res.status(409).json({ message: "You already have this book." });
    }

    const [dup] = await db.execute(
      "SELECT id FROM reservations WHERE book_id = ? AND user_id = ? AND status = 'active'",
      [bookId, req.user.id],
    );

    if (dup.length) {
      return res
        .status(409)
        .json({ message: "You already reserved this book." });
    }

    await db.execute(
      "INSERT INTO reservations (book_id, user_id) VALUES (?, ?)",
      [bookId, req.user.id],
    );

    res.status(201).json({ message: "Book reserved successfully." });
  } catch (e) {
    next(e);
  }
});

// CANCEL: owner or staff
router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid reservation ID." });
    }

    const [rows] = await db.execute(
      "SELECT * FROM reservations WHERE id = ? AND status = 'active'",
      [id],
    );

    if (!rows.length) {
      return res.status(404).json({ message: "Reservation not found." });
    }

    if (!isStaff(req.user) && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ message: "Not allowed." });
    }

    await db.execute(
      "UPDATE reservations SET status = 'cancelled' WHERE id = ?",
      [id],
    );

    res.json({ message: "Reservation cancelled." });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
