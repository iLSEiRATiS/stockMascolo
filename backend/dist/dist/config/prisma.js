"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const adapter_better_sqlite3_1 = require("@prisma/adapter-better-sqlite3");
const path_1 = __importDefault(require("path"));
require("dotenv/config");
// El path debe ser relativo a la raíz del proyecto o absoluto
const dbPath = path_1.default.resolve(process.cwd(), 'dev.db');
const adapter = new adapter_better_sqlite3_1.PrismaBetterSqlite3({
    url: 'file:' + dbPath
});
const prisma = new client_1.PrismaClient({
    // @ts-ignore - Adapter is the new standard in Prisma 7
    adapter
});
exports.default = prisma;
