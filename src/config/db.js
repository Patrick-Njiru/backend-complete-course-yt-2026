import "dotenv/config";

import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });

const prisma = new PrismaClient({
	adapter,
	log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

const connectDB = async () => {
	try {
		await prisma.$connect();
		console.log("DB connected via Prisma");
	} catch (error) {
		console.error(`"DB connected error: ${error.message}`);
		process.exit(1);
	}
};

const disconnectDB = async () => {
	await prisma.$disconnect();
};

export { prisma, connectDB, disconnectDB };
