require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

// Create a PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Initialize the Prisma adapter
const adapter = new PrismaPg(pool);

// Create and export the Prisma client
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
