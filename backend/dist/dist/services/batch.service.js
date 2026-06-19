"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const AppError_1 = require("../utils/AppError");
class BatchService {
    static async getAll() {
        return await prisma_1.default.batch.findMany({
            include: { product: true },
            orderBy: { createdAt: 'desc' }
        });
    }
    static async update(id, data) {
        const batch = await prisma_1.default.batch.findUnique({ where: { id } });
        if (!batch)
            throw new AppError_1.AppError('Lote no encontrado', 404);
        // Si cambia la cantidad, debemos ajustar el stock_actual del producto
        if (data.cantidad_bultos !== undefined && data.cantidad_bultos !== batch.cantidad_bultos) {
            const diff = data.cantidad_bultos - batch.cantidad_bultos;
            return await prisma_1.default.$transaction(async (tx) => {
                const updatedBatch = await tx.batch.update({
                    where: { id },
                    data: {
                        nro_lote: data.nro_lote,
                        cantidad_bultos: data.cantidad_bultos,
                        fecha_vencimiento: data.fecha_vencimiento ? new Date(data.fecha_vencimiento) : undefined,
                        estado: data.estado
                    }
                });
                await tx.product.update({
                    where: { id: batch.product_id },
                    data: {
                        stock_actual: {
                            increment: diff
                        }
                    }
                });
                await tx.stockMovement.create({
                    data: {
                        product_id: batch.product_id,
                        cantidad: diff,
                        tipo: 'AJUSTE',
                        motivo: `Ajuste manual de lote: ${batch.nro_lote}`,
                        referencia_id: batch.id
                    }
                });
                return updatedBatch;
            });
        }
        return await prisma_1.default.batch.update({
            where: { id },
            data: {
                nro_lote: data.nro_lote,
                fecha_vencimiento: data.fecha_vencimiento ? new Date(data.fecha_vencimiento) : undefined,
                estado: data.estado
            }
        });
    }
    static async delete(id) {
        const batch = await prisma_1.default.batch.findUnique({
            where: { id },
            include: { product: true }
        });
        if (!batch)
            throw new AppError_1.AppError('Lote no encontrado', 404);
        if (batch.product.stock_actual < batch.cantidad_bultos) {
            throw new AppError_1.AppError('No se puede eliminar el lote porque ya se han registrado ventas de este stock. Ajuste la cantidad del lote manualmente en lugar de eliminarlo.', 400);
        }
        return await prisma_1.default.$transaction(async (tx) => {
            // Restar el stock del producto antes de borrar el lote
            await tx.product.update({
                where: { id: batch.product_id },
                data: {
                    stock_actual: {
                        decrement: batch.cantidad_bultos
                    }
                }
            });
            await tx.stockMovement.create({
                data: {
                    product_id: batch.product_id,
                    cantidad: -batch.cantidad_bultos,
                    tipo: 'AJUSTE',
                    motivo: `Eliminación de lote: ${batch.nro_lote}`
                }
            });
            return await tx.batch.delete({ where: { id } });
        });
    }
}
exports.BatchService = BatchService;
