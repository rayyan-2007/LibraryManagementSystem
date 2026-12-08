const router = require("express").Router();
const db = require("../config/db");
const { authenticate, staffOnly } = require("../middleware/auth");

router.use(authenticate);

// ======================================
// FINE RULE
// Change the rate here, or set FINE_PER_DAY and MAX_FINE
// in your .env file / Railway variables.
//   FINE_PER_DAY = rupees charged for each late day
//   MAX_FINE     = highest fine for one book (0 = no limit)
// ======================================

const num = (v, fallback) =>
  v !== undefined && v !== "" && !Number.isNaN(Number(v))
    ? Number(v)
    : fallback;

const FINE_PER_DAY = num(process.env.FINE_PER_DAY, 2);
const MAX_FINE = num(process.env.MAX_FINE, 500);

const calcFine = (overdueDays) => {
  const days = Math.max(Number(overdueDays) || 0, 0);
  const amount = days * FINE_PER_DAY;
  return MAX_FINE > 0 ? Math.min(amount, MAX_FINE) : amount;
};

// Show the fine rule to the website
router.get("/fine-rule", (req, res) => {
  res.json({ per_day: FINE_PER_DAY, max: MAX_FINE });
});

// ======================================
// VIEW BORROWING RECORDS
// Admin and Librarian: All records
// Student and Member: Own records
// ======================================

router.get("/", async (req, res, next) => {
  try {
    const isStaff = ["admin", "librarian"].includes(req.user.role);

    const [rows] = await db.execute(
      `SELECT
        br.*,
        b.title AS book_title,
        b.author,
        u.name AS member_name,
        u.email AS member_email,
        CASE
          WHEN br.status = 'issued'
            AND br.due_date < CURDATE()
          THEN DATEDIFF(CURDATE(), br.due_date)
          ELSE 0
        END AS overdue_days
       FROM borrow_records br
       JOIN books b ON b.id = br.book_id
       JOIN users u ON u.id = br.user_id
       ${isStaff ? "" : "WHERE br.user_id = ?"}
       ORDER BY br.created_at DESC`,
      isStaff ? [] : [req.user.id],
    );

    // fine_estimate = fine so far for books that are still late
    res.json(
      rows.map((r) => ({
        ...r,
        fine_estimate: calcFine(r.overdue_days),
      })),
    );
  } catch (e) {
    next(e);
  }
});

// ======================================
// ISSUE BOOK
// Admin and Librarian only
// ======================================

router.post("/", staffOnly, async (req, res, next) => {
  let conn;

  try {
    const { book_id, user_id, due_date } = req.body;

    if (
      !Number.isInteger(Number(book_id)) ||
      Number(book_id) <= 0 ||
      !Number.isInteger(Number(user_id)) ||
      Number(user_id) <= 0 ||
      !due_date
    ) {
      return res.status(400).json({
        message: "Valid book, student and due date are required.",
      });
    }

    if (typeof due_date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(due_date)) {
      return res.status(400).json({
        message: "Invalid due date.",
      });
    }

    const due = new Date(`${due_date}T00:00:00.000Z`);

    if (
      Number.isNaN(due.getTime()) ||
      due.toISOString().slice(0, 10) !== due_date
    ) {
      return res.status(400).json({
        message: "Invalid due date.",
      });
    }

    conn = await db.getConnection();

    await conn.beginTransaction();

    const [books] = await conn.execute(
      "SELECT * FROM books WHERE id = ? FOR UPDATE",
      [Number(book_id)],
    );

    const [users] = await conn.execute(
      "SELECT id FROM users WHERE id = ? AND role IN ('member','student')",
      [Number(user_id)],
    );

    if (!books.length || !users.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Book or student not found.",
      });
    }

    const [nextReservations] = await conn.execute(
      `SELECT user_id FROM reservations
       WHERE book_id = ? AND status = 'active'
       ORDER BY id ASC LIMIT 1`,
      [Number(book_id)],
    );

    if (
      nextReservations.length &&
      Number(nextReservations[0].user_id) !== Number(user_id)
    ) {
      await conn.rollback();
      return res.status(409).json({
        message: "This book is reserved for the next student in the queue.",
      });
    }

    if (books[0].available_copies < 1) {
      await conn.rollback();

      return res.status(409).json({
        message: "No copies are currently available.",
      });
    }

    await conn.execute(
      "UPDATE books SET available_copies = available_copies - 1 WHERE id = ?",
      [Number(book_id)],
    );

    await conn.execute(
      `INSERT INTO borrow_records
       (book_id, user_id, issued_by, issue_date, due_date)
       VALUES (?, ?, ?, CURDATE(), ?)`,
      [Number(book_id), Number(user_id), req.user.id, due_date],
    );

    // NEW: close the student's reservation for this book
    await conn.execute(
      "UPDATE reservations SET status = 'fulfilled' WHERE book_id = ? AND user_id = ? AND status = 'active'",
      [Number(book_id), Number(user_id)],
    );

    await conn.commit();

    res.status(201).json({
      message: "Book issued successfully.",
    });
  } catch (e) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error("Issue rollback error:", rollbackError);
      }
    }

    next(e);
  } finally {
    if (conn) conn.release();
  }
});

