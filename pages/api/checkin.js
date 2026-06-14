import { PrismaClient } from "../../generated/prisma";

const prisma = new PrismaClient();

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed"
    });
  }

  try {

    const { userId } = req.body;

    if (!userId) {

      return res.status(400).json({
        message: "User ID required"
      });
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    // TODAY END

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // CHECK ALREADY CLOCKED IN TODAY

    const existingAttendance =
      await prisma.attendance.findFirst({

        where: {

          userId: Number(userId),

          attendanceDate: {
            gte: todayStart,
            lte: todayEnd
          }

        }

      });

    if (existingAttendance) {

      return res.status(400).json({
        message:
          "Already checked in today"
      });
    }

    // CREATE ATTENDANCE

    const attendance =
      await prisma.attendance.create({

        data: {

          userId: Number(userId),

          attendanceDate:
            new Date(),

          checkIn:
            new Date(),

          status: "Present"

        }

      });

    return res.status(200).json({

      success: true,

      message:
        "Check-in successful",

      attendance

    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message
    });
  }
}