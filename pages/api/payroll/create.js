import prisma from "../../../lib/prisma.js";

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
      error: "Method not allowed",
    });

  }

  try {

    const {
      userId,
      month,
    } = req.body;

    const employee =
      await prisma.user.findUnique({

        where: {
          id: parseInt(userId),
        },

      });

    if (!employee) {

      return res.status(404).json({
        error: "Employee not found",
      });

    }

    const [year, monthNumber] = month.split("-");
    const startDate =
      new Date(Number(year), Number(monthNumber) - 1, 1 );

    const endDate = new Date( Number(year), Number(monthNumber), 0, 23, 59, 59 );

    const attendance =
      await prisma.attendance.findMany({

        where: {

          userId: parseInt(userId),

          attendanceDate: {
            gte: startDate,
            lte: endDate,
          },

        },

      });

    let totalHours = 0;
    let overtimeHours = 0;

    attendance.forEach((item) => {

      const hours = item.totalHours || 0;
      totalHours += hours;

      if (hours > 8) {
        overtimeHours += hours - 8;
      }
    });

    const hourlyRate = 40;
    const basicSalary = totalHours * hourlyRate;
    const overtimePay = overtimeHours * 50;
    const workedDays = attendance.filter((item) => item.checkOut).length;
    const deductions = 0;
    const netSalary = basicSalary + overtimePay - deductions;
    
    const payroll =
      await prisma.payroll.create({

        data: {
          userId: parseInt(userId),
          month,
          totalHours,
          overtimeHours,
          overtimePay,
          hourlyRate,
          basicSalary,
          deductions,
          netSalary,
        },

      });

    const payslip =
      await prisma.payslip.create({

        data: {
          userId: parseInt(userId),
          month,
          totalHours,
          overtimeHours,
          hourlyRate,
          basicSalary,
          deductions,
          netSalary,

        },
      });

    return res.status(201).json({
      success: true,
      payroll,
      payslip,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });
  }
}