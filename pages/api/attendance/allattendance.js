import prisma from "../../../lib/prisma.js";

export default async function handler(req, res) {

  res.setHeader(
    "Access-Control-Allow-Origin",
    "*"
  );

  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET,OPTIONS"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {

    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {

    const allAttendance =
      await prisma.attendance.findMany({

        include: {
          user: true,
        },

        orderBy: {
          attendanceDate: "desc",
        },

      });

    res.status(200).json(
      allAttendance
    );

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message,
    });
  }
}