// ======================================
// RETURN BOOK
// Admin and Librarian only
// Fine: FINE_PER_DAY x overdue days (see top of file)
// ======================================

router.patch("/:id/return", staffOnly, async (req, res, next) => {
  let conn;

  try {
    const borrowId = Number(req.params.id);

    if (!Number.isInteger(borrowId) || borrowId <= 0) {
      return res.status(400).json({
        message: "Invalid borrowing record ID.",
      });
    }

    conn = await db.getConnection();

    await conn.beginTransaction();

    const [rows] = await conn.execute(
      "SELECT * FROM borrow_records WHERE id = ? FOR UPDATE",
      [borrowId],
    );

    if (!rows.length) {
      await conn.rollback();

      return res.status(404).json({
        message: "Borrow record not found.",
      });
    }

    const borrow = rows[0];

    if (borrow.status === "returned") {
      await conn.rollback();

      return res.status(409).json({
        message: "This book has already been returned.",
      });
    }

    // Mark borrowing record as returned
    await conn.execute(
      `UPDATE borrow_records
       SET status = 'returned',
           return_date = CURDATE()
       WHERE id = ?`,
      [borrowId],
    );

    // Restore available book copy
    await conn.execute(
      `UPDATE books
       SET available_copies = available_copies + 1
       WHERE id = ?`,
      [borrow.book_id],
    );

    // Calculate overdue days
    const [fineResult] = await conn.execute(
      "SELECT GREATEST(DATEDIFF(CURDATE(), ?), 0) AS days",
      [borrow.due_date],
    );

    const overdueDays = Number(fineResult[0].days);

    // Create fine only when overdue
    if (overdueDays > 0) {
      const fineAmount = calcFine(overdueDays);

      await conn.execute(
        `INSERT INTO fines (borrow_id, amount, paid, status)
         VALUES (?, ?, 0, 'unpaid')
         ON DUPLICATE KEY UPDATE
           amount = VALUES(amount)`,
        [borrowId, fineAmount],
      );
    }

    await conn.commit();

    const finalFine = calcFine(overdueDays);

    res.json({
      message:
        overdueDays > 0
          ? `Book returned. ${overdueDays} overdue day(s) x ₹${FINE_PER_DAY} = fine of ₹${finalFine}.`
          : "Book returned successfully.",
      overdue_days: overdueDays,
      fine_amount: finalFine,
      fine_status: overdueDays > 0 ? "unpaid" : null,
    });
  } catch (e) {
    if (conn) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error("Return rollback error:", rollbackError);
      }
    }

    next(e);
  } finally {
    if (conn) conn.release();
  }
});

// ======================================
// FINE MANAGEMENT
// ======================================

// View fines
// Admin and Librarian: All fines
// Student and Member: Own fines
// ======================================

router.get("/fines", async (req, res, next) => {
  try {
    const isStaff = ["admin", "librarian"].includes(req.user.role);

    const [rows] = await db.execute(
      `SELECT
        f.id AS fine_id,
        f.borrow_id,
        f.amount,
        f.status,
        f.paid,
        f.created_at,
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
      isStaff ? [] : [req.user.id],
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

// ======================================
// MARK FINE AS PAID
// Admin and Librarian only
// ======================================

router.patch("/fines/:id/paid", staffOnly, async (req, res, next) => {
  try {
    const fineId = Number(req.params.id);

    if (!Number.isInteger(fineId) || fineId <= 0) {
      return res.status(400).json({
        message: "Invalid fine ID.",
      });
    }

    const [result] = await db.execute(
      `UPDATE fines
       SET status = 'paid',
           paid = 1
       WHERE id = ?`,
      [fineId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Fine not found.",
      });
    }

    res.json({
      message: "Fine marked as paid successfully.",
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
