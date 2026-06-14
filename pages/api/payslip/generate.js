// pages/api/payslip/generate.js

import prisma from "../../../lib/prisma";

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "*");

  if (req.method !== "POST") {
    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {

    const { userId } = req.body;

    const attendance =
      await prisma.attendance.findMany({

        where: {
          userId,
        },
      });

    const totalHours =
      attendance.reduce(
        (acc, item) =>
          acc + item.totalHours,
        0
      );

    const overtimeHours =
      attendance.reduce(
        (acc, item) =>
          acc + item.overtimeHours,
        0
      );

    const hourlyRate = 200;

    const basicSalary =
      totalHours * hourlyRate;

    const deductions = 500;

    const netSalary =
      basicSalary - deductions;

    const month =
      new Date().toLocaleString(
        "default",
        {
          month: "long",
          year: "numeric",
        }
      );

    const payslip =
      await prisma.payslip.create({

        data: {

          userId,

          month,

          totalHours,

          overtimeHours,

          hourlyRate,

          basicSalary,

          deductions,

          netSalary,

          status: "Paid",
        },
      });

    return res.status(200).json({
      success: true,
      payslip,
    });

  } catch (error) {

    return res.status(500).json({
      error: error.message,
    });
  }
}