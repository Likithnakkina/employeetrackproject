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

  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {

    return res.status(405).json({
      success: false,
      message: "Method not allowed",
    });

  }

  try {

    const { userId } = req.query;

   const currentDate = new Date();

const firstDayOfMonth = new Date(
  currentDate.getFullYear(),
  currentDate.getMonth(),
  1
);

const lastDayOfMonth = new Date(
  currentDate.getFullYear(),
  currentDate.getMonth() + 1,
  0,
  23,
  59,
  59
);

const approvedLeaves =
  await prisma.leave.findMany({
    where: {
      userId: parseInt(userId),
      status: "APPROVED",

      fromDate: {
        gte: firstDayOfMonth,
        lte: lastDayOfMonth,
      },
    },
  });

    // TOTAL LEAVES

    const totalLeaves = {

      "Casual Leave": 6,
      "Sick Leave": 6,
      "Privilege Leave": 10,
      "Unpaid Leave": 5,

    };

    // CALCULATE USED LEAVES

    const leaveBalance =
      Object.keys(totalLeaves).map(
        (leaveType) => {

          const used =
            approvedLeaves

              .filter(
                (item) =>
                  item.leaveType ===
                  leaveType
              )

              .reduce(
                (acc, item) =>
                  acc + item.days,
                0
              );

          return {

            leaveType,

            total:
              totalLeaves[leaveType],

            used,

            available:
              totalLeaves[leaveType] -
              used,

          };

        }
      );

    return res.status(200).json({

      success: true,

      leaveBalance,

    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,

      error: error.message,

    });

  }
}