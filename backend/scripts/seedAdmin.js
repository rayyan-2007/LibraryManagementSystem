require("dotenv").config();
const bcrypt=require("bcryptjs");
const db=require("../config/db");
(async()=>{
  try{
    const name=process.env.ADMIN_NAME||"Library Admin";
    const email=(process.env.ADMIN_EMAIL||"admin@example.com").toLowerCase();
    const password=process.env.ADMIN_PASSWORD;
    if(!password||password.length<12) throw new Error("Set ADMIN_PASSWORD to a strong password of at least 12 characters before seeding.");
    const hash=await bcrypt.hash(password,12);
    await db.execute(
      "INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'admin') ON DUPLICATE KEY UPDATE name=VALUES(name),password_hash=VALUES(password_hash),role='admin'",
      [name,email,hash]);
    console.log(`Admin account ready: ${email}`);
  }catch(e){console.error(e.message);process.exitCode=1;}
  finally{await db.end();}
})();
