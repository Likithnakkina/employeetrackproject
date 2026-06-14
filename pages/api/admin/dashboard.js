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
      error: "Method not allowed",
    });
  }

  try {

    const totalEmployees = await prisma.user.count({
      where: {
        role: "EMPLOYEE",
      },
    });

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const presentToday = await prisma.attendance.count({
      where: {
        attendanceDate: {
          gte: today,
        },
      },
    });

    const absentToday =
      totalEmployees - presentToday;

    const pendingLeaves =
      await prisma.leave.count({
        where: {
          status: "PENDING",
        },
      });

    // RECENT ATTENDANCE
    const recentAttendance =
      await prisma.attendance.findMany({
        take: 5,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: true,
        },
      });

    // RECENT LEAVES
    const recentLeaves =
      await prisma.leave.findMany({
        take: 5,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          user: true,
        },
      });

    return res.status(200).json({
      totalEmployees,
      presentToday,
      absentToday,
      pendingLeaves,
      recentAttendance,
      recentLeaves,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });
  }
}