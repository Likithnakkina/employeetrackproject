import prisma from "../../../lib/prisma";

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "http://localhost:3001");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { userId, leaveType, fromDate, toDate, days, reason } = req.body;

    const leave = await prisma.leave.create({
      data: {
        userId: Number(userId),
        leaveType,
        fromDate: new Date(fromDate),
        toDate: new Date(toDate),
        days: Number(days),
        reason,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Leave applied successfully",
      leave,
    });

  } catch (error) {
    console.log("LEAVE ERROR:", error);

    return res.status(500).json({
      error: error.message,
    });
  }
}