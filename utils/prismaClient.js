const { PrismaBetterSqlite3 } =  require("@prisma/adapter-better-sqlite3");
const { PrismaClient } = require("../generated/prisma/client");

const connectionString = "file:./dev.db";

const adapter = new PrismaBetterSqlite3({ url: connectionString });
const prisma = new PrismaClient({ adapter });

module.exports = prisma;