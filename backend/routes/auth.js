const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../config/db");
const { authenticate, adminOnly } = require("../middleware/auth");

const publicUser = u => ({ id:u.id, name:u.name, email:u.email, role:u.role });

router.post("/login", async (req,res,next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({message:"Email and password are required."});
    const [rows] = await db.execute("SELECT * FROM users WHERE email=?", [String(email).trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password, rows[0].password_hash)))
      return res.status(401).json({message:"Invalid email or password."});
    const user = rows[0];
    const token = jwt.sign({id:user.id, role:user.role, name:user.name}, process.env.JWT_SECRET, {expiresIn:"12h"});
    res.json({token,user:publicUser(user)});
  } catch(e){next(e);}
});

router.get("/me", authenticate, async (req,res,next) => {
  try {
    const [rows] = await db.execute("SELECT id,name,email,role FROM users WHERE id=?", [req.user.id]);
    if (!rows.length) return res.status(401).json({message:"Account not found."});
    res.json({user:rows[0]});
  } catch(e){next(e);}
});

router.post("/members", authenticate, adminOnly, async (req,res,next) => {
  try {
    const {name,email,password} = req.body;
    if (!name || !email || !password || password.length < 8)
      return res.status(400).json({message:"Name, email and a password of at least 8 characters are required."});
    const hash = await bcrypt.hash(password,12);
    const [result] = await db.execute("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'member')",
      [name.trim(),email.trim().toLowerCase(),hash]);
    res.status(201).json({id:result.insertId,name,email:email.trim().toLowerCase(),role:"member"});
  } catch(e){ if(e.code==="ER_DUP_ENTRY") return res.status(409).json({message:"That email is already registered."}); next(e);}
});

router.get("/members", authenticate, adminOnly, async (req,res,next) => {
  try {
    const [rows] = await db.execute("SELECT id,name,email,created_at FROM users WHERE role='member' ORDER BY created_at DESC");
    res.json(rows);
  } catch(e){next(e);}
});

module.exports = router;
