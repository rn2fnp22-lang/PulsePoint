import { PrismaClient } from "@prisma/client";
import { runSeed } from "../lib/seed";

const prisma = new PrismaClient();

runSeed(prisma)
  .then(() => {
    console.log("Seed complete.");
    return prisma.$disconnect();
  })
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
