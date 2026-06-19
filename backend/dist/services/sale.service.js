"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleService = void 0;
const prisma_1 = __importDefault(require("../config/prisma"));
const AppError_1 = require("../utils/AppError");
class SaleService {
    /**
     * Registra una salida de mercadería (Venta Interna)
     * Afecta Stock y Saldo Interno del cliente al 100%.
     */
    static async createInternalSale(data) {
        const { client_id, items, cotizacion_dolar, es_oficial } = data;
        return await prisma_1.default.$transaction(async (tx) => {
            // 1. Validar Cliente
            const client = await tx.client.findUnique({ where: { id: client_id } });
            if (!client)
                throw new AppError_1.AppError('Cliente no encontrado', 404);
            let total_ars = 0;
            let subtotal_base_ars = 0;
            let iva_total_ars = 0;
            const saleItemsData = [];
            // 2. Procesar ítems y calcular totales
            for (const item of items) {
                const product = await tx.product.findUnique({ where: { id: item.product_id } });
                if (!product)
                    throw new AppError_1.AppError(`Producto ID ${item.product_id} no encontrado`, 404);
                if (product.stock_actual < item.cantidad) {
                    throw new AppError_1.AppError(`Stock insuficiente para ${product.nombre}`, 400);
                }
                const precioUnitarioArs = (Number(product.precio_usd) * cotizacion_dolar) * Number(product.peso_kg);
                const subtotal_item = precioUnitarioArs * item.cantidad;
                const iva_item = subtotal_item * (Number(product.iva_tasa) / 100);
                total_ars += (subtotal_item + iva_item);
                subtotal_base_ars += subtotal_item;
                iva_total_ars += iva_item;
                saleItemsData.push({
                    product_id: product.id,
                    batch_id: item.batch_id,
                    cantidad: item.cantidad,
                    precio_unitario_ars: precioUnitarioArs,
                    precio_unitario_usd: product.precio_usd,
                    iva_tasa: product.iva_tasa
                });
            }
            // 3. Crear la Venta (Siempre al 100% de la realidad)
            const sale = await tx.sale.create({
                data: {
                    client_id,
                    tipo_cuenta: 'INTERNAL',
                    es_oficial,
                    total_ars,
                    cotizacion_dolar,
                    subtotal_base_ars,
                    iva_total_ars,
                    status: 'PENDIENTE',
                    items: { create: saleItemsData }
                },
                include: { client: true, items: { include: { product: true } } }
            });
            // 4. Descontar Stock y registrar movimientos
            for (const item of items) {
                await tx.product.update({
                    where: { id: item.product_id },
                    data: { stock_actual: { decrement: item.cantidad } }
                });
                await tx.stockMovement.create({
                    data: {
                        product_id: item.product_id,
                        cantidad: item.cantidad,
                        tipo: 'EGRESO',
                        motivo: `Salida - Cliente: ${client.razon_social}`,
                        referencia_id: sale.id
                    }
                });
            }
            // 5. Actualizar Saldo Interno del cliente (Aumentar deuda al 100%)
            const currentSaldoInterno = Number(client.saldo_interno);
            const newSaldoInterno = currentSaldoInterno - total_ars;
            await tx.client.update({
                where: { id: client_id },
                data: {
                    saldo_interno: newSaldoInterno,
                    saldo_total: Number(client.saldo_fiscal) + newSaldoInterno
                }
            });
            return sale;
        });
    }
    static async getPendingForExport() {
        return await prisma_1.default.sale.findMany({
            where: { es_oficial: true, status: 'PENDIENTE' },
            include: { client: true, items: { include: { product: true } } }
        });
    }
}
exports.SaleService = SaleService;
