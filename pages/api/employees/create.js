import prisma from "../../../lib/prisma";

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
      message: "Method not allowed",
    });
  }

  try {

    const {
      name,
      email,
      password,
      department,
      role,
    } = req.body;

    const existingUser =
      await prisma.user.findUnique({

        where: {
          email,
        },
      });

    if (existingUser) {

      return res.status(400).json({
        message: "Email already exists",
      });
    }

  
const employee =
  await prisma.user.create({

    data: {
      name: name,
      email: email,
      password: password,
      department: department,
      role: "EMPLOYEE",
    },
  });

    return res.status(201).json(employee);

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });
  }
}



