const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { PrismaBetterSqlite3 } = require('@prisma/adapter-better-sqlite3');
const Database = require('better-sqlite3');

const dbPath = path.resolve(process.cwd(), 'dev.db');
const sqlite = new Database(dbPath);
const adapter = new PrismaBetterSqlite3(sqlite);
const prisma = new PrismaClient({ adapter });

async function test() {
  try {
    const client = await prisma.client.create({
      data: {
        razon_social: 'Test Portable',
        cuit: '20111111112',
        condicion_iva: 'RESPONSABLE_INSCRIPTO'
      }
    });
    console.log('Success:', client);
  } catch (error) {
    console.error('Error Details:', error);
  } finally {
    await prisma.$disconnect();
  }
}
test();
