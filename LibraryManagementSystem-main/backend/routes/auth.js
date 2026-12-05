const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { authenticate, adminOnly, staffOnly } = require("../middleware/auth");

const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
});

// Login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const [rows] = await db.execute("SELECT * FROM users WHERE email=?", [
      String(email).trim().toLowerCase(),
    ]);

    if (
      !rows.length ||
      !(await bcrypt.compare(password, rows[0].password_hash))
    ) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const user = rows[0];

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
        name: user.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "12h" },
    );

    res.json({
      token,
      user: publicUser(user),
    });
  } catch (e) {
    next(e);
  }
});

// Get logged-in user
router.get("/me", authenticate, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      "SELECT id,name,email,role FROM users WHERE id=?",
      [req.user.id],
    );

    if (!rows.length) {
      return res.status(401).json({
        message: "Account not found.",
      });
    }

    res.json({
      user: rows[0],
    });
  } catch (e) {
    next(e);
  }
});

// Change my own password (any logged-in user)
router.patch("/password", authenticate, async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body || {};

    if (!current_password || !new_password) {
      return res.status(400).json({
        message: "Both passwords are required.",
      });
    }

    if (String(new_password).length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters.",
      });
    }

    if (current_password === new_password) {
      return res.status(400).json({
        message: "New password must be different from the old one.",
      });
    }

    const [rows] = await db.execute(
      "SELECT password_hash FROM users WHERE id=?",
      [req.user.id],
    );

    if (!rows.length) {
      return res.status(404).json({
        message: "Account not found.",
      });
    }

    const match = await bcrypt.compare(current_password, rows[0].password_hash);

    if (!match) {
      return res.status(400).json({
        message: "Current password is wrong.",
      });
    }

    const hash = await bcrypt.hash(new_password, 12);

    await db.execute("UPDATE users SET password_hash=? WHERE id=?", [
      hash,
      req.user.id,
    ]);

    res.json({ message: "Password changed." });
  } catch (e) {
    next(e);
  }
});

// Admin creates Student or Librarian accounts
router.post("/members", authenticate, adminOnly, async (req, res, next) => {
  try {
    const { name, email, password, role = "member" } = req.body;

    if (!name?.trim() || !email?.trim() || !password || password.length < 8) {
      return res.status(400).json({
        message:
          "Name, email and a password of at least 8 characters are required.",
      });
    }

    const allowedRoles = ["member", "student", "librarian"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid account role.",
      });
    }

    const hash = await bcrypt.hash(password, 12);

    const [result] = await db.execute(
      `INSERT INTO users(name,email,password_hash,role)
       VALUES(?,?,?,?)`,
      [name.trim(), email.trim().toLowerCase(), hash, role],
    );

    res.status(201).json({
      id: result.insertId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
    });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "That email is already registered.",
      });
    }

    next(e);
  }
});

// Admin views non-admin accounts
router.get("/members", authenticate, staffOnly, async (req, res, next) => {
  try {
    const [rows] = await db.execute(
      `SELECT id,name,email,role,created_at
       FROM users
       WHERE role IN ('member','student','librarian')
       ORDER BY created_at DESC`,
    );

    res.json(rows);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
