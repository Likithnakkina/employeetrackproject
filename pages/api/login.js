import pool from "../../lib/db";

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const { email, password } = req.body;

    const query = `
      SELECT id, name, email, role
      FROM "User"
      WHERE email = $1 AND password = $2
      LIMIT 1
    `;

    const result = await pool.query(query, [email, password]);

console.log("DB RESULT:", result.rows);

if (result.rows.length === 0) {
  return res.status(401).json({ message: "Invalid email or password" });
}

    return res.status(200).json({
      message: "Login successful",
      user: result.rows[0],
    });
  } catch (error) {
  console.error("Login API Error:", error);

  return res.status(500).json({
    message: "Login failed",
    error: error.message
  });
}
}