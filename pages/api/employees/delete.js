import prisma from "../../../lib/prisma";

export default async function handler(req, res) {

  if (req.method !== "DELETE") {

    return res.status(405).json({
      message: "Method not allowed",
    });
  }

  try {

    const { id } = req.query;

    await prisma.user.delete({

      where: {
        id: parseInt(id),
      },
    });

    return res.status(200).json({
      message: "Deleted successfully",
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      error: error.message,
    });
  }
}

