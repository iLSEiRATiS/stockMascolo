"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleController = void 0;
const sale_service_1 = require("../services/sale.service");
const asyncHandler_1 = require("../utils/asyncHandler");
const prisma_1 = __importDefault(require("../config/prisma"));
class SaleController {
    static createInternal = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const sale = await sale_service_1.SaleService.createInternalSale(req.body);
        res.status(201).json(sale);
    });
    static getPendingExport = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const pending = await sale_service_1.SaleService.getPendingForExport();
        res.json(pending);
    });
    /**
     * Genera el CSV para el facturador al 100% del valor.
     * El Facturador aplicará las reglas 80/20, 70/30 de forma aislada.
     */
    static exportToCSV = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const pending = await sale_service_1.SaleService.getPendingForExport();
        if (pending.length === 0) {
            return res.status(404).json({ message: 'No hay ventas pendientes para exportar' });
        }
        // Cabecera del CSV
        let csv = 'ID_VENTA;FECHA;RAZON_SOCIAL;CUIT;CONDICION_IVA;TOTAL_ARS;SUBTOTAL;IVA;ITEMS\n';
        pending.forEach(sale => {
            const itemsStr = sale.items.map((i) => `${i.product.nombre}(x${i.cantidad})`).join('|');
            // Exportamos el 100% de la información real
            csv += `${sale.id};${sale.createdAt.toISOString()};${sale.client.razon_social};${sale.client.cuit};${sale.client.condicion_iva};${sale.total_ars};${sale.subtotal_base_ars};${sale.iva_total_ars};${itemsStr}\n`;
        });
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', 'attachment; filename=exportacion_fiscal.csv');
        res.send(csv);
    });
    /**
     * Genera el CSV para una única venta específica.
     */
    static exportSingleCSV = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const saleId = Number(req.params.id);
        const sale = await prisma_1.default.sale.findUnique({
            where: { id: saleId },
            include: { client: true, items: { include: { product: true } } }
        });
        if (!sale) {
            return res.status(404).json({ message: 'Venta no encontrada' });
        }
        let csv = 'ID_VENTA;FECHA;RAZON_SOCIAL;CUIT;CONDICION_IVA;TOTAL_ARS;SUBTOTAL;IVA;ITEMS\n';
        const itemsStr = sale.items.map((i) => `${i.product.nombre}(x${i.cantidad})`).join('|');
        csv += `${sale.id};${sale.createdAt.toISOString()};${sale.client.razon_social};${sale.client.cuit};${sale.client.condicion_iva};${sale.total_ars};${sale.subtotal_base_ars};${sale.iva_total_ars};${itemsStr}\n`;
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=exportacion_fiscal_venta_${sale.id}.csv`);
        res.send(csv);
    });
}
exports.SaleController = SaleController;
