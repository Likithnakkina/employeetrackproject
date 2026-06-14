import prisma from "../../../lib/prisma";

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
      message: "Method not allowed",
    });
  }

  try {

    const employees =
      await prisma.user.findMany({

        where: {
          role: "EMPLOYEE",
        },

        orderBy: {
          id: "desc",
        },
      });

    return res.status(200).json(employees);

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });
  }
}

