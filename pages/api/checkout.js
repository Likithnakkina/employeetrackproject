import prisma from "../../lib/prisma";

export default async function handler(req, res) {

  res.setHeader(
    "Access-Control-Allow-Origin",
    "*"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST,OPTIONS"
  );

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {

    return res.status(405).json({
      message: "Method not allowed"
    });
  }

  try {

    const {
      userId,
      breakTime
    } = req.body;

    const attendance =
      await prisma.attendance.findFirst({

        where: {
          userId: Number(userId),
          checkOut: null
        },

        orderBy: {
          createdAt: "desc"
        }

      });

    if (!attendance) {

      return res.status(404).json({
        message:
          "Attendance not found"
      });
    }

    const checkOut =
      new Date();

    const totalMs =
      checkOut -
      new Date(attendance.checkIn);

    const breakMs =
      breakTime || 0;

    const finalWorkingMs =
      totalMs - breakMs;

    const totalHours =
      finalWorkingMs /
      (1000 * 60 * 60);

    const overtimeHours =
      totalHours > 8
        ? totalHours - 8
        : 0;

    let status = "Present";

    if (totalHours < 4) {
      status = "Half Day";
    }

    await prisma.attendance.update({

      where: {
        id: attendance.id
      },

      data: {

        checkOut,

        breakTime:
          Math.floor(
            breakMs / 60000
          ),

        totalHours:
          Number(
            totalHours.toFixed(2)
          ),

        overtimeHours:
          Number(
            overtimeHours.toFixed(2)
          ),

        status

      }

    });

    return res.status(200).json({

      success: true,

      message:
        "Clock out successful"

    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message
    });
  }
}

















































































































































































































