"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovementService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
class MovementService {
    static async getAll(filters = {}) {
        const where = {};
        if (filters.product_id)
            where.product_id = Number(filters.product_id);
        if (filters.tipo)
            where.tipo = filters.tipo;
        if (filters.fecha_inicio || filters.fecha_fin) {
            where.createdAt = {};
            if (filters.fecha_inicio)
                where.createdAt.gte = new Date(filters.fecha_inicio);
            if (filters.fecha_fin)
                where.createdAt.lte = new Date(filters.fecha_fin);
        }
        return await prisma_1.default.stockMovement.findMany({
            where,
            include: {
                product: true
            },
            orderBy: { createdAt: 'desc' }
        });
    }
}
exports.MovementService = MovementService;
