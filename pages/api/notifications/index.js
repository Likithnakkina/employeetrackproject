import prisma from "../../../lib/prisma";

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {

    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        message: "User ID required",
      });
    }

    let notifications = [];

    const today = new Date();

    const startOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const endOfDay = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      23,
      59,
      59
    );

    const todayAttendance =
      await prisma.attendance.findFirst({

        where: {
          userId: Number(userId),

          attendanceDate: {
            gte: startOfDay,
            lte: endOfDay,
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    if (todayAttendance?.checkIn) {

      const checkInHour =
        new Date(todayAttendance.checkIn).getHours();

      const checkInMinutes =
        new Date(todayAttendance.checkIn).getMinutes();


      if (
        checkInHour > 10 ||
        (checkInHour === 10 && checkInMinutes > 0)
      ) {

        notifications.push({
          type: "late",
          message: "You logged in late today",
          time: todayAttendance.checkIn,
        });

      }
    }


    const recentLeaves =
      await prisma.leave.findMany({

        where: {
          userId: Number(userId),
        },

        orderBy: {
          createdAt: "desc",
        },

        take: 5,
      });

    recentLeaves.forEach((leave) => {

      if (leave.status === "APPROVED") {

        notifications.push({
          type: "leave",
          message: `${leave.leaveType} approved`,
          time: leave.createdAt,
        });

      }

      if (leave.status === "REJECTED") {

        notifications.push({
          type: "leave",
          message: `${leave.leaveType} rejected`,
          time: leave.createdAt,
        });

      }

    });

    const payslips =
      await prisma.payslip.findMany({

        where: {
          userId: Number(userId),
        },

        orderBy: {
          createdAt: "desc",
        },

        take: 3,
      });

    payslips.forEach((item) => {

      notifications.push({
        type: "payroll",
        message: `Salary credited for ${item.month}`,
        time: item.createdAt,
      });

    });


    notifications.sort(
      (a, b) =>
        new Date(b.time) - new Date(a.time)
    );

    return res.status(200).json({
      success: true,
      notifications,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });

  }
}