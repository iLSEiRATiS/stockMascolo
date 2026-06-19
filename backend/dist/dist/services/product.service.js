"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const AppError_1 = require("../utils/AppError");
class ProductService {
    static async getAll() {
        return await prisma_1.default.product.findMany({
            include: {
                batches: true
            },
            orderBy: { nombre: 'asc' }
        });
    }
    static async getById(id) {
        const product = await prisma_1.default.product.findUnique({
            where: { id },
            include: { batches: true }
        });
        if (!product)
            throw new AppError_1.AppError('Producto no encontrado', 404);
        return product;
    }
    static async create(data) {
        return await prisma_1.default.product.create({
            data: {
                nombre: data.nombre,
                presentacion: data.presentacion,
                peso_kg: data.peso_kg,
                costo_usd: data.costo_usd,
                precio_usd: data.precio_usd,
                iva_tasa: data.iva_tasa,
                stock_minimo: data.stock_minimo
            }
        });
    }
    static async update(id, data) {
        await this.getById(id); // Validar existencia
        return await prisma_1.default.product.update({
            where: { id },
            data
        });
    }
    static async delete(id) {
        await this.getById(id); // Validar existencia
        return await prisma_1.default.product.delete({
            where: { id }
        });
    }
    static async addStock(data) {
        return await prisma_1.default.$transaction(async (tx) => {
            // 1. Validar producto
            const product = await tx.product.findUnique({ where: { id: data.product_id } });
            if (!product)
                throw new AppError_1.AppError('Producto no encontrado', 404);
            // 2. Crear lote
            const batch = await tx.batch.create({
                data: {
                    product_id: data.product_id,
                    nro_lote: data.nro_lote,
                    cantidad_bultos: data.cantidad_bultos,
                    fecha_vencimiento: data.fecha_vencimiento
                }
            });
            // 3. Actualizar stock total del producto
            await tx.product.update({
                where: { id: data.product_id },
                data: {
                    stock_actual: {
                        increment: data.cantidad_bultos
                    }
                }
            });
            // 4. Registrar movimiento
            await tx.stockMovement.create({
                data: {
                    product_id: data.product_id,
                    cantidad: data.cantidad_bultos,
                    tipo: 'INGRESO',
                    motivo: `Ingreso de mercadería - Lote: ${data.nro_lote}`,
                    referencia_id: batch.id
                }
            });
            return batch;
        });
    }
    static async getAlerts() {
        const lowStock = await prisma_1.default.product.findMany({
            where: {
                stock_actual: {
                    lte: prisma_1.default.product.fields.stock_minimo
                }
            }
        });
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        const expiringBatches = await prisma_1.default.batch.findMany({
            where: {
                fecha_vencimiento: {
                    lte: thirtyDaysFromNow,
                    gte: today
                },
                cantidad_bultos: { gt: 0 }
            },
            include: { product: true }
        });
        return { lowStock, expiringBatches };
    }
}
exports.ProductService = ProductService;
