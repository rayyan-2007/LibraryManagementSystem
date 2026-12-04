const router = require("express").Router();
const db = require("../config/db");
const { authenticate, staffOnly } = require("../middleware/auth");

router.use(authenticate);

// View borrowing records
// Admin and Librarian: all records
// Student and existing Member: own records
router.get("/", async (req, res, next) => {
  try {
    const isStaff = ["admin", "librarian"].includes(req.user.role);

    const [rows] = await db.execute(
      `SELECT br.*, b.title AS book_title, b.author,
       u.name AS member_name, u.email AS member_email,
       CASE
         WHEN br.status='issued' AND br.due_date < CURDATE()
         THEN DATEDIFF(CURDATE(),br.due_date)
         ELSE 0
       END AS overdue_days
       FROM borrow_records br
       JOIN books b ON b.id=br.book_id
       JOIN users u ON u.id=br.user_id
       ${isStaff ? "" : "WHERE br.user_id=?"}
       ORDER BY br.created_at DESC`,
      isStaff ? [] : [req.user.id],
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Issue books - Admin and Librarian
router.post("/", staffOnly, async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const { book_id, user_id, due_date } = req.body;

    if (!book_id || !user_id || !due_date) {
      return res.status(400).json({
        message: "Book, member and due date are required.",
      });
    }

    const due = new Date(`${due_date}T00:00:00`);

    if (Number.isNaN(due.getTime())) {
      return res.status(400).json({
        message: "Invalid due date.",
      });
    }

    await conn.beginTransaction();

    const [books] = await conn.execute(
      "SELECT * FROM books WHERE id=? FOR UPDATE",
      [book_id],
    );

    const [users] = await conn.execute(
      "SELECT id FROM users WHERE id=? AND role IN ('member','student')",
      [user_id],
    );

    if (!books.length || !users.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Book or student not found.",
      });
    }

    if (books[0].available_copies < 1) {
      await conn.rollback();

      return res.status(409).json({
        message: "No copies are currently available.",
      });
    }

    await conn.execute(
      "UPDATE books SET available_copies=available_copies-1 WHERE id=?",
      [book_id],
    );

    await conn.execute(
      `INSERT INTO borrow_records
       (book_id,user_id,issued_by,issue_date,due_date)
       VALUES(?,?,?,CURDATE(),?)`,
      [book_id, user_id, req.user.id, due_date],
    );

    await conn.commit();

    res.status(201).json({
      message: "Book issued successfully.",
    });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
});

// Return books - Admin and Librarian
router.patch("/:id/return", staffOnly, async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT * FROM borrow_records WHERE id=? FOR UPDATE",
      [req.params.id],
    );

    if (!rows.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Borrow record not found.",
      });
    }

    if (rows[0].status === "returned") {
      await conn.rollback();

      return res.status(409).json({
        message: "This book has already been returned.",
      });
    }

    await conn.execute(
      "UPDATE borrow_records SET status='returned',return_date=CURDATE() WHERE id=?",
      [req.params.id],
    );

    await conn.execute(
      "UPDATE books SET available_copies=available_copies+1 WHERE id=?",
      [rows[0].book_id],
    );

    const [fine] = await conn.execute("SELECT DATEDIFF(CURDATE(),?) AS days", [
      rows[0].due_date,
    ]);

    const days = Math.max(0, Number(fine[0].days));

    if (days > 0) {
      await conn.execute(
        `INSERT INTO fines(borrow_id,amount)
         VALUES(?,?)
         ON DUPLICATE KEY UPDATE amount=VALUES(amount)`,
        [req.params.id, days],
      );
    }

    await conn.commit();

    res.json({
      message: days
        ? `Book returned. ${days} overdue day(s); fine recorded at ₹${days}.`
        : "Book returned successfully.",
    });
  } catch (e) {
    await conn.rollback();
    next(e);
  } finally {
    conn.release();
  }
});



// ======================================
// FINE MANAGEMENT
// ======================================

// Get fines
router.get("/fines", async (req, res, next) => {
  try {
    const isStaff = ["admin", "librarian"].includes(req.user.role);

    const [rows] = await db.execute(
      `SELECT
        f.id AS fine_id,
        f.borrow_id,
        f.amount,
        f.status,
        br.due_date,
        br.return_date,
        b.title AS book_title,
        u.name AS member_name,
        u.email AS member_email
      FROM fines f
      JOIN borrow_records br ON br.id = f.borrow_id
      JOIN books b ON b.id = br.book_id
      JOIN users u ON u.id = br.user_id
      ${isStaff ? "" : "WHERE br.user_id = ?"}
      ORDER BY f.created_at DESC`,
      isStaff ? [] : [req.user.id]
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// Mark fine as paid
router.patch("/fines/:id/paid", staffOnly, async (req, res, next) => {
  try {
    const [result] = await db.execute(
      `UPDATE fines
       SET status = 'paid', paid = 1
       WHERE id = ?`,
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Fine not found."
      });
    }

    res.json({
      message: "Fine marked as paid successfully."
    });
  } catch (e) {
    next(e);
  }
});


module.exports = router;