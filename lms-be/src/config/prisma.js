
import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.ts";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

// Read the database URL from .env
const databaseUrl = new URL(process.env.DATABASE_URL);
console.log("TiDB host:", databaseUrl.hostname);
console.log("TiDB port:", databaseUrl.port);
console.log("TiDB database:", databaseUrl.pathname);
console.log("TiDB username prefix present:", databaseUrl.username.includes("."));

// Configure the MySQL connection

const caCertificate = fs.readFileSync(
  fileURLToPath(new URL("../../certs/isrgrootx1.pem", import.meta.url)),
  "utf8"
);

const adapter = new PrismaMariaDb({

  host: databaseUrl.hostname,
  port: Number(databaseUrl.port || 3306),
  user: decodeURIComponent(databaseUrl.username),
  password: decodeURIComponent(databaseUrl.password),
  database: databaseUrl.pathname.slice(1),
  connectionLimit: 5,
  connectTimeout: 10000,
  acquireTimeout: 20000,

  allowPublicKeyRetrieval: true,
  // ssl: true
  ssl: {
  ca: caCertificate
}
});

// Create Prisma Client
const prisma = new PrismaClient({ adapter });

// Export it so other files can use it
export { prisma };
