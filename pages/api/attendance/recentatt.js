import prisma from "../../../lib/prisma.js";

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const recent = await prisma.attendance.findMany({
      orderBy: { attendanceDate: "desc" },
      take: 5,
    });

    res.status(200).json(recent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}