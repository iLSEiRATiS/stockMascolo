"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductController = void 0;
const product_service_1 = require("../services/product.service");
const asyncHandler_1 = require("../utils/asyncHandler");
class ProductController {
    static getAll = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const products = await product_service_1.ProductService.getAll();
        res.json(products);
    });
    static getById = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const product = await product_service_1.ProductService.getById(Number(req.params.id));
        res.json(product);
    });
    static create = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const product = await product_service_1.ProductService.create(req.body);
        res.status(201).json(product);
    });
    static update = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const product = await product_service_1.ProductService.update(Number(req.params.id), req.body);
        res.json(product);
    });
    static delete = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        await product_service_1.ProductService.delete(Number(req.params.id));
        res.status(204).send();
    });
    static addStock = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const { product_id, nro_lote, cantidad_bultos, fecha_vencimiento } = req.body;
        const result = await product_service_1.ProductService.addStock({
            product_id: Number(product_id),
            nro_lote,
            cantidad_bultos: Number(cantidad_bultos),
            fecha_vencimiento: fecha_vencimiento ? new Date(fecha_vencimiento) : undefined
        });
        res.json(result);
    });
    static getAlerts = (0, asyncHandler_1.asyncHandler)(async (req, res) => {
        const alerts = await product_service_1.ProductService.getAlerts();
        res.json(alerts);
    });
}
exports.ProductController = ProductController;
